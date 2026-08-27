<?php

require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;

$outputPath = database_path('data/vehicles.sql');

echo "Generando dump SQL limpio en: $outputPath\n";

// Tables to export in order
$tables = ['vehicle_brands', 'vehicle_models', 'vehicle_versions'];

$content = "";
$content .= "-- Exportado automaticamente desde script de limpieza\n";
$content .= "SET FOREIGN_KEY_CHECKS=0;\n";

foreach ($tables as $table) {
    echo "Procesando tabla: $table...";

    // Get all rows
    $rows = DB::table($table)->get();
    $count = $rows->count();
    echo " ($count registros)\n";

    if ($count > 0) {
        $content .= "\n-- Tabla: $table --\n";
        // To avoid huge lines, we can do batch inserts or individual
        // For simplicity and readability, let's do batches of 100

        $chunks = $rows->chunk(100);

        foreach ($chunks as $chunk) {
            $valueStrings = [];
            foreach ($chunk as $row) {
                $values = [];
                foreach ((array) $row as $val) {
                    if (is_null($val)) {
                        $values[] = "NULL";
                    } elseif (is_numeric($val)) {
                        $values[] = $val;
                    } else {
                        $values[] = "'" . addslashes($val) . "'";
                    }
                }
                $valueStrings[] = "(" . implode(", ", $values) . ")";
            }

            $content .= "INSERT INTO `$table` VALUES " . implode(",\n", $valueStrings) . ";\n";
        }
    }
}

$content .= "\nSET FOREIGN_KEY_CHECKS=1;\n";

File::put($outputPath, $content);

echo "\n¡Exportación completada exitosamente!\n";
echo "Ahora puedes subir el archivo `database/data/vehicles.sql` a tu repositorio.\n";
