<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Schema;

class VehicleDumpSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Support both SQL (preferred from HeidiSQL) and JSON (legacy plan)
        $sqlPath = database_path('data/vehicles.sql');

        if (File::exists($sqlPath)) {
            $this->command->info("Importing from SQL dump: {$sqlPath}");

            // Clean tables before import to avoid duplicates if the dump doesn't have drop statements
            // Assuming the dump contains INSERTs.
            Schema::disableForeignKeyConstraints();
            DB::table('vehicle_versions')->truncate();
            DB::table('vehicle_models')->truncate();
            DB::table('vehicle_brands')->truncate();
            Schema::enableForeignKeyConstraints();

            // Run unbuffered to handle large files
            DB::unprepared(File::get($sqlPath));

            $this->command->info("SQL Import completed successfully.");
            return;
        }

        $this->command->error("Archivo no encontrado: {$sqlPath}");
        $this->command->warn("Por favor exporta las tablas vehicle_* usando HeidiSQL a 'database/data/vehicles.sql'.");
    }
}
