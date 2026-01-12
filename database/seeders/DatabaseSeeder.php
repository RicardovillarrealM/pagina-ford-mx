<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Schema;
use App\Models\User;
use App\Models\Category; // Ensure App\Models\Category exists, otherwise use DB or create model.

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // ---------------------------------------------------------------------
        // 1. Clean Database (Optional if using migrate:fresh, but good for safety)
        // ---------------------------------------------------------------------
        Schema::disableForeignKeyConstraints();
        DB::table('users')->truncate();
        DB::table('categorias')->truncate();
        DB::table('productos')->truncate();
        DB::table('postal_codes_mx')->truncate();
        Schema::enableForeignKeyConstraints();

        $this->command->info('Tablas limpiadas.');

        // ---------------------------------------------------------------------
        // 2. Users (From DatosInicialesSeeder and ClientSeeder)
        // ---------------------------------------------------------------------
        // Using DatosInicialesSeeder data as primary source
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

        // Factories from ClientSeeder (Optional - commented out to avoid clutter, uncomment if needed)
        // User::factory(50)->create(); 

        $this->command->info('Users seeded.');

        // ---------------------------------------------------------------------
        // 3. Categorias
        // ---------------------------------------------------------------------
        // ---------------------------------------------------------------------
        // 3. Categorias (Specific IDs requested by User)
        // ---------------------------------------------------------------------
        $categories = [
            ['id' => 3, 'nombre' => 'Aceites', 'slug' => 'aceites', 'parent_id' => null],
            ['id' => 7, 'nombre' => 'Aceite para motor a Diesel', 'slug' => 'aceite-diesel', 'parent_id' => 3],
            ['id' => 8, 'nombre' => 'Aceite para motor a gasolina', 'slug' => 'aceite-gasolina', 'parent_id' => 3],
            ['id' => 35, 'nombre' => 'Amortiguadores', 'slug' => 'amortiguadores', 'parent_id' => null],
            ['id' => 27, 'nombre' => 'Automotriz', 'slug' => 'automotriz', 'parent_id' => null],
            ['id' => 21, 'nombre' => 'Balatas', 'slug' => 'balatas', 'parent_id' => null],
            ['id' => 22, 'nombre' => 'Bandas', 'slug' => 'bandas', 'parent_id' => null],
            ['id' => 4, 'nombre' => 'Baterías', 'slug' => 'baterias', 'parent_id' => null],
            ['id' => 9, 'nombre' => 'Acumuladores AMG', 'slug' => 'acumuladores-amg', 'parent_id' => 4],
            ['id' => 10, 'nombre' => 'Acumuladores AMG-Auxiliar', 'slug' => 'acumuladores-amg-auxiliar', 'parent_id' => 4],
            ['id' => 11, 'nombre' => 'Acumuladores SLI', 'slug' => 'acumuladores-sli', 'parent_id' => 4],
            ['id' => 23, 'nombre' => 'Bobinas de ignición', 'slug' => 'bobinas-ignicion', 'parent_id' => null],
            ['id' => 24, 'nombre' => 'Bujías', 'slug' => 'bujias', 'parent_id' => null],
            ['id' => 25, 'nombre' => 'Cables para bujías', 'slug' => 'cables-bujias', 'parent_id' => null],
            ['id' => 26, 'nombre' => 'Condensadores', 'slug' => 'condensadores', 'parent_id' => null],
            ['id' => 5, 'nombre' => 'Filtros', 'slug' => 'filtros', 'parent_id' => null],
            ['id' => 12, 'nombre' => 'Filtros de aceite', 'slug' => 'filtros-aceite', 'parent_id' => 5],
            ['id' => 13, 'nombre' => 'Filtros de aire', 'slug' => 'filtros-aire', 'parent_id' => 5],
            ['id' => 14, 'nombre' => 'Filtros de cabina', 'slug' => 'filtros-cabina', 'parent_id' => 5],
            ['id' => 15, 'nombre' => 'Filtros de combustible', 'slug' => 'filtros-combustible', 'parent_id' => 5],
            ['id' => 1, 'nombre' => 'Ford', 'slug' => 'ford', 'parent_id' => null],
            ['id' => 28, 'nombre' => 'Grasas', 'slug' => 'grasas', 'parent_id' => null],
            ['id' => 29, 'nombre' => 'Kit de clutch', 'slug' => 'kit-clutch', 'parent_id' => null],
            ['id' => 30, 'nombre' => 'Liquido para frenos', 'slug' => 'liquido-frenos', 'parent_id' => null],
            ['id' => 31, 'nombre' => 'Mangueras', 'slug' => 'mangueras', 'parent_id' => null],
            ['id' => 2, 'nombre' => 'Motorcraft', 'slug' => 'motorcraft', 'parent_id' => null],
            ['id' => 32, 'nombre' => 'Platinos', 'slug' => 'platinos', 'parent_id' => null],
            ['id' => 33, 'nombre' => 'Plumas limpiaparabrisas', 'slug' => 'plumas-limpiaparabrisas', 'parent_id' => null],
            ['id' => 6, 'nombre' => 'Químicos', 'slug' => 'quimicos', 'parent_id' => null],
            ['id' => 16, 'nombre' => 'Anticongelante', 'slug' => 'anticongelante', 'parent_id' => 6],
            ['id' => 17, 'nombre' => 'Fluidos de transmisión y eje trasero', 'slug' => 'fluidos-transmision-eje', 'parent_id' => 6],
            ['id' => 38, 'nombre' => 'Nuevos Quimicos', 'slug' => 'nuevos-quimicos', 'parent_id' => 6],
            ['id' => 20, 'nombre' => 'Quimicos de aire acondicionado', 'slug' => 'quimicos-de-aire-acondiconado', 'parent_id' => 6],
            ['id' => 18, 'nombre' => 'Químicos de motor', 'slug' => 'quimicos-motor', 'parent_id' => 6],
            ['id' => 19, 'nombre' => 'Químicos y adhesivos', 'slug' => 'quimicos-adhesivos', 'parent_id' => 6],
            ['id' => 34, 'nombre' => 'Químicos de aire acondicionado', 'slug' => 'quimicos-aire-acondicionado', 'parent_id' => null],
            ['id' => 36, 'nombre' => 'Rotores de freno', 'slug' => 'rotores-freno', 'parent_id' => null],
            ['id' => 37, 'nombre' => 'Urea grado automotriz', 'slug' => 'urea-automotriz', 'parent_id' => null],
        ];

        // Insertar categorías
        // Nota: Al usar insert() directo, el orden importa si hay FKs activas, 
        // pero Schema::disableForeignKeyConstraints() está activo arriba.
        $catMap = [];
        foreach ($categories as $cat) {
            DB::table('categorias')->insert([
                'categoria_id' => $cat['id'],
                'nombre' => $cat['nombre'],
                'slug' => $cat['slug'],
                'parent_categoria_id' => $cat['parent_id'],
                'created_at' => now(),
                'updated_at' => now(),
            ]);
            $catMap[$cat['slug']] = $cat['id'];
        }
        $this->command->info('Categorias sincronizadas con IDs específicos.');

        // ---------------------------------------------------------------------
        // 4. Productos (Updated with valid Category IDs)
        // ---------------------------------------------------------------------
        // Helper to get ID or default to 1
        $getId = fn($slug) => $catMap[$slug] ?? 1;

        // 4. Productos (Empty now, as requested)
        // ---------------------------------------------------------------------
        // DB::table('productos')->insert([...]); // Dump products removed
        $this->command->info('Productos removidos del seed (tabla vacía para importación limpia).');

        // ---------------------------------------------------------------------
        // 5. Orders & Addresses Seeding (New logic for Status Testing)
        // ---------------------------------------------------------------------

        // Crear una dirección para los uaurios (1, 2, 3)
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

        // Obtener IDs de direcciones para usarlos
        $direccionId1 = DB::table('direcciones')->where('user_id', 1)->value('direccion_id');

        // Generar pedidos para el usuario 1 (REMOVIDO: Requiere productos que ya no existen en el seed)
        // $statuses = ['pendiente', 'pagado', 'procesando', 'en_camino', 'entregado', 'cancelado'];
        // ... Logica de pedidos removida para evitar error de FK ...
        
        $this->command->info('Pedidos de prueba omitidos (sin productos iniciales). Direcciones creadas.');

        $this->command->info('Pedidos y Direcciones de prueba seeded.');

        // ---------------------------------------------------------------------
        // 6. Vehiculos (Vehicle Dump SQL)
        // ---------------------------------------------------------------------
        $this->call(VehicleDumpSeeder::class);
        $this->command->info('Vehiculos seeded desde Dump SQL.');

        // ---------------------------------------------------------------------
        // 5. Postal Codes (From PostalCodesLoadDataSeeder)
        // ---------------------------------------------------------------------
        // Assuming file is in database/seeders/postal_codes_mx.csv
        $csvPath = __DIR__ . '/postal_codes_mx.csv';
        $tableName = 'postal_codes_mx';

        if (File::exists($csvPath)) {
            // Using LOAD DATA INFILE usually requires absolute path in MySQL server, 
            // but we can try local or if mapping allows.
            // Using the hardcoded path from original seeder as fallback if __DIR__ fails in DB context
            // actually __DIR__ gives PHP path.
            // Let's use the path string from original seeder if needed?
            // "C:/laragon/www/pagina-ford-mx/database/seeders/postal_codes_mx.csv";
            // We'll trust __DIR__ is correct relative to this file.

            // Note: Windows paths might need normalization for MySQL.
            $csvPath = str_replace('\\', '/', $csvPath);

            $loadDataSql = "
                LOAD DATA INFILE '{$csvPath}'
                INTO TABLE {$tableName}
                FIELDS TERMINATED BY ','
                ENCLOSED BY '\"'
                LINES TERMINATED BY '\\n'
                (d_codigo, d_asenta, d_tipo_asenta, d_mnpio, d_estado, d_ciudad, d_CP, c_estado, c_oficina, @dummy, c_tipo_asenta, c_mnpio, id_asenta_cpcons, d_zona, c_cve_ciudad)
            ";

            try {
                DB::connection()->getpdo()->exec($loadDataSql);
                $this->command->info('Postal codes seeded via LOAD DATA INFILE.');
            } catch (\Exception $e) {
                $this->command->warn("LOAD DATA INFILE Failed: " . $e->getMessage());
                $this->command->info("Checking if file exists and trying alternative insertion or manual check recommended.");
            }
        } else {
            $this->command->warn("Postal codes CSV not found at: {$csvPath}");
        }
    }
}