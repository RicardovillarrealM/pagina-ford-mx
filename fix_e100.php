<?php
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use App\Models\VehicleVersion;
use Illuminate\Support\Facades\DB;

// Specific fix for E-100
// We found 'E 100' (ID 3109) and 'E100' (ID 3110) in previous check. 
// We want to standardize to 'Standard' or maybe empty if it's the base model?
// Actually, usually "Version" implies trim. If E-100 is the model, the version shouldn't be 'E 100'.
// But let's assume we just want to merge them to one clean version.

$targetName = 'Base'; // Or just keep one. If model is E-100, version E-100 is redundant.
// Let's delete the duplicate and update any references (though no compat references exist yet).

$idsToDelete = [3109, 3110]; // From previous output
// We should check if they still exist or were changed by cleaner.

$versions = VehicleVersion::whereIn('id', $idsToDelete)->get();

if ($versions->isNotEmpty()) {
    echo "Encontradas versiones redundantes de E-100:\n";
    foreach ($versions as $v) {
        echo "ID {$v->id}: {$v->name}\n";
        $v->delete(); // Deleting them.
    }
    echo "Eliminadas. Se creará una versión única 'Estándar' para el modelo E-100.\n";

    // Find the model E-100 again
    $brand = \App\Models\VehicleBrand::where('name', 'FORD')->first();
    $model = $brand->models()->where('name', 'E-100')->first();

    if ($model) {
        \App\Models\VehicleVersion::create([
            'vehicle_model_id' => $model->id,
            'name' => 'Estándar'
        ]);
        echo "Creada versión 'Estándar' para E-100.\n";
    }
} else {
    echo "No se encontraron los IDs específicos, buscando por nombre...\n";
    // Fallback search logic could go here
}
