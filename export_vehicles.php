<?php

require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use App\Models\VehicleBrand;
use Illuminate\Support\Facades\DB;

$outputFile = 'storage/app/vehiculos_completo.csv';
$handle = fopen($outputFile, 'w');

// BOM for Excel to read UTF-8 correctly
fputs($handle, "\xEF\xBB\xBF");

// Headers
fputcsv($handle, ['Marca ID', 'Marca Nombre', 'Modelo ID', 'Modelo Nombre', 'Version ID', 'Version Nombre']);

echo "Exportando vehiculos...\n";

// Fetch with relationships to minimize queries, using chunks if necessary
// Assuming structure: Brand -> Models -> Versions
$brands = VehicleBrand::with(['models.versions'])->get();

$count = 0;
foreach ($brands as $brand) {
    if ($brand->models->isEmpty()) {
        // Marca sin modelos
        fputcsv($handle, [
            $brand->id,
            $brand->name,
            '',
            '',
            '',
            ''
        ]);
        $count++;
    } else {
        foreach ($brand->models as $model) {
            if ($model->versions->isEmpty()) {
                // Modelo sin versiones
                fputcsv($handle, [
                    $brand->id,
                    $brand->name,
                    $model->id,
                    $model->name,
                    '',
                    ''
                ]);
                $count++;
            } else {
                foreach ($model->versions as $version) {
                    fputcsv($handle, [
                        $brand->id,
                        $brand->name,
                        $model->id,
                        $model->name,
                        $version->id,
                        $version->name
                    ]);
                    $count++;
                }
            }
        }
    }
}

fclose($handle);

echo "Exportación completada: $outputFile\n";
echo "Total de registros generados: $count\n";
