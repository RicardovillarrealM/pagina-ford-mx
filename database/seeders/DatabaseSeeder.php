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
        // 3. Categorias (Synchronized with IconoHamburger.tsx)
        // ---------------------------------------------------------------------
        // Definir estructura plana pero completa para asegurar compatibilidad de slugs
        $categories = [
            // Parents / General
            ['nombre' => 'Refacciones', 'slug' => 'refacciones'],
            ['nombre' => 'Ford', 'slug' => 'ford'],
            ['nombre' => 'Motorcraft', 'slug' => 'motorcraft'],

            // Sub-Parents
            ['nombre' => 'Aceites', 'slug' => 'aceite-de-motor'],
            ['nombre' => 'Baterías', 'slug' => 'baterias'],
            ['nombre' => 'Filtros', 'slug' => 'filtros'],
            ['nombre' => 'Químicos', 'slug' => 'quimicos'],

            // Children / Specific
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

        // Insertar categorías y guardar referencia de IDs por slug para asignar productos
        $catMap = [];
        foreach ($categories as $cat) {
            $id = DB::table('categorias')->insertGetId([
                'nombre' => $cat['nombre'],
                'slug' => $cat['slug'],
                'created_at' => now(),
                'updated_at' => now(),
            ]);
            $catMap[$cat['slug']] = $id;
        }
        $this->command->info('Categorias sincronizadas con menú seeded.');

        // ---------------------------------------------------------------------
        // 4. Productos (Updated with valid Category IDs)
        // ---------------------------------------------------------------------
        // Helper to get ID or default to 1
        $getId = fn($slug) => $catMap[$slug] ?? 1;

        DB::table('productos')->insert([
            [
                'producto_id' => 19,
                'categoria_id' => $getId('filtros-gasolina') ?: $getId('filtros'), // Fallback if specific missing
                'sku' => '85544752',
                'nombre' => 'Filtro de Gasolina Premium',
                'descripcion' => 'Filtro de alta eficiencia para combustible.',
                'precio' => 232.00,
                'stock' => 23,
                'marca_producto' => 'Motorcraft',
                'imagen_url' => 'productos/example_filter.jpg',
                'imagenes' => '["productos/example_filter.jpg"]',
                'atributos' => null,
                'compatibilidad' => '[{"ano": "2023", "marca": "Ford", "modelo": "Ranger"}]',
                'created_at' => now(),
                'updated_at' => now(),
                'status' => 'active',
            ],
            [
                'producto_id' => 24,
                'categoria_id' => $getId('filtros-aire'),
                'sku' => '25202120',
                'nombre' => 'Filtro de Aire Alto Flujo',
                'descripcion' => 'Mejora el rendimiento del motor.',
                'precio' => 233.00,
                'stock' => 44,
                'marca_producto' => 'Motorcraft',
                'imagen_url' => 'productos/example_air_filter.jpg',
                'imagenes' => '["productos/example_air_filter.jpg"]',
                'atributos' => '[{"valor": "Alto Flujo", "nombre": "Tipo"}]',
                'compatibilidad' => '[{"ano": "2022", "marca": "Ford", "modelo": "Mustang"}]',
                'created_at' => now(),
                'updated_at' => now(),
                'status' => 'active',
            ],
            [
                'producto_id' => 26,
                'categoria_id' => $getId('bujias'),
                'sku' => 'SPK-123',
                'nombre' => 'Bujía Iridio',
                'descripcion' => 'Mayor durabilidad y mejor chispa.',
                'precio' => 120.00,
                'stock' => 121,
                'marca_producto' => 'Motorcraft',
                'imagen_url' => 'productos/example_spark.jpg',
                'imagenes' => '["productos/example_spark.jpg"]',
                'atributos' => null,
                'compatibilidad' => null, // Universal
                'created_at' => now(),
                'updated_at' => now(),
                'status' => 'active',
            ],
            [
                'producto_id' => 31,
                'categoria_id' => $getId('aceite-gasolina'),
                'sku' => 'OIL-5W30',
                'nombre' => 'Aceite Sintético 5W-30',
                'descripcion' => 'Protección avanzada para tu motor.',
                'precio' => 650.00,
                'stock' => 50,
                'marca_producto' => 'Motorcraft',
                'imagen_url' => 'productos/example_oil.jpg',
                'imagenes' => '["productos/example_oil.jpg"]',
                'atributos' => '[{"valor": "5W-30", "nombre": "Viscosidad"}]',
                'compatibilidad' => null,
                'created_at' => now(),
                'updated_at' => now(),
                'status' => 'active',
            ],
            [
                'producto_id' => 38,
                'categoria_id' => $getId('amortiguadores'),
                'sku' => 'SUS-002',
                'nombre' => 'Amortiguador Delantero',
                'descripcion' => 'Suspensión suave y controlada.',
                'precio' => 1200.00,
                'stock' => 10,
                'marca_producto' => 'Motorcraft',
                'imagen_url' => 'productos/example_shock.jpg',
                'imagenes' => '["productos/example_shock.jpg"]',
                'atributos' => null,
                'compatibilidad' => '[{"ano": "2020", "marca": "Ford", "modelo": "F-150"}]',
                'created_at' => now(),
                'updated_at' => now(),
                'status' => 'active',
            ],
        ]);
        $this->command->info('Productos seeded y sincronizados.');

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