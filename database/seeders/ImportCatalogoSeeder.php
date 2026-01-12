<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class ImportCatalogoSeeder extends Seeder
{
    public function run()
    {
        $csvFile = storage_path('app/catalogo.csv');

        if (!file_exists($csvFile)) {
            $this->command->error("Archivo no encontrado: $csvFile");
            return;
        }

        // 1. Cargar mapa de categorías (Nombre -> ID y Slug -> ID)
        $categories = DB::table('categorias')->get();
        $catMap = [];
        $slugToIdMap = [];
        foreach ($categories as $cat) {
            $catMap[Str::slug($cat->nombre)] = $cat->categoria_id;
            $slugToIdMap[$cat->slug] = $cat->categoria_id;
        }

        // Motorcraft Category Slugs (Based on IconoHamburger.tsx structure)
        $motorcraftSlugs = [
            'motorcraft',
            'aceite-de-motor',
            'aceite-diesel',
            'aceite-gasolina',
            'aceites',
            'baterias',
            'acumuladores-amg',
            'acumuladores-amg-auxiliar',
            'amortiguadores',
            'anticongelante',
            'automotriz',
            'balatas',
            'bandas',
            'bobinas-ignicion',
            'bujias',
            'cables-bujias',
            'condensadores',
            'filtros',
            'filtros-aceite',
            'filtros-aire',
            'filtros-cabina',
            'filtros-combustible',
            'fluidos-transmision-eje',
            'grasas',
            'kit-clutch',
            'liquido-frenos',
            'mangueras',
            'platinos',
            'plumas-limpiaparabrisas',
            'quimicos',
            'quimicos-aire-acondicionado',
            'quimicos-motor',
            'quimicos-adhesivos',
            'rotores-freno',
            'urea-automotriz'
        ];

        // Mapeo manual para slugs que difieren entre CSV y DB
        $manualMap = [
            'aceite-para-motor-a-diesel' => 'aceite-diesel',
            'aceite-para-motor-a-gasolina' => 'aceite-gasolina',
            'bujias' => 'bujias',
            'filtros-de-aire' => 'filtros-aire',
            'filtros-de-aceite' => 'filtros-aceite',
            'filtros-de-cabina' => 'filtros-cabina',
            'filtros-de-combustible' => 'filtros-combustible',
            'amortiguadores' => 'amortiguadores',
            'baterias' => 'baterias',
        ];

        $handle = fopen($csvFile, 'r');
        $headers = [];
        $row = 0;
        $importedCount = 0;

        $this->command->info('Importando productos desde catalogo.csv...');

        while (($data = fgetcsv($handle, 2000, ",")) !== FALSE) {
            $row++;

            // Detect header
            if (empty($headers)) {
                $firstCol = trim($data[0] ?? '');
                // Check for BOM or common header starts
                if (str_contains(strtoupper($firstCol), 'NO. DE PARTE') || str_contains(strtoupper($firstCol), 'SKU')) {
                    $headers = array_map(function ($h) {
                        return Str::slug($h);
                    }, $data);
                    $this->command->info("Cabeceras detectadas en fila $row: " . implode(', ', $headers));
                }
                continue;
            }

            // Map data to keys
            $item = [];
            foreach ($headers as $index => $key) {
                if (isset($data[$index])) {
                    $item[$key] = trim($data[$index]);
                }
            }

            // Extract fields
            $sku = $item['no-de-parte'] ?? $item['sku'] ?? null;
            if (!$sku)
                continue;

            $nombre = $item['nombre'] ?? 'Producto sin nombre';
            $descripcion = $item['descripcion'] ?? $nombre; // Fallback description

            // Clean price: remove '$', ',', spaces
            $priceRaw = $item['precio'] ?? '0';
            $precio = floatval(preg_replace('/[^0-9.]/', '', $priceRaw));

            $stock = intval($item['stock'] ?? 0);

            // Determine Category and Brand
            $catSpecific = $item['categoria-especifica'] ?? '';
            $catGeneral = $item['categoria-general'] ?? '';

            $catId = null;
            $finalSlug = null;

            // 1. Try Specific Category Match
            $slugSpecific = Str::slug($catSpecific);

            if (isset($catMap[$slugSpecific])) {
                $catId = $catMap[$slugSpecific];
                $finalSlug = $slugSpecific;
            } elseif (isset($manualMap[$slugSpecific])) {
                // Check mapped slug
                $mappedSlug = $manualMap[$slugSpecific];
                if (isset($slugToIdMap[$mappedSlug])) {
                    $catId = $slugToIdMap[$mappedSlug];
                    $finalSlug = $mappedSlug;
                }
            }

            // 2. Fallback to General Category
            if (!$catId) {
                $slugGeneral = Str::slug($catGeneral);
                if (isset($catMap[$slugGeneral])) {
                    $catId = $catMap[$slugGeneral];
                    $finalSlug = $slugGeneral;
                }
            }

            // 3. Absolute Fallback (First category)
            if (!$catId) {
                $catId = 1; // Default
                $finalSlug = 'refacciones';
            }

            // Determine Brand based on Category Slug
            $brand = 'Ford'; // Default
            if ($finalSlug && in_array($finalSlug, $motorcraftSlugs)) {
                $brand = 'Motorcraft';
            }

            // Insert or Update
            DB::table('productos')->updateOrInsert(
                ['sku' => $sku],
                [
                    'nombre' => $nombre,
                    'descripcion' => $descripcion,
                    'precio' => $precio,
                    'stock' => $stock > 0 ? $stock : 10,
                    'categoria_id' => $catId,
                    'marca_producto' => $brand,
                    'imagen_url' => null, // Let frontend handle placeholder or use specific path if known
                    'created_at' => now(),
                    'updated_at' => now(),
                    'status' => 'active'
                ]
            );
            $importedCount++;
        }

        fclose($handle);
        $this->command->info("Importación completada. $importedCount productos procesados.");
    }
}
