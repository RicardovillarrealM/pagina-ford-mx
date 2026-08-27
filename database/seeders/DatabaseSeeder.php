<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Schema;
use App\Models\User;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // ---------------------------------------------------------------------
        // 1. Clean Database
        // ---------------------------------------------------------------------
        Schema::disableForeignKeyConstraints();
        DB::table('users')->truncate();
        DB::table('categorias')->truncate();
        DB::table('productos')->truncate();
        DB::table('postal_codes_mx')->truncate();
        Schema::enableForeignKeyConstraints();

        $this->command->info('Tablas limpiadas.');

        // ---------------------------------------------------------------------
        // 2. Users
        // ---------------------------------------------------------------------
        DB::table('users')->insert([
            [
                'id' => 1,
                'name' => 'Axel Langle',
                'email' => 'axellangle40@gmail.com',
                'email_verified_at' => null,
                'password' => Hash::make('12345678'),
                'rol' => 'cliente',
                'remember_token' => null,
                'created_at' => '2025-11-27 03:59:27',
                'updated_at' => '2025-11-27 03:59:27',
                'stripe_id' => null,
                'pm_type' => null,
                'pm_last_four' => null,
                'trial_ends_at' => null,
                'google_id' => null,
                'avatar' => null,
                'phone' => null,
            ],
            [
                'id' => 2,
                'name' => 'Ricardo Villarreal',
                'email' => 'ricardovillarrealm85@gmail.com',
                'email_verified_at' => null,
                'password' => Hash::make('12345678'),
                'rol' => 'cliente',
                'remember_token' => null,
                'created_at' => '2025-11-27 04:09:36',
                'updated_at' => '2025-11-27 04:09:36',
                'stripe_id' => null,
                'pm_type' => null,
                'pm_last_four' => null,
                'trial_ends_at' => null,
                'google_id' => null,
                'avatar' => null,
                'phone' => null,
            ],
            [
                'id' => 3,
                'name' => 'Joseline Casiano',
                'email' => 'joseline_1323144031@uptecamac.edu.mx',
                'email_verified_at' => null,
                'password' => Hash::make('12345678'),
                'rol' => 'cliente',
                'remember_token' => 'Uxc68ESVuJ5HYBDufQSaewFE1IFij3h4hqGodH98BcPohdldKFEdLA2DYlEA',
                'created_at' => '2025-11-27 04:11:55',
                'updated_at' => '2025-11-27 04:11:55',
                'stripe_id' => null,
                'pm_type' => null,
                'pm_last_four' => null,
                'trial_ends_at' => null,
                'google_id' => null,
                'avatar' => null,
                'phone' => null,
            ],
            [
                'id' => 4,
                'name' => 'SuperAdmin',
                'email' => 'admin@zapata.com',
                'email_verified_at' => '2025-12-01 23:00:35',
                'password' => '$2y$12$KbRoJYlaicASJBY7KxVqKulhvmzLi3cEt5FwGPPUgmDcEcL0fxSdu',
                'rol' => 'admin',
                'remember_token' => null,
                'created_at' => '2025-12-01 23:00:35',
                'updated_at' => '2025-12-01 23:00:35',
                'stripe_id' => null,
                'pm_type' => null,
                'pm_last_four' => null,
                'trial_ends_at' => null,
                'google_id' => null,
                'avatar' => null,
                'phone' => null,
            ],
        ]);

        $this->command->info('Users seeded.');

        // ---------------------------------------------------------------------
        // 3. Categorias (Sincronización con Seeder externo)
        // ---------------------------------------------------------------------
        $this->call(SyncFullDatabaseSeeder::class);
        $this->command->info('Categorias sincronizadas usando SyncFullDatabaseSeeder.');

        // Mapeo de slugs a IDs para uso posterior si es necesario
        $categories = DB::table('categorias')->get();
        $catMap = [];
        foreach ($categories as $cat) {
            $catMap[$cat->slug] = $cat->categoria_id;
        }

        // ---------------------------------------------------------------------
        // 4. Productos
        // ---------------------------------------------------------------------
        $this->command->info('Productos removidos del seed (tabla vacía para importación limpia).');

        // ---------------------------------------------------------------------
        // 5. Direcciones
        // ---------------------------------------------------------------------
        $userIds = [1, 2, 3];
        foreach ($userIds as $userId) {
            DB::table('direcciones')->insert([
                'user_id' => $userId,
                'calle' => 'Av. Siempre Viva',
                'numero_interior' => '123',
                'colonia' => 'Centro',
                'municipio' => 'Springfield',
                'ciudad' => 'Springfield',
                'estado' => 'CDMX',
                'codigo_postal' => '12345',
                'referencias' => 'Casa amarilla',
                'tipo_domicilio' => 'residencial',
                'nombre_contacto' => 'Contacto ' . $userId,
                'telefono_contacto' => '5555555555',
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }
        $this->command->info('Direcciones creadas.');

        // ---------------------------------------------------------------------
        // 6. Vehiculos
        // ---------------------------------------------------------------------
        $this->call(VehicleDumpSeeder::class);
        $this->command->info('Vehiculos seeded desde Dump SQL.');

        // ---------------------------------------------------------------------
        // 7. Postal Codes (CSV Load)
        // ---------------------------------------------------------------------
        $csvPath = __DIR__ . '/postal_codes_mx.csv';
        $tableName = 'postal_codes_mx';

        if (File::exists($csvPath)) {
            $csvPath = str_replace('\\', '/', $csvPath);
            $loadDataSql = "
                LOAD DATA INFILE '{$csvPath}'
                INTO TABLE {$tableName}
                FIELDS TERMINATED BY ','
                ENCLOSED BY '\"'
                LINES TERMINATED BY '\\n'
                IGNORE 1 LINES
                (d_codigo, d_asenta, d_tipo_asenta, d_mnpio, d_estado, d_ciudad, d_CP, c_estado, c_oficina, @dummy, c_tipo_asenta, c_mnpio, id_asenta_cpcons, d_zona, c_cve_ciudad)
            ";

            try {
                DB::connection()->getpdo()->exec($loadDataSql);
                $this->command->info('Postal codes seeded via LOAD DATA INFILE.');
            } catch (\Exception $e) {
                $this->command->warn("LOAD DATA INFILE Failed: " . $e->getMessage());
                $this->command->info("Cargando codigos postales via PHP stream (proceso en lotes)...");
                
                if (($handle = fopen($csvPath, "r")) !== FALSE) {
                    fgetcsv($handle, 1000, ","); // Skip header
                    $batch = [];
                    $batchSize = 1000;
                    
                    DB::beginTransaction();
                    try {
                        while (($data = fgetcsv($handle, 1000, ",")) !== FALSE) {
                            if (count($data) < 15) continue;
                            
                            $batch[] = [
                                'd_codigo' => str_pad($data[0], 5, '0', STR_PAD_LEFT), // Asegurar longitud 5
                                'd_asenta' => $data[1],
                                'd_tipo_asenta' => $data[2],
                                'd_mnpio' => $data[3],
                                'd_estado' => $data[4],
                                'd_ciudad' => $data[5],
                                'd_CP' => $data[6],
                                'c_estado' => $data[7],
                                'c_oficina' => $data[8],
                                'c_tipo_asenta' => $data[10],
                                'c_mnpio' => $data[11],
                                'id_asenta_cpcons' => $data[12],
                                'd_zona' => $data[13],
                                'c_cve_ciudad' => $data[14],
                            ];

                            if (count($batch) >= $batchSize) {
                                DB::table($tableName)->insert($batch);
                                $batch = [];
                            }
                        }
                        if (count($batch) > 0) {
                            DB::table($tableName)->insert($batch);
                        }
                        DB::commit();
                        $this->command->info("Codigos postales importados con exito via PHP stream.");
                    } catch (\Exception $ex) {
                        DB::rollBack();
                        $this->command->error("Error importando via PHP: " . $ex->getMessage());
                    }
                    fclose($handle);
                }
            }
        } else {
            $this->command->warn("Postal codes CSV not found at: {$csvPath}");
        }
    }
}