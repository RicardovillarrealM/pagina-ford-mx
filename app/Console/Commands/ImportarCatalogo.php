<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use App\Models\Category;
use App\Models\Product;
use App\Models\Brand;
use App\Models\CarModel;
use App\Models\Vehicle;
use App\Models\Attribute;
use Illuminate\Support\Str;

class ImportarCatalogo extends Command
{
    protected $signature = 'importar:catalogo';
    protected $description = 'Importa catálogo Motorcraft con lógica estricta de filtros y atributos';

    public function handle()
    {
        $archivo = public_path('importar/catalogo.csv');
        if (!file_exists($archivo)) {
            $this->error("No se encuentra el archivo en public/importar/catalogo.csv");
            return;
        }

        $this->info("Iniciando importación maestra...");
        
        $handle = fopen($archivo, 'r');
        // Saltar filas de encabezado (Ajusta según tu CSV real, parece que son 3 líneas)
        fgetcsv($handle); 
        fgetcsv($handle); 
        fgetcsv($handle); 

        DB::beginTransaction();

        try {
            $fila = 0;
            while (($data = fgetcsv($handle, 2000, ',')) !== FALSE) {
                $fila++;
                
                // Mapeo de Columnas (Basado en tu descripción y CSV)
                // 0: Vacío?, 1: PRODUCTO (Cat. General), 2: LINEA (Cat. Especial), 
                // 3: TIPO AUTO, 4: MARCA, 5: VEHICULO (Modelo), 6: VERSION (Motor),
                // 7: AÑO INICIAL (Prod), 8: AÑOS COBERTURA (Compat), 9: SKU, 10: DESC

                // Asegurar que existan suficientes columnas para evitar offset error
                if (count($data) < 10) continue;

                $catGeneral = trim($data[1]);
                $catEspecial = trim($data[2]);
                $tipoAuto = strtoupper(trim($data[3]));
                $marcaNombre = strtoupper(trim($data[4]));
                $modeloNombre = strtoupper(trim($data[5]));
                $motorVersion = strtoupper(trim($data[6]));
                $anioInicialProd = trim($data[7]);
                $aniosCobertura = strtoupper(trim($data[8]));
                $sku = trim($data[9]);
                $descripcion = trim($data[10] ?? '');

                // 1. FILTRO: Solo Automotriz y Cuatrimotos
                if (!in_array($tipoAuto, ['AUTOMOTRIZ', 'CUATRIMOTOS'])) {
                    continue; 
                }
                if (empty($sku)) continue;

                if ($fila % 50 == 0) $this->output->write("."); // Feedback visual

                // 2. CATEGORÍAS (Jerarquía)
                // Usamos 'nombre' y 'slug'
                // Preferimos la Categoría Especial (Línea) como la principal
                $categoriaNombre = !empty($catEspecial) ? $catEspecial : $catGeneral;
                
                $categoria = Category::firstOrCreate(
                    ['nombre' => $categoriaNombre], // Busca por nombre exacto
                    ['slug' => Str::slug($categoriaNombre)] 
                );

                // 3. PRODUCTO
                $producto = Product::firstOrCreate(
                    ['sku' => $sku],
                    [
                        'nombre' => !empty($descripcion) ? $descripcion : "$categoriaNombre $sku",
                        'descripcion' => $descripcion,
                        'categoria_id' => $categoria->categoria_id,
                        'precio' => 0,
                        'stock' => 0,
                        'status' => 'active'
                    ]
                );

                // 4. ATRIBUTOS DINÁMICOS
                // A. Año Inicial del Producto
                if (!empty($anioInicialProd)) {
                    $this->guardarAtributo($producto, 'AÑO INICIAL', $anioInicialProd);
                }

                // B. Extraer de la descripción (Ej: "AMPERAJE: 1062")
                $this->extraerAtributosDeDescripcion($producto, $descripcion);


                // 5. VEHÍCULOS (Lógica del Filtro)
                
                // Caso Especial: "TODOS" - No ligamos para no saturar
                if ($marcaNombre === 'TODOS') {
                    continue; 
                }

                // Procesamiento Normal
                // Mapeo: Brand -> Marcas (marca_id, nombre)
                $marca = Brand::firstOrCreate(['nombre' => $marcaNombre]);
                
                // Mapeo: CarModel -> Modelos (modelo_id, marca_id, nombre)
                $modelo = CarModel::firstOrCreate([
                    'nombre' => $modeloNombre,
                    'marca_id' => $marca->marca_id
                ]);

                // Explosión de Años
                $listaAnios = $this->calcularRangoAnios($aniosCobertura);

                $vehiculosIds = [];
                foreach ($listaAnios as $anio) {
                    // Buscamos/Creamos el vehículo específico (Año + Motor)
                    // Vehicle -> table vehiculos (vehiculo_id, modelo_id, anio, version, motor)
                    // NOTA: 'version' es NOT NULL en BD. Usaremos $motorVersion para ambos si no hay más data.
                    $vehiculo = Vehicle::firstOrCreate([
                        'modelo_id' => $modelo->modelo_id,
                        'anio' => $anio,
                        'version' => !empty($motorVersion) ? $motorVersion : 'Estandar', 
                        'motor' => !empty($motorVersion) ? $motorVersion : null
                    ]);
                    
                    $vehiculosIds[] = $vehiculo->vehiculo_id;
                }
                
                // Ligamos en tabla pivote `compatibilidad`
                if (!empty($vehiculosIds)) {
                    $producto->vehicles()->syncWithoutDetaching($vehiculosIds);
                }
            }

            DB::commit();
            $this->info("\nImportación completada exitosamente.");

        } catch (\Exception $e) {
            DB::rollBack();
            $this->error("\nError en fila $fila: " . $e->getMessage());
        }
        
        fclose($handle);
    }

    /**
     * Extrae pares Clave: Valor de la descripción.
     * Separa por ';' o ',' y busca ':'
     */
    private function extraerAtributosDeDescripcion($producto, $texto)
    {
        // Ejemplo: "COLOR: ROJO; MATERIAL: ACERO"
        $fragmentos = preg_split('/[;,]/', $texto);

        foreach ($fragmentos as $frag) {
            if (str_contains($frag, ':')) {
                [$clave, $valor] = explode(':', $frag, 2);
                $clave = trim(strtoupper($clave));
                $valor = trim($valor);

                // Filtramos claves basura o muy largas
                if (strlen($clave) > 1 && strlen($clave) < 40) {
                    $this->guardarAtributo($producto, $clave, $valor);
                }
            }
        }
    }

    private function guardarAtributo($producto, $nombre, $valor)
    {
        // Busca el ID del atributo o lo crea en tabla `atributos`
        $atributo = Attribute::firstOrCreate(['nombre' => $nombre]);

        // Guarda el valor en la tabla pivote (valores_atributos_producto) -> columna 'valor'
        // Si ya existe el atributo para este producto, no duplicamos, solo si el valor cambia podríamos actualizar?
        // syncWithoutDetaching no permite actualizar pivot data facilmente si ya existe. 
        // Usaremos lógica manual simple:
        
        $existe = $producto->attributes()->where('valores_atributos_producto.atributo_id', $atributo->atributo_id)->exists();
        
        if (!$existe) {
             $producto->attributes()->attach($atributo->atributo_id, ['valor' => $valor]);
        }
    }

    private function calcularRangoAnios($texto)
    {
        $anioActual = date('Y');
        $anios = [];
        $texto = trim(strtoupper($texto)); // Asegurar mayúsculas

        // Caso 1: "2017 EN ADELANTE"
        if (str_contains($texto, 'ADELANTE') || str_contains($texto, '>')) {
            // Extraer el número: "2017"
            preg_match('/\d{4}/', $texto, $matches);
            if (!empty($matches[0])) {
                $inicio = intval($matches[0]);
                for ($i = $inicio; $i <= $anioActual + 1; $i++) {
                    $anios[] = $i;
                }
            }
        }
        // Caso 2: "2010 Y ANTERIORES"
        elseif (str_contains($texto, 'ANTERIORES') || str_contains($texto, '<')) {
            preg_match('/\d{4}/', $texto, $matches);
            if (!empty($matches[0])) {
                $fin = intval($matches[0]);
                // Definimos un suelo razonable, ej: 1990.
                $inicio = 1990; 
                for ($i = $inicio; $i <= $fin; $i++) {
                    $anios[] = $i;
                }
            }
        }
        // Caso 3: Rango "2015-2020"
        elseif (str_contains($texto, '-')) {
            $partes = explode('-', $texto);
            $inicio = intval($partes[0]);
            $fin = intval($partes[1]);
            
            // Validación para evitar loops infinitos o rangos locos
            if ($inicio > 1900 && $fin >= $inicio && $fin < 2100) {
                for ($i = $inicio; $i <= $fin; $i++) {
                    $anios[] = $i;
                }
            }
        }
        // Caso 4: Año único "2015"
        elseif (is_numeric($texto)) {
            $val = intval($texto);
            if ($val > 1900 && $val < 2100) {
                 $anios[] = $val;
            }
        }

        return $anios;
    }
}
