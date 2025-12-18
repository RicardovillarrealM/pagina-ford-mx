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
                'google_id' => null, 'avatar' => null, 'phone' => null, 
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
                'google_id' => null, 'avatar' => null, 'phone' => null,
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
                'google_id' => null, 'avatar' => null, 'phone' => null,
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
                'google_id' => null, 'avatar' => null, 'phone' => null,
            ],
        ]);
        
        // Factories from ClientSeeder (Optional - commented out to avoid clutter, uncomment if needed)
        // User::factory(50)->create(); 

        $this->command->info('Users seeded.');

        // ---------------------------------------------------------------------
        // 3. Categorias
        // ---------------------------------------------------------------------
        // A. From DatosInicialesSeeder (Base Categories 1-6)
        DB::table('categorias')->insert([
            ['categoria_id' => 1, 'nombre' => 'Filtros de Aceite', 'parent_categoria_id' => null, 'created_at' => '2025-12-01 23:35:32', 'updated_at' => '2025-12-01 23:35:32'],
            ['categoria_id' => 2, 'nombre' => 'Filtros de Aire', 'parent_categoria_id' => null, 'created_at' => '2025-12-01 23:35:32', 'updated_at' => '2025-12-01 23:35:32'],
            ['categoria_id' => 3, 'nombre' => 'Filtros de Gasolina', 'parent_categoria_id' => null, 'created_at' => '2025-12-01 23:35:32', 'updated_at' => '2025-12-01 23:35:32'],
            ['categoria_id' => 4, 'nombre' => 'Filtros de Cabina (Aire Acondicionado)', 'parent_categoria_id' => null, 'created_at' => '2025-12-01 23:35:32', 'updated_at' => '2025-12-01 23:35:32'],
            ['categoria_id' => 5, 'nombre' => 'Bujías y Cables', 'parent_categoria_id' => null, 'created_at' => '2025-12-01 23:35:32', 'updated_at' => '2025-12-01 23:35:32'],
            ['categoria_id' => 6, 'nombre' => 'Aceites y Químicos (Anticongelante, Líquido de frenos)', 'parent_categoria_id' => null, 'created_at' => '2025-12-01 23:35:32', 'updated_at' => '2025-12-01 23:35:32'],
        ]);

        // B. From MenuCategorySeeder (Additional Categories)
        $categories = [
            ['nombre' => 'Ford', 'slug' => 'ford'],
            ['nombre' => 'Aceite para motor a Diesel', 'slug' => 'aceite-diesel'],
            ['nombre' => 'Aceite para motor a gasolina', 'slug' => 'aceite-gasolina'],
            ['nombre' => 'Acumuladores AMG', 'slug' => 'acumuladores-amg'],
            ['nombre' => 'Acumuladores AMG-Auxiliar', 'slug' => 'acumuladores-amg-auxiliar'],
            ['nombre' => 'Amortiguadores', 'slug' => 'amortiguadores'],
            ['nombre' => 'Anticongelante', 'slug' => 'anticongelante'],
            ['nombre' => 'Automotriz', 'slug' => 'automotriz'],
            ['nombre' => 'Balatas', 'slug' => 'balatas'],
            ['nombre' => 'Bandas', 'slug' => 'bandas'],
            ['nombre' => 'Bobinas de ignición', 'slug' => 'bobinas-ignicion'],
            ['nombre' => 'Bujías', 'slug' => 'bujias'],
            ['nombre' => 'Cables para bujías', 'slug' => 'cables-bujias'],
            ['nombre' => 'Condensadores', 'slug' => 'condensadores'],
            ['nombre' => 'Filtros de aceite', 'slug' => 'filtros-aceite'],
            ['nombre' => 'Filtros de aire', 'slug' => 'filtros-aire'],
            ['nombre' => 'Filtros de cabina', 'slug' => 'filtros-cabina'],
            ['nombre' => 'Filtros de combustible', 'slug' => 'filtros-combustible'],
            ['nombre' => 'Fluidos de transmisión y eje trasero', 'slug' => 'fluidos-transmision-eje'],
            ['nombre' => 'Grasas', 'slug' => 'grasas'],
            ['nombre' => 'Kit de clutch', 'slug' => 'kit-clutch'],
            ['nombre' => 'Liquido para frenos', 'slug' => 'liquido-frenos'],
            ['nombre' => 'Mangueras', 'slug' => 'mangueras'],
            ['nombre' => 'Platinos', 'slug' => 'platinos'],
            ['nombre' => 'Plumas limpiaparabrisas', 'slug' => 'plumas-limpiaparabrisas'],
            ['nombre' => 'Químicos de aire acondicionado', 'slug' => 'quimicos-aire-acondicionado'],
            ['nombre' => 'Químicos de motor', 'slug' => 'quimicos-motor'],
            ['nombre' => 'Químicos y adhesivos', 'slug' => 'quimicos-adhesivos'],
            ['nombre' => 'Rotores de freno', 'slug' => 'rotores-freno'],
            ['nombre' => 'Urea grado automotriz', 'slug' => 'urea-automotriz'],
        ];

        foreach ($categories as $cat) {
            // Using DB insert to avoid model create mass assignment issues if model isn't updated
            DB::table('categorias')->insert([
                'nombre' => $cat['nombre'],
                'slug' => $cat['slug'],
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }
        $this->command->info('Categorias seeded.');


        // ---------------------------------------------------------------------
        // 4. Productos (From DatosInicialesSeeder)
        // ---------------------------------------------------------------------
        DB::table('productos')->insert([
            [
                'producto_id' => 19,
                'categoria_id' => 3,
                'sku' => '85544752',
                'nombre' => 'rihe0tjijgpjdf',
                'descripcion' => 'kdmsñdmnf',
                'precio' => 232.00,
                'stock' => 23,
                'marca_producto' => null,
                'imagen_url' => 'productos/luesgfpv11YWzD98JCtPKlgkMufhyKulqYX4IRMx.jpg',
                'imagenes' => '["productos/luesgfpv11YWzD98JCtPKlgkMufhyKulqYX4IRMx.jpg", "productos/WkN4pJxAAbf69Xz8dGf7fgOcrw0pvG2PIKgaF1jb.jpg"]',
                'atributos' => null,
                'compatibilidad' => '[{"ano": "2006", "marca": "erwer", "modelo": "123wqe"}]',
                'created_at' => '2025-12-02 22:49:05',
                'updated_at' => '2025-12-02 22:49:05',
                'status' => 'active',
            ],
            [
                'producto_id' => 24,
                'categoria_id' => 2,
                'sku' => '25202120',
                'nombre' => 'Little bites',
                'descripcion' => 'erewerer',
                'precio' => 233.00,
                'stock' => 44,
                'marca_producto' => null,
                'imagen_url' => 'productos/3tkOrkKRYVEgZDIOJVdJFstadphyZTYRdBkG6oHX.jpg',
                'imagenes' => '["productos/3tkOrkKRYVEgZDIOJVdJFstadphyZTYRdBkG6oHX.jpg", "productos/fHTKofuXy5LyLEaOAlQiHmDJYboTIz8xqMCy1MPm.jpg"]',
                'atributos' => '[{"valor": "qweqwe", "nombre": "wqewe"}, {"valor": "wqewqew", "nombre": "wqewqe"}]',
                'compatibilidad' => '[{"ano": "123213", "marca": "wqew", "modelo": "qweqwe"}]',
                'created_at' => '2025-12-03 00:02:37',
                'updated_at' => '2025-12-03 00:02:37',
                'status' => 'active',
            ],
            [
                'producto_id' => 26,
                'categoria_id' => 5,
                'sku' => '213123123',
                'nombre' => 'qwewqewqeqqqqwwww',
                'descripcion' => 'qwewqe',
                'precio' => 221.00,
                'stock' => 121,
                'marca_producto' => null,
                'imagen_url' => 'productos/ZhoISJQMtZFCBfaGeYKM6sByiUkyWfq93IwLHZtL.jpg',
                'imagenes' => '["productos/ZhoISJQMtZFCBfaGeYKM6sByiUkyWfq93IwLHZtL.jpg", "productos/BLOY2p38nuoHYmsMMoZfWyuySDlaD15j5IfSb5qn.jpg"]',
                'atributos' => null,
                'compatibilidad' => null,
                'created_at' => '2025-12-03 01:11:20',
                'updated_at' => '2025-12-03 01:11:20',
                'status' => 'active',
            ],
            [
                'producto_id' => 31,
                'categoria_id' => 1,
                'sku' => '6576765',
                'nombre' => 'rtyrtyrt',
                'descripcion' => '667ytu',
                'precio' => 65.00,
                'stock' => 6,
                'marca_producto' => null,
                'imagen_url' => 'productos/NHswiyza44wTjmEwz3d7FmhcdDvR2nAZrIrQ0R6z.jpg',
                'imagenes' => '["productos/NHswiyza44wTjmEwz3d7FmhcdDvR2nAZrIrQ0R6z.jpg"]',
                'atributos' => '[{"valor": "trytrytr", "nombre": "yrtyt"}]',
                'compatibilidad' => '[{"ano": "4345", "marca": "utyuyu", "modelo": "ytu"}]',
                'created_at' => '2025-12-03 02:48:16',
                'updated_at' => '2025-12-03 02:48:16',
                'status' => 'active',
            ],
            [
                'producto_id' => 38,
                'categoria_id' => 1,
                'sku' => '00002',
                'nombre' => 'qweqwe',
                'descripcion' => '21321qrrert',
                'precio' => 1200.00,
                'stock' => 231,
                'marca_producto' => null,
                'imagen_url' => 'productos/6JWe4DJb1ryIIBBV9yI4oySJVEcHOTKzv7AUX2tR.jpg',
                'imagenes' => '["productos/6JWe4DJb1ryIIBBV9yI4oySJVEcHOTKzv7AUX2tR.jpg"]',
                'atributos' => '[{"valor": "werewr", "nombre": "ewrew"}]',
                'compatibilidad' => '[{"ano": "323213", "marca": "terter", "modelo": "rterrte"}]',
                'created_at' => '2025-12-03 03:29:35',
                'updated_at' => '2025-12-09 04:52:53',
                'status' => 'active',
            ],
        ]);
        $this->command->info('Productos seeded.');
        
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

        // Generar pedidos para el usuario 1 (para probar la lista de pedidos en admin)
        $statuses = ['pendiente', 'pagado', 'procesando', 'en_camino', 'entregado', 'cancelado'];
        
        // Productos para usar en los orders
        $prodIds = [19, 24, 26, 31, 38];

        foreach ($statuses as $index => $status) {
            $pedidoId = DB::table('pedidos')->insertGetId([
                'user_id' => 1,
                'direccion_id' => $direccionId1,
                'total' => rand(500, 5000) + rand(0, 99) / 100,
                'estado' => $status,
                'stripe_payment_intent_id' => 'pi_test_' . $status . '_' . $index,
                'stripe_charge_id' => $status == 'pagado' ? 'ch_test_' . $index : null,
                'created_at' => now()->subDays($index * 2), // Fechas escalonadas
                'updated_at' => now()->subDays($index * 2),
            ]);

            // Agregar detalles al pedido
            DB::table('detalles_pedido')->insert([
                'pedido_id' => $pedidoId,
                'producto_id' => $prodIds[array_rand($prodIds)],
                'cantidad' => rand(1, 3),
                'precio_unitario' => rand(100, 1000),
                'created_at' => now()->subDays($index * 2),
                'updated_at' => now()->subDays($index * 2),
            ]);
        }

        $this->command->info('Pedidos y Direcciones de prueba seeded.');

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