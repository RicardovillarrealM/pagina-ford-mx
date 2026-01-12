<?php
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use App\Models\VehicleModel;
use Illuminate\Support\Str;

echo "Escaneando posibles duplicados y redundancias en versiones...\n\n";

$models = VehicleModel::with('versions', 'brand')->get();
$issuesFound = 0;

foreach ($models as $model) {
    if ($model->versions->isEmpty())
        continue;

    $versions = $model->versions;
    $normalized = []; // 'clean_name' => 'original_name'

    // 1. Check for Redundancy (Version ~ Model Name)
    foreach ($versions as $v) {
        $vName = preg_replace('/[^a-z0-9]/', '', strtolower($v->name));
        $mName = preg_replace('/[^a-z0-9]/', '', strtolower($model->name));

        // If version is basically the model name (e.g. Model E-100, Version E100)
        if ($vName === $mName || str_contains($vName, $mName)) {
            // Only flag if it's very short/exact match, preventing false positives like "F-150 XL" containing "F-150"
            if (strlen($vName) <= strlen($mName) + 1) {
                echo "[REDUNDANCIA] Marca: {$model->brand->name} | Modelo: {$model->name} | Version sospechosa: '{$v->name}'\n";
                $issuesFound++;
            }
        }
    }

    // 2. Check for Duplicates (Version A ~ Version B)
    foreach ($versions as $v) {
        // Normalize: remove special chars, spaces, lowercase
        $clean = preg_replace('/[^a-z0-9]/', '', strtolower($v->name));

        if (isset($normalized[$clean])) {
            echo "[DUPLICADO] Marca: {$model->brand->name} | Modelo: {$model->name} | '{$v->name}' es similar a '{$normalized[$clean]}'\n";
            $issuesFound++;
        } else {
            $normalized[$clean] = $v->name;
        }
    }
}

if ($issuesFound === 0) {
    echo "No se encontraron problemas obvios con este escaneo.\n";
} else {
    echo "\nTotal de posibles problemas encontrados: $issuesFound\n";
}
