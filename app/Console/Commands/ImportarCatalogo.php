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

                $nombre = utf8_encode($row[1]); 
                $descripcion = utf8_encode($row[2]);
                $catGeneral = utf8_encode($row[3]); // Categoría Padre
                $catEspecifica = utf8_encode($row[4]); // Categoría Hija (Línea)
                
                // Sanitización Limpia
                $stock = (int) preg_replace('/[^0-9]/', '', $row[5] ?? '0');
                $precio = (float) str_replace(['$', ',', ' '], '', $row[6] ?? '0');

                // 1. CATEGORÍAS (Padre -> Hijo)
                // Padre (General)
                $padre = Category::firstOrCreate(
                    ['nombre' => $catGeneral],
                    ['slug' => Str::slug($catGeneral)]
                );

                // Hijo (Específica), ligada al Padre
                $hijo = Category::firstOrCreate(
                    [
                        'nombre' => $catEspecifica,
                        'parent_categoria_id' => $padre->categoria_id 
                    ],
                    ['slug' => Str::slug($catEspecifica)]
                );

                // 2. PRODUCTO (Idempotente)
                // Usamos la categoría Hija para el producto
                Product::updateOrCreate(
                    ['sku' => $sku], 
                    [
                        'nombre' => $nombre,
                        'descripcion' => $descripcion,
                        'categoria_id' => $hijo->categoria_id,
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
