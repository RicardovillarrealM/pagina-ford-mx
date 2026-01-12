<?php
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use App\Models\VehicleVersion;
use Illuminate\Support\Facades\DB;

echo "Iniciando limpieza de espacios en versiones...\n";

// 1. Get all versions
$versions = VehicleVersion::all();
$count = 0;

DB::beginTransaction();
try {
    foreach ($versions as $version) {
        $original = $version->name;
        // Replace multiple spaces with single space and trim
        $cleaned = preg_replace('/\s+/', ' ', trim($original));

        if ($original !== $cleaned) {
            echo "Corrigiendo ID {$version->id}: '$original' -> '$cleaned'\n";
            $version->name = $cleaned;
            // Check for duplicate after cleaning if you had a Unique constraint (might fail if strict)
            // For now, we update. Duplicate merging would be a second step.
            $version->save();
            $count++;
        }
    }
    DB::commit();
    echo "Se han corregido $count versiones con espaciado incorrecto.\n";

} catch (\Exception $e) {
    DB::rollBack();
    echo "Error: " . $e->getMessage();
}
