<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\VehicleBrand;
use App\Models\VehicleModel;
use App\Models\VehicleVersion;

class AddPerformanceVersionsSeeder extends Seeder
{
    public function run()
    {
        $trimMap = [
            'FORD' => [
                'Mustang' => ['Shelby GT350', 'Shelby GT500', 'Mach 1', 'Bullitt'],
                'Focus' => ['ST', 'RS'],
                'Fiesta' => ['ST'],
                'F-150' => ['Raptor', 'Raptor R', 'Tremor', 'Lightning'],
            ],
            'CHEVROLET' => [
                'Camaro' => ['ZL1', 'SS', 'Z28'],
                'Corvette' => ['Z06', 'ZR1', 'Grand Sport', 'Stingray'],
                'Silverado 1500' => ['ZR2', 'High Country', 'Trail Boss'],
                'Colorado' => ['ZR2', 'Z71'],
            ],
            'DODGE' => [
                'Challenger' => ['SRT Hellcat', 'SRT Demon', 'Scat Pack', 'R/T'],
                'Charger' => ['SRT Hellcat', 'Scat Pack', 'R/T'],
                'Durango' => ['SRT', 'SRT Hellcat'],
                'Ram 1500' => ['TRX', 'Rebel'], // Note: Ram might be its own brand 'RAM' in new DB
            ],
            'RAM' => [
                '1500' => ['TRX', 'Rebel', 'Laramie'], // Check both Dodge and Ram brands
            ],
            'JEEP' => [
                'Wrangler' => ['Rubicon', 'Rubicon 392', 'Sahara'],
                'Grand Cherokee' => ['Trackhawk', 'SRT', 'Summit'],
                'Gladiator' => ['Rubicon', 'Mojave'],
            ],
            'TOYOTA' => [
                'Tacoma' => ['TRD Pro', 'TRD Off-Road', 'TRD Sport'],
                'Tundra' => ['TRD Pro', '1794 Edition'],
                '4Runner' => ['TRD Pro', 'TRD Off-Road'],
                'Supra' => ['GR', '3.0 Premium'],
                'GR86' => ['Premium', 'Base'],
            ],
            'NISSAN' => [
                'GT-R' => ['NISMO', 'Track Edition'],
                '370Z' => ['NISMO'],
                'Z' => ['Performance', 'Proto Spec'],
                'Frontier' => ['PRO-4X'],
            ],
            'HONDA' => [
                'Civic' => ['Type R', 'Si'],
                'Integra' => ['Type S'], // Acura
            ],
            'ACURA' => [
                'Integra' => ['Type S', 'A-Spec'],
                'TLX' => ['Type S'],
                'MDX' => ['Type S'],
            ],
            'VOLKSWAGEN' => [
                'Golf' => ['GTI', 'R'],
                'Jetta' => ['GLI'],
            ]
        ];

        foreach ($trimMap as $brandName => $models) {
            $brand = VehicleBrand::where('name', $brandName)->first();

            if (!$brand) {
                $this->command->warn("Brand $brandName not found in DB.");
                continue;
            }

            foreach ($models as $modelName => $versions) {
                // Try to find the model by name
                // Note: Model names in DB might be "F-150 SuperCrew", etc. 
                // We'll search for exact match first, then LIKE
                $model = VehicleModel::where('vehicle_brand_id', $brand->id)
                    ->where('name', $modelName)
                    ->first();

                if (!$model) {
                    // Try loose search
                    $model = VehicleModel::where('vehicle_brand_id', $brand->id)
                        ->where('name', 'LIKE', "$modelName%")
                        ->first();
                }

                if ($model) {
                    $this->command->info("Checking $brandName $model->name...");
                    foreach ($versions as $versionName) {
                        VehicleVersion::firstOrCreate([
                            'vehicle_model_id' => $model->id,
                            'name' => $versionName
                        ]);
                    }
                } else {
                    // Create the model if it's a popular one missing (e.g. maybe "Ram 1500" is strictly "1500" under RAM brand)
                    $this->command->warn("Model $modelName not found for $brandName. Creating it.");
                    $model = VehicleModel::firstOrCreate([
                        'vehicle_brand_id' => $brand->id,
                        'name' => $modelName
                    ]);
                    foreach ($versions as $versionName) {
                        VehicleVersion::firstOrCreate([
                            'vehicle_model_id' => $model->id,
                            'name' => $versionName
                        ]);
                    }
                }
            }
        }
        $this->command->info('Performance versions audit/creation complete.');
    }
}
