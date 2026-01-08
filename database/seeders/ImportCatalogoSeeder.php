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
        foreach ($categories as $cat) {
            $catMap[Str::slug($cat->nombre)] = $cat->categoria_id;
            $catMap[$cat->slug] = $cat->categoria_id;
        }

        // Add typical mappings if slugs differ slightly
        // CSV: "ACEITE PARA MOTOR A DIESEL" -> slug: "aceite-para-motor-a-diesel"
        // DB: "aceite-diesel"
        $manualMap = [
            'aceite-para-motor-a-diesel' => 'aceite-diesel',
            'aceite-para-motor-a-gasolina' => 'aceite-gasolina',
            'bujias' => 'bujias',
            'filtros-de-aire' => 'filtros-aire',
            'filtros-de-aceite' => 'filtros-aceite',
            // Add more as discovered
        ];

        $handle = fopen($csvFile, 'r');
        $headers = [];
        $row = 0;

        $this->command->info('Importando productos desde catalogo.csv...');

        while (($data = fgetcsv($handle, 2000, ",")) !== FALSE) {
            $row++;

            // Detect header
            if (empty($headers)) {
                // Check if this row is the header
                // Based on inspection: line starts with empty commas often, but we found "NO. DE PARTE"
                // Let's look for "NO. DE PARTE" or "SKU"
                $firstCol = trim($data[0] ?? '');
                if (str_contains(strtoupper($firstCol), 'NO. DE PARTE') || str_contains(strtoupper($firstCol), 'SKU')) {
                    $headers = array_map(function ($h) {
                        return Str::slug($h); }, $data);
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
                continue; // Skip empty rows

            $nombre = $item['nombre'] ?? 'Producto sin nombre';
            $descripcion = $item['descripcion'] ?? '';
            $precio = floatval(preg_replace('/[^0-9.]/', '', $item['precio'] ?? '0'));
            $stock = intval($item['stock'] ?? 0);

            // Determine Category
            $catSpecific = $item['categoria-especifica'] ?? '';
            $catGeneral = $item['categoria-general'] ?? '';

            $catId = null;

            // Try matching specific
            $slugSpecific = Str::slug($catSpecific);
            if (isset($catMap[$slugSpecific])) {
                $catId = $catMap[$slugSpecific];
            } elseif (isset($manualMap[$slugSpecific]) && isset($catMap[$manualMap[$slugSpecific]])) {
                $catId = $catMap[$manualMap[$slugSpecific]];
            }

            // Fallback to General
            if (!$catId) {
                $slugGeneral = Str::slug($catGeneral);
                if (isset($catMap[$slugGeneral])) {
                    $catId = $catMap[$slugGeneral];
                }
            }

            // Default fallback
            if (!$catId) {
                // Try strict string matching if slug failed?
                // Default to first category or 'Refacciones' (usually 1 if created first)
                $catId = 1;
            }

            // Insert or Update
            DB::table('productos')->updateOrInsert(
                ['sku' => $sku],
                [
                    'nombre' => $nombre,
                    'descripcion' => $descripcion,
                    'precio' => $precio,
                    'stock' => $stock > 0 ? $stock : 10, // Default stock if missing
                    'categoria_id' => $catId,
                    'marca_producto' => 'Ford', // Default brand
                    'imagen_url' => 'productos/placeholder.jpg', // Placeholder
                    'created_at' => now(),
                    'updated_at' => now(),
                    'status' => 'active'
                ]
            );
        }

        fclose($handle);
        $this->command->info("Importación completada.");
    }
}
