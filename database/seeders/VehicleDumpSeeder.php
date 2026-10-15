<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Schema;

class VehicleDumpSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $csvVehicles = storage_path('app/vehiculos_completo.csv');
        $csvCompat = storage_path('app/compatibilidades.csv');

        if (File::exists($csvVehicles)) {
            $this->command->info("Cargando marcas, modelos y versiones desde: {$csvVehicles}");

            $handle = fopen($csvVehicles, 'r');
            fgetcsv($handle); // Header

            $brands = [];
            $models = [];
            $versions = [];
            $seenModels = [];
            $seenVersions = [];

            while (($row = fgetcsv($handle)) !== false) {
                if (count($row) < 6) continue;
                $bId = (int)$row[0];
                $bName = mb_substr(trim($row[1]), 0, 80);
                $mId = !empty($row[2]) ? (int)$row[2] : null;
                $mName = mb_substr(trim($row[3]), 0, 80);
                $vId = !empty($row[4]) ? (int)$row[4] : null;
                $vName = mb_substr(trim($row[5]), 0, 120);

                if ($bId && $bName && !isset($brands[$bId])) {
                    $brands[$bId] = [
                        'id' => $bId,
                        'name' => $bName,
                        'created_at' => now(),
                        'updated_at' => now()
                    ];
                }

                if ($bId && $mId && $mName) {
                    $mKey = $bId . '|' . mb_strtolower($mName);
                    if (!isset($seenModels[$mKey])) {
                        $seenModels[$mKey] = $mId;
                        $models[$mId] = [
                            'id' => $mId,
                            'vehicle_brand_id' => $bId,
                            'name' => $mName,
                            'created_at' => now(),
                            'updated_at' => now()
                        ];
                    }
                }

                if ($mId && $vId && $vName) {
                    $vKey = $mId . '|' . mb_strtolower($vName);
                    if (!isset($seenVersions[$vKey])) {
                        $seenVersions[$vKey] = $vId;
                        $versions[$vId] = [
                            'id' => $vId,
                            'vehicle_model_id' => $mId,
                            'name' => $vName,
                            'created_at' => now(),
                            'updated_at' => now()
                        ];
                    }
                }
            }
            fclose($handle);

            Schema::disableForeignKeyConstraints();
            DB::table('vehicle_versions')->truncate();
            DB::table('vehicle_models')->truncate();
            DB::table('vehicle_brands')->truncate();

            DB::table('vehicle_brands')->insert(array_values($brands));
            foreach (array_chunk(array_values($models), 300) as $chunk) {
                DB::table('vehicle_models')->insert($chunk);
            }
            foreach (array_chunk(array_values($versions), 300) as $chunk) {
                DB::table('vehicle_versions')->insert($chunk);
            }
            Schema::enableForeignKeyConstraints();

            $this->command->info("Vehículos importados exitosamente: " . count($brands) . " marcas, " . count($models) . " modelos, " . count($versions) . " versiones.");
        }

        // Cargar compatibilidades en productos
        if (File::exists($csvCompat)) {
            $this->command->info("Cargando compatibilidades en productos desde: {$csvCompat}");

            $skuToId = DB::table('productos')->pluck('producto_id', 'sku')->toArray();
            if (!empty($skuToId)) {
                $handle = fopen($csvCompat, 'r');
                fgetcsv($handle);

                $grouped = [];
                while (($row = fgetcsv($handle)) !== false) {
                    if (count($row) < 6) continue;
                    $sku = trim($row[5]);
                    if (!isset($skuToId[$sku])) continue;
                    $pId = $skuToId[$sku];

                    $marca = trim($row[0]);
                    $modelo = trim($row[1]);
                    $version = trim($row[2]);
                    $inicio = is_numeric($row[3]) ? (int)$row[3] : 0;
                    $cobertura = trim($row[4]);

                    $years = [];
                    $coberturaUpper = strtoupper($cobertura);
                    if (str_contains($coberturaUpper, 'EN ADELANTE')) {
                        $startY = (int)filter_var($coberturaUpper, FILTER_SANITIZE_NUMBER_INT);
                        if ($startY <= 0) $startY = $inicio;
                        if ($startY > 0) {
                            for ($y = $startY; $y <= 2027; $y++) $years[] = (string)$y;
                        }
                    } elseif (str_contains($coberturaUpper, 'Y ANTERIORES')) {
                        $endY = (int)filter_var($coberturaUpper, FILTER_SANITIZE_NUMBER_INT);
                        $startY = $inicio > 0 ? $inicio : ($endY - 10);
                        for ($y = $startY; $y <= $endY; $y++) $years[] = (string)$y;
                    } elseif (str_contains($coberturaUpper, '-') || str_contains($coberturaUpper, ' A ')) {
                        $parts = explode('-', str_replace(' A ', '-', $coberturaUpper));
                        if (count($parts) >= 2) {
                            $startY = (int)trim($parts[0]);
                            $endY = (int)trim($parts[1]);
                            if ($startY > 0 && $endY >= $startY) {
                                for ($y = $startY; $y <= $endY; $y++) $years[] = (string)$y;
                            }
                        }
                    } elseif (is_numeric($coberturaUpper)) {
                        $years[] = $coberturaUpper;
                    } elseif ($inicio > 0) {
                        $years[] = (string)$inicio;
                    }

                    $item = [
                        'marca' => $marca,
                        'modelo' => $modelo,
                        'version' => ($version !== '' && $version !== 'TODOS') ? $version : null,
                        'anios' => $years
                    ];
                    if ($item['version'] === null) unset($item['version']);

                    $grouped[$pId][] = $item;
                }
                fclose($handle);

                foreach (array_chunk(array_keys($grouped), 100) as $pIds) {
                    $cases = [];
                    $bindings = [];
                    foreach ($pIds as $pId) {
                        $cases[] = "WHEN ? THEN CAST(? AS JSON)";
                        $bindings[] = $pId;
                        $bindings[] = json_encode($grouped[$pId]);
                    }
                    $inPlaceholders = implode(',', array_fill(0, count($pIds), '?'));
                    $bindings = array_merge($bindings, $pIds);
                    $sql = "UPDATE productos SET compatibilidad = CASE producto_id " . implode(' ', $cases) . " END WHERE producto_id IN ($inPlaceholders)";
                    DB::statement($sql, $bindings);
                }

                $this->command->info("Compatibilidades asignadas a " . count($grouped) . " productos.");
            }
        }
    }
}
