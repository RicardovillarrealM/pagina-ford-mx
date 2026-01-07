<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use App\Models\VehicleBrand;
use App\Models\VehicleModel;
use App\Models\VehicleVersion;

class VehicleSeeder extends Seeder
{
    public function run()
    {
        // 1. Truncate tables to start fresh
        DB::statement('SET FOREIGN_KEY_CHECKS=0;');
        VehicleVersion::truncate();
        VehicleModel::truncate();
        VehicleBrand::truncate();
        DB::statement('SET FOREIGN_KEY_CHECKS=1;');

        $dataDir = base_path('database/new_vehicle_source/data');
        $makesFile = $dataDir . '/makes_and_models.json';

        if (!File::exists($makesFile)) {
            $this->command->error("Makes file not found at: $makesFile");
            return;
        }

        $makesData = json_decode(File::get($makesFile), true);

        foreach ($makesData as $makeData) {
            $makeName = $makeData['make_name'];
            $makeSlug = $makeData['make_slug'];

            $this->command->info("Processing Brand: $makeName");

            // Create Brand
            $brand = VehicleBrand::create(['name' => $makeName]);

            // Load Styles File (Versions)
            $stylesFile = $dataDir . "/styles/{$makeSlug}.json";
            $stylesData = [];
            if (File::exists($stylesFile)) {
                $stylesData = json_decode(File::get($stylesFile), true);
            }

            // Process Models
            // The structure is: "models": { "ModelName": { ... }, "ModelName2": { ... } }
            if (isset($makeData['models'])) {
                foreach ($makeData['models'] as $modelName => $modelInfo) {
                    // Create Model
                    $model = VehicleModel::create([
                        'vehicle_brand_id' => $brand->id,
                        'name' => $modelName
                    ]);

                    // Process Versions (Styles) if available
                    // The styles file structure is: { "ModelName": { "StyleName": {...}, "StyleName2": {...} } }
                    if (isset($stylesData[$modelName])) {
                        // $stylesData[$modelName] is an object where keys are the style names
                        foreach ($stylesData[$modelName] as $styleName => $styleInfo) {
                            VehicleVersion::create([
                                'vehicle_model_id' => $model->id,
                                'name' => $styleName
                            ]);
                        }
                    }
                }
            }
        }

        $this->command->info('Vehicle data imported successfully!');
    }
}
