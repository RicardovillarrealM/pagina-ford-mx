<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use App\Models\Product; // Corregido a Product para coincidir con tus modelos
use App\Models\Category; // Corregido a Category para coincidir con tus modelos
use Illuminate\Support\Str;

class ImportarCatalogo extends Command
{
    // Mantengo el nombre del comando solicitado para consistencia
    protected $signature = 'importar:catalogo {file : El nombre del archivo CSV en storage/app}';
    
    protected $description = 'Importa catálogo Ford Zapata desde CSV con estructura específica (fila 1 vacía, fila 2 headers) hacia productos y categorías.';

    public function handle()
    {
        $fileName = $this->argument('file');
        // Ruta storage/app/ es la estándar para almacenamiento interno seguro
        $path = storage_path('app/' . $fileName);

        if (!file_exists($path)) {
            $this->error("Archivo no encontrado: $path");
            $this->info("Por favor asegúrate que el archivo esté en la carpeta: " . storage_path('app'));
            return 1;
        }

        $this->info("Abriendo flujo de datos desde: $path");
        $file = fopen($path, 'r');

        // --- GESTIÓN DE OFFSETS ---
        // Saltamos las 2 primeras líneas (Basura + Headers)
        $headers1 = fgetcsv($file); // Fila 1
        $headers2 = fgetcsv($file); // Fila 2

        $this->output->progressStart(2300); 
        DB::beginTransaction();

        try {
            while (($row = fgetcsv($file)) !== false) {
                // Validación básica: necesitamos al menos 7 columnas para procesar
                if (count($row) < 7) continue; 

                // --- MAPEO DIRECTO ---
                $sku = trim($row[0]);
                
                if (empty($sku)) continue; 

                $nombre = trim($row[1]); 
                $descripcion = trim($row[2]);
                $catGeneral = trim($row[3]); // Categoría Padre
                $catEspecifica = trim($row[4]); // Categoría Hija (Línea)
                
                // Sanitización Limpia
                $stock = (int) preg_replace('/[^0-9]/', '', $row[5] ?? '0');
                $precio = (float) str_replace(['$', ',', ' '], '', $row[6] ?? '0');

                // 1. CATEGORÍAS (Padre -> Hijo)
                // Padre (General)
                // 1. ASIGNACIÓN DE CATEGORÍA (Estricta - No Creación)
                $categoriaId = null;

                // Normalización para Match (Slug)
                $slugEspecifica = Str::slug($catEspecifica);
                $slugGeneral = Str::slug($catGeneral);

                // MAPEO MANUAL DE ERRORES CONOCIDOS (CSV -> DB Slug)
                $manualMap = [
                    'acumuladores-agm' => 'acumuladores-amg', // Typo AGM vs AMG
                    'acumuladores-agm-auxiliar' => 'acumuladores-amg-auxiliar', // Typo AGM vs AMG
                    'fluidos-para-transmision-y-eje-trasero' => 'fluidos-transmision-eje', // "PARA" vs ""
                ];

                if (isset($manualMap[$slugEspecifica])) {
                    $slugEspecifica = $manualMap[$slugEspecifica];
                }
                if (isset($manualMap[$slugGeneral])) {
                    $slugGeneral = $manualMap[$slugGeneral];
                }

                // Intento 1: Buscar por Categoría Específica (Slug Match)
                if (!empty($slugEspecifica)) {
                    // Primero buscamos por slug directo
                    $cat = Category::where('slug', $slugEspecifica)->first();
                    
                    // Si no, buscamos calculando el slug de los nombres en DB (Lento pero seguro para typos de acentos)
                    if (!$cat) {
                        // Optimización: Traer todos y comparar (Cached en memoria sería mejor, pero esto es un comando)
                        // Para 37 categorías, iterar no es costoso.
                        $cat = Category::all()->first(function($c) use ($slugEspecifica) {
                            return Str::slug($c->nombre) === $slugEspecifica;
                        });
                    }
                    
                    if ($cat) {
                        $categoriaId = $cat->categoria_id;
                    }
                }

                // Intento 2: Buscar por Categoría General (Slug Match)
                if (!$categoriaId && !empty($slugGeneral)) {
                     $cat = Category::where('slug', $slugGeneral)->first();
                     
                     if (!$cat) {
                        $cat = Category::all()->first(function($c) use ($slugGeneral) {
                            return Str::slug($c->nombre) === $slugGeneral;
                        });
                     }

                     if ($cat) {
                        $categoriaId = $cat->categoria_id;
                     }
                }

                // Si no se encuentra ninguna categoría válida, saltamos el producto
                if (!$categoriaId) {
                    $this->warn("SKIP: SKU [$sku] - No match for Specific '$catEspecifica' or General '$catGeneral'");
                    continue; 
                }

                // 2. PRODUCTO (Idempotente)
                Product::updateOrCreate(
                    ['sku' => $sku], 
                    [
                        'nombre' => $nombre,
                        'descripcion' => $descripcion,
                        'categoria_id' => $categoriaId,
                        'precio' => $precio,
                        'stock' => $stock,
                        'status' => ($precio > 0) ? 'active' : 'draft', 
                        'marca_producto' => 'Motorcraft'
                    ]
                );

                $this->output->progressAdvance();
            }

            DB::commit();
            $this->output->progressFinish();
            $this->info("\nImportación completada exitosamente.");

        } catch (\Exception $e) {
            DB::rollBack();
            $this->error("\nError durante la importación: " . $e->getMessage());
        }

        fclose($file);
        return 0;
    }
}
