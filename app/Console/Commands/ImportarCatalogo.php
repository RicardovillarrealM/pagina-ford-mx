<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\Category;
use App\Models\Product;
use App\Models\Brand;
use App\Models\CarModel;
use App\Models\Vehicle;
use Illuminate\Support\Facades\DB;

class ImportarCatalogo extends Command
{
    protected $signature = 'importar:catalogo';
    protected $description = 'Importa productos y vehículos desde el CSV de Motorcraft';

    public function handle()
    {
        $archivo = public_path('importar/catalogo.csv');
        
        if (!file_exists($archivo)) {
            $this->error("El archivo no existe en: " . $archivo);
            $this->info("Por favor coloca el archivo 'catalogo.csv' dentro de la carpeta 'public/importar'.");
            return;
        }

        $handle = fopen($archivo, 'r');
        // Asumiendo que las primeras filas son encabezados vacíos o textos no útiles
        // Ajusta esto según el CSV real. El usuario mencionó "Filas 1 y 2 si es necesario".
        // Vamos a leer la primera línea para ver si es header.
        // Si el CSV es estandar, fgetcsv avanza el puntero.
        // OJO: El código original saltaba 3 líneas. Lo mantendré conservador pero validando.
        
        // $encabezado1 = fgetcsv($handle); 
        // $encabezado2 = fgetcsv($handle);
        // ...
        // Por ahora, asumiré 1 fila de encabezados reales y quizás alguna fila de título.
        // Ajustaremos esto dinámicamente o le pediremos al usuario que limpie el CSV si falla.
        // Voy a saltar solo la primera fila (headers comunes).
        fgetcsv($handle); 

        $this->info('Iniciando importación... esto puede tardar unos minutos.');

        DB::beginTransaction();

        try {
            $contador = 0;
            while (($data = fgetcsv($handle, 2000, ',')) !== FALSE) {
                // Índices basados en el análisis:
                // [0]VACIO?, [1]PRODUCTO(Cat?), [2]LINEA, [3]TIPO, [4]MARCA, [5]VEHICULO(Modelo), 
                // [6]VERSION, [7]AÑO INICIAL, [8]RANGO AÑOS, [9]PARTE(Sku), [10]DESC
                
                // Validación básica de estructura
                if (count($data) < 10) continue;

                $catNombre = trim($data[1]); 
                $marcaNombre = trim($data[4]);
                $modeloNombre = trim($data[5]);
                $versionNombre = trim($data[6]);
                $anioInicial = trim($data[7]);
                $rangoAnios = trim($data[8]);
                $sku = trim($data[9]);
                $descripcion = trim($data[10] ?? ''); // Puede que no exista columna 10

                if (empty($sku)) continue; 

                // 1. Crear/Buscar CATEGORÍA
                // Si viene vacía, asignamos "General" u otra por defecto
                $categoria = Category::firstOrCreate(['nombre' => $catNombre ?: 'General']);

                // 2. Crear/Buscar PRODUCTO
                $producto = Product::firstOrCreate(
                    ['sku' => $sku],
                    [
                        'nombre' => $descripcion ?: ("Producto " . $sku), 
                        'categoria_id' => $categoria->categoria_id,
                        'precio' => 0, 
                        'stock' => 0,
                        'status' => 'active'
                    ]
                );

                // 3. Crear/Buscar MARCA
                if (empty($marcaNombre)) $marcaNombre = 'GENÉRICA';
                $marca = Brand::firstOrCreate(['nombre' => $marcaNombre]);

                // 4. Crear/Buscar MODELO
                if (empty($modeloNombre)) $modeloNombre = 'Genérico';
                $modelo = CarModel::firstOrCreate([
                    'nombre' => $modeloNombre,
                    'marca_id' => $marca->marca_id
                ]);

                // 5. Lógica de AÑOS
                $anios = $this->parsearAnios($rangoAnios, $anioInicial);

                $vehiculoIds = [];
                foreach ($anios as $anio) {
                    $vehiculo = Vehicle::firstOrCreate([
                        'modelo_id' => $modelo->modelo_id,
                        'anio' => $anio,
                        'version' => $versionNombre,
                        'motor' => null // Podríamos parsear motor de la versión si fuera necesario
                    ]);
                    $vehiculoIds[] = $vehiculo->vehiculo_id;
                }

                // 6. Sincronizar Relación
                if (!empty($vehiculoIds)) {
                     $producto->vehicles()->syncWithoutDetaching($vehiculoIds);
                }
                
                $contador++;
                if ($contador % 50 == 0) {
                    $this->output->write('.');
                }
            }

            DB::commit();
            $this->info("\n¡Importación completada! Se procesaron $contador registros del CSV.");

        } catch (\Exception $e) {
            DB::rollBack();
            $this->error("\nError durante la importación: " . $e->getMessage());
            $this->error("Línea aproximada del error: " . $contador);
        }

        fclose($handle);
    }

    private function parsearAnios($textoRango, $anioInicial)
    {
        $anioActual = date('Y');
        $anios = [];
        $textoRango = strtoupper(trim($textoRango));
        $anioInicial = intval($anioInicial);

        // Caso "2017 EN ADELANTE"
        if (str_contains($textoRango, 'ADELANTE') || str_contains($textoRango, '>')) {
            $inicio = $anioInicial > 0 ? $anioInicial : 2010; // Fallback si anioInicial es 0
            // Hasta año actual + 1
            for ($i = $inicio; $i <= $anioActual + 1; $i++) {
                $anios[] = $i;
            }
        }
        // Caso Rango "2016-2020"
        elseif (str_contains($textoRango, '-')) {
            $partes = explode('-', $textoRango);
            $inicio = intval($partes[0]);
            $fin = intval($partes[1]);
            
            if ($inicio > 0 && $fin >= $inicio) {
                for ($i = $inicio; $i <= $fin; $i++) {
                    $anios[] = $i;
                }
            }
        }
        // Caso Año único o numérico simple
        elseif (is_numeric($textoRango)) {
            $anios[] = intval($textoRango);
        }
        // Fallback: usar solo el año inicial
        else {
            if ($anioInicial > 0) {
                $anios[] = $anioInicial;
            }
        }

        return array_unique($anios);
    }
}
