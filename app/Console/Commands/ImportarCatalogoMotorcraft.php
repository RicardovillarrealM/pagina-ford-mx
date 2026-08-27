<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\Product;
use App\Models\Category;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class ImportarCatalogoMotorcraft extends Command
{
    /**
     * El nombre y la firma del comando en la consola.
     */
    protected $signature = 'catalogo:importar-motorcraft {archivo : La ruta del archivo CSV (ej. public/archivo.csv)}';

    /**
     * Descripción del comando.
     */
    protected $description = 'Importa o actualiza productos desde CSV fusionando atributos JSON y resolviendo categorías.';

    /**
     * Ejecuta el comando.
     */
    public function handle()
    {
        $rutaArchivo = $this->argument('archivo');

        // Permitir rutas relativas desde storage o public si no se encuentra directa
        if (!file_exists($rutaArchivo)) {
            // Intentar en storage/app
            $rutaAlternativa = storage_path('app/' . $rutaArchivo);
            if (file_exists($rutaAlternativa)) {
                $rutaArchivo = $rutaAlternativa;
            } else {
                // Intentar en public
                $rutaAlternativa = public_path($rutaArchivo);
                if (file_exists($rutaAlternativa)) {
                    $rutaArchivo = $rutaAlternativa;
                } else {
                     $this->error("❌ El archivo no existe: $rutaArchivo");
                     return 1;
                }
            }
        }

        $this->info("📖 Abriendo archivo: $rutaArchivo");
        
        $handle = fopen($rutaArchivo, 'r');
        
        // 1. Leer encabezados para mapear columnas dinámicamente
        // Nota: A veces la primera fila está vacía o es basura, ajusta si es necesario.
        // El script anterior saltaba 2 líneas. Este intentará buscar headers en la primera o segunda.
        
        $header = fgetcsv($handle, 0, ',');
        
        // Detección simple: Si la primera celda está vacía, probamos la siguiente fila
        if (empty($header[0])) {
             $header = fgetcsv($handle, 0, ',');
        }

        // Normalizar encabezados (quitar espacios, mayúsculas)
        $header = array_map(function($h) {
            return trim(strtoupper($h));
        }, $header);

        // Mapa de columnas (Nombre en CSV => Índice)
        $colIdx = array_flip($header);

        // Validar que exista la columna clave y otras importantes
        if (!isset($colIdx['NO. DE PARTE'])) {
            $this->error("❌ Error: No se encuentra la columna 'NO. DE PARTE' en el CSV.");
            $this->info("Columnas detectadas: " . implode(', ', $header));
            return 1;
        }

        $this->info("⚡ Iniciando importación/fusión...");
        $bar = $this->output->createProgressBar();
        $creados = 0;
        $actualizados = 0;

        DB::beginTransaction(); // Transacción para seguridad

        try {
            while (($row = fgetcsv($handle, 0, ',')) !== false) {
                // Validación básica de fila
                if (count($row) < 3) continue;

                // Extraer datos usando el índice detectado
                $sku = $this->getVal($row, $colIdx, 'NO. DE PARTE');
                
                if (empty($sku) || $sku === 'NO. DE PARTE') continue; // Saltar filas vacías o repetidas de header

                // --- 1. RESOLUCIÓN DE CATEGORÍA ---
                // Intentamos leer 'CATEGORIA ESPECIFICA', 'CATEGORIA', o usar 'CATEGORIA GENERAL'
                $catEspecifica = $this->getVal($row, $colIdx, 'CATEGORIA ESPECIFICA') 
                              ?? $this->getVal($row, $colIdx, 'CATEGORIA')
                              ?? $this->getVal($row, $colIdx, 'LINEA'); // Alias común
                
                $catGeneral = $this->getVal($row, $colIdx, 'CATEGORIA GENERAL');

                $categoriaId = $this->resolverCategoria($catEspecifica, $catGeneral);

                // Si no encontramos categoría, advertimos y saltamos (o podríamos crearla, pero mejor ser estrictos)
                 if (!$categoriaId) {
                    // Opcional: Loguear en archivo en lugar de ensuciar consola
                    // Log::warning("Producto omitido por falta de categoría: $sku ($catEspecifica | $catGeneral)");
                    // $this->warn("SKIP: SKU [$sku] - No match for Category");
                    // continue; 
                    
                    // Comportamiento alternativo: Dejar NULL o Default?
                    // Por ahora seguimos la lógica estricta del comando anterior: SKIP
                    // PERO, si es un UPDATE, quizás no queramos omitirlo solo porque la categoría del CSV no matchea (si ya tiene una).
                    // Vamos a intentar buscar el producto primero.
                }


                // --- 2. BUSCAR / CREAR PRODUCTO ---
                $producto = Product::where('sku', $sku)->first();

                // Datos básicos del CSV
                $nombre = $this->getVal($row, $colIdx, 'NOMBRE');
                $descripcion = $this->getVal($row, $colIdx, 'DESCRIPCION');
                
                // Limpieza de Precio y Stock
                $precioRaw = $this->getVal($row, $colIdx, 'PRECIO');
                $precio = (float) str_replace(['$', ',', ' '], '', $precioRaw ?? '0');
                
                $stockRaw = $this->getVal($row, $colIdx, 'STOCK');
                $stock = (int) preg_replace('/[^0-9]/', '', $stockRaw ?? '0');

                $atributosCsvRaw = $this->getVal($row, $colIdx, 'ATRIBUTOS');

                if (!$producto) {
                    if (!$categoriaId) continue; // Si es nuevo y no tiene categoría, no podemos crearlo válido.

                    // --- CREAR NUEVO ---
                    $producto = new Product();
                    $producto->sku = $sku;
                    $producto->nombre = $nombre; // Tu modelo usa 'nombre', no 'name'
                    $producto->descripcion = $descripcion;
                    $producto->categoria_id = $categoriaId; 
                    $producto->precio = $precio;
                    $producto->stock = $stock;
                    $producto->marca_producto = 'Motorcraft'; // Default
                    $hasPhoto = !empty($producto->imagen_url) || (!empty($producto->imagenes) && is_array($producto->imagenes) && count($producto->imagenes) > 0);
                    $producto->status = ($precio > 0 && $stock > 0 && $hasPhoto) ? 'active' : 'paused'; // Lógica de status
                    
                    // Decodificar JSON del CSV a Array para asignarlo al modelo (que tiene cast 'array')
                    $producto->atributos = json_decode($atributosCsvRaw, true) ?? []; 
                    
                    $producto->save();
                    $creados++;
                } else {
                    // --- ACTUALIZAR (COMPLEMENTAR) ---
                    
                    // Actualizar campos básicos si vienen en CSV (y no son vacíos/cero si preferimos conservar)
                    if (!empty($nombre)) $producto->nombre = $nombre;
                    if (!empty($descripcion)) $producto->descripcion = $descripcion;
                    // Actualizar categoría solo si encontramos una nueva válida
                    if ($categoriaId) $producto->categoria_id = $categoriaId;
                    
                    // Precio y Stock: Actualizamos siempre (fuente de verdad es el CSV)
                    $producto->precio = $precio;
                    $producto->stock = $stock;
                    if ($precio > 0) {
                        $hasPhoto = !empty($producto->imagen_url) || (!empty($producto->imagenes) && is_array($producto->imagenes) && count($producto->imagenes) > 0);
                        $producto->status = $hasPhoto ? 'active' : 'paused'; // Reactivar si tiene precio y foto
                    }

                    // FUSIONAR ATRIBUTOS
                    $attrsDb = $producto->atributos; // Ya es array gracias a $casts
                    if (is_null($attrsDb) || is_string($attrsDb)) { // Doble check por si acaso
                         $attrsDb = is_string($attrsDb) ? (json_decode($attrsDb, true) ?? []) : [];
                    }

                    $attrsCsv = json_decode($atributosCsvRaw, true) ?? [];

                    // Función para fusionar
                    $attrsFusionados = $this->fusionarAtributos($attrsDb, $attrsCsv);

                    $producto->atributos = $attrsFusionados; // Asignamos array, Laravel lo convierte a JSON
                    
                    $producto->save();
                    $actualizados++;
                }
                
                $bar->advance();
            }

            DB::commit();
            $bar->finish();
            $this->newLine();
            $this->info("✅ Importación finalizada con éxito.");
            $this->table(
                ['Estado', 'Cantidad'],
                [
                    ['Nuevos Creados', $creados],
                    ['Existentes Actualizados', $actualizados],
                ]
            );

        } catch (\Exception $e) {
            DB::rollBack();
            $this->error("❌ Ocurrió un error: " . $e->getMessage());
            Log::error($e);
            return 1;
        }

        fclose($handle);
        return 0;
    }

    /**
     * Helper para obtener valor del array de forma segura
     */
    private function getVal($row, $indices, $key) {
        if (isset($indices[$key]) && isset($row[$indices[$key]])) {
            return trim($row[$indices[$key]]);
        }
        return null;
    }

    /**
     * Fusiona dos listas de atributos JSON formato [{"valor":"Clave:Valor", ...}]
     */
    private function fusionarAtributos($dbAttrs, $csvAttrs) {
        $mapa = [];

        // 1. Cargar lo que ya existe en BD al mapa
        foreach ($dbAttrs as $item) {
            // Asumimos formato estándar [{"valor": "Color: Rojo", ...}]
            // Extraer la "Clave" del string "Clave:Valor"
            $val = $item['valor'] ?? '';
            $parts = explode(':', $val, 2);
            
            if (count($parts) >= 1) {
                // Usamos la clave normalizada como índice del mapa
                $keyName = trim(strtoupper($parts[0])); 
                // Guardamos el item completo
                $mapa[$keyName] = $item;
            } else {
                // Si no tiene formato Clave:Valor, lo guardamos con un índice hash para no perderlo
                $mapa[md5($val)] = $item;
            }
        }

        // 2. Sobreponer/Agregar lo del CSV
        foreach ($csvAttrs as $item) {
            $val = $item['valor'] ?? '';
            $parts = explode(':', $val, 2);
            
            if (count($parts) >= 1) {
                $keyName = trim(strtoupper($parts[0]));
                // El CSV manda: sobrescribe si existe
                $mapa[$keyName] = $item;
            } else {
                // Si es un valor simple sin clave, lo agregamos (riesgo de duplicados si no es exacto)
                $mapa[md5($val)] = $item;
            }
        }

        // 3. Regresar a lista indexada
        return array_values($mapa);
    }

    /**
     * Lógica de resolución de categorías (similar al comando anterior)
     */
    private function resolverCategoria($catEspecifica, $catGeneral) {
        $categoriaId = null;

        $slugEspecifica = Str::slug($catEspecifica);
        $slugGeneral = Str::slug($catGeneral);

        // Mapeo manual de errores conocidos
        $manualMap = [
            'acumuladores-agm' => 'acumuladores-amg', 
            'acumuladores-agm-auxiliar' => 'acumuladores-amg-auxiliar',
            'fluidos-para-transmision-y-eje-trasero' => 'fluidos-transmision-eje',
        ];

        if (isset($manualMap[$slugEspecifica])) $slugEspecifica = $manualMap[$slugEspecifica];
        if (isset($manualMap[$slugGeneral])) $slugGeneral = $manualMap[$slugGeneral];

        // 1. Buscar por Categoría Específica
        if (!empty($slugEspecifica)) {
            $cat = Category::where('slug', $slugEspecifica)->first();
            // Fallback: búsqueda fuzzy en memoria (si son pocas categorías)
            if (!$cat) {
                 $cat = Category::all()->first(function($c) use ($slugEspecifica) {
                    return Str::slug($c->nombre) === $slugEspecifica;
                });
            }
            if ($cat) return $cat->categoria_id;
        }

        // 2. Buscar por Categoría General
        if (!empty($slugGeneral)) {
            $cat = Category::where('slug', $slugGeneral)->first();
            if (!$cat) {
                 $cat = Category::all()->first(function($c) use ($slugGeneral) {
                    return Str::slug($c->nombre) === $slugGeneral;
                });
            }
            if ($cat) return $cat->categoria_id;
        }

        return null;
    }
}
