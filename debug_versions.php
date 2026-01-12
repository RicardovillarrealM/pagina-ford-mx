<?php
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use App\Models\VehicleBrand;

$brandName = 'FORD';
$modelName = 'E-100'; // Adjust as needed if the model itself is the issue

$brand = VehicleBrand::where('name', $brandName)->first();

if (!$brand) {
    echo "Marca '$brandName' no encontrada.\n";
    exit;
}

$model = $brand->models()->where('name', 'LIKE', "%E-100%")->orWhere('name', 'LIKE', "%E 100%")->get();

if ($model->isEmpty()) {
    echo "Modelo '$modelName' no encontrado en '$brandName'.\n";
    // List all models to debug
    // foreach ($brand->models as $m) echo $m->name . "\n";
    exit;
}

foreach ($model as $m) {
    echo "Modelo: {$m->name} (ID: {$m->id})\n";
    foreach ($m->versions as $v) {
        echo " - Version: '{$v->name}' (ID: {$v->id})\n";
    }
}
