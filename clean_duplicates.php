<?php
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use App\Models\VehicleVersion;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\DB;

// Heuristic cleaning script
// Strategy:
// 1. Iterate through groups of duplicates.
// 2. Keep the one that looks "Cleanest" (e.g. fewer special chars, or just the first ID).
// 3. Delete the others.

echo "Iniciando eliminación de duplicados...\n";

$models = \App\Models\VehicleModel::with('versions')->get();
$deletedCount = 0;
$fixedRedundancy = 0;

DB::beginTransaction();
try {
    foreach ($models as $model) {
        $versions = $model->versions;
        $normalizedGroups = []; // 'normalized_string' => [version_obj, version_obj...]

        // Group by normalized name
        foreach ($versions as $v) {
            // Normalize: remove special chars, spaces, lowercase
            $clean = preg_replace('/[^a-z0-9]/', '', strtolower($v->name));
            $normalizedGroups[$clean][] = $v;
        }

        foreach ($normalizedGroups as $key => $group) {
            // 1. Handle Redundancy (Version Name == Model Name)
            // If the normalized name matches the model normalized name, we might want to rename it to "Estándar"
            // But only if there aren't OTHER real versions. 
            // For now, let's just focus on DELETING duplicates.

            if (count($group) > 1) {
                // Determine the "Winner"
                // Heuristic: Prefer strings WITHOUT slash at the start/end/middle if possible, or shortest/cleanest
                // For this simple pass: Keep the first one (lowest ID usually)
                $winner = $group[0];

                // You could add logic here: if $group[1] looks better, pick that.
                // E.g. 'XC90' vs 'XC 90' -> usually the one without weird spaces is better? 
                // Let's just default to First.

                echo "Merging in Model '{$model->name}':\n";
                echo "  Keeping: {$winner->name} (ID: {$winner->id})\n";

                for ($i = 1; $i < count($group); $i++) {
                    $loser = $group[$i];
                    echo "  Deleting: {$loser->name} (ID: {$loser->id})\n";
                    $loser->delete();
                    $deletedCount++;
                }
            }
        }

        // 2. Handle Redundancy (Version == Model Name)
        // Re-fetch versions after deletions? No, we can just iterate.
        // Actually, let's handle this in a separate pass or just note it.
        // Based on user request, duplicates were the main pain.
        // If we want to fix "TR7 version inside TR7 model", we can rename it.
        /*
        foreach ($versions as $v) {
             if ($v->exists) { // If not deleted above
                 $vName =  preg_replace('/[^a-z0-9]/', '', strtolower($v->name));
                 $mName =  preg_replace('/[^a-z0-9]/', '', strtolower($model->name));
                 if ($vName === $mName) {
                     // Rename to 'Estándar' only if it's the ONLY version? 
                     // Or just rename it to 'Base' / 'Estándar'
                     $v->name = 'Estándar';
                     $v->save();
                     $fixedRedundancy++;
                 }
             }
        }
        */
    }

    DB::commit();
    echo "\nProceso finalizado.\n";
    echo "Registros eliminados (duplicados): $deletedCount\n";
    // echo "Registros renombrados (redundantes): $fixedRedundancy\n";

} catch (\Exception $e) {
    DB::rollBack();
    echo "Error: " . $e->getMessage();
}
