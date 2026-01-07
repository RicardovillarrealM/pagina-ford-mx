<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\VehicleBrand;
use App\Models\VehicleModel;
use App\Models\VehicleVersion;

class AddRangerRaptorSeeder extends Seeder
{
    public function run()
    {
        $ford = VehicleBrand::firstOrCreate(['name' => 'FORD']);

        $ranger = VehicleModel::firstOrCreate([
            'vehicle_brand_id' => $ford->id,
            'name' => 'Ranger'
        ]);

        // Add Ranger Raptor if it doesn't exist
        $raptor = VehicleVersion::firstOrCreate([
            'vehicle_model_id' => $ranger->id,
            'name' => 'Ranger Raptor'
        ]);

        // Also add "Raptor" just in case that's what they expect under Ranger
        $raptorSimple = VehicleVersion::firstOrCreate([
            'vehicle_model_id' => $ranger->id,
            'name' => 'Raptor'
        ]);

        $this->command->info('Ford Ranger Raptor versions added successfully.');
    }
}
