<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\VehicleBrand;
use App\Models\VehicleModel;
use App\Models\VehicleVersion;

class AddVolkswagenSeeder extends Seeder
{
    public function run()
    {
        $brand = VehicleBrand::firstOrCreate(['name' => 'VOLKSWAGEN']);
        $this->command->info("Created Brand: VOLKSWAGEN");

        $models = [
            'Golf' => ['GTI', 'R', 'Highline', 'Comfortline', 'Trendline'],
            'Jetta' => ['GLI', 'Sportline', 'Comfortline', 'Trendline', 'Live'],
            'Vento' => ['Highline', 'Comfortline', 'Startline', 'Active'],
            'Polo' => ['GTI', 'Design', 'Startline'],
            'Virtus' => ['Highline', 'Comfortline', 'Trendline', 'GTS'],
            'Tiguan' => ['R-Line', 'Highline', 'Comfortline', 'Trendline'],
            'Taos' => ['Highline', 'Comfortline', 'Trendline'],
            'T-Cross' => ['Highline', 'Comfortline', 'Trendline'],
            'Teramont' => ['Highline', 'Comfortline', 'Trendline'],
            'Cross Sport' => ['R-Line'],
            'Amarok' => ['Highline', 'V6', 'Startline'],
            'Saveiro' => ['Robust', 'Trendline', 'Cross'],
            'Beetle' => ['Sport', 'Dune', 'Final Edition', 'Trendline'],
            'Passat' => ['Highline', 'Comfortline', 'V6'],
            'Bora' => ['GLI', 'Style', 'Active'],
        ];

        foreach ($models as $modelName => $versions) {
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

        $this->command->info("Volkswagen models and versions added successfully.");
    }
}
