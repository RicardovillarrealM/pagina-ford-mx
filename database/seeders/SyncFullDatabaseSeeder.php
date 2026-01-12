<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class SyncFullDatabaseSeeder extends Seeder
{
    /**
     * Run the database seeds.
     *
     * Generated from resources/js/Components/IconoHamburger.tsx
     * source of truth for navigation structure.
     */
    public function run()
    {
        $this->command->info('Iniciando sincronización de categorías basada en Menú Web...');

        // 1. Limpiar tabla (Safe disable FK)
        DB::statement('SET FOREIGN_KEY_CHECKS=0;');
        DB::table('categorias')->truncate();
        DB::statement('SET FOREIGN_KEY_CHECKS=1;');

        // 2. Definir Estructura Maestra (Exact copy of IconoHamburger.tsx)
        $categories = [
            [
                'nombre' => 'Refacciones',
                'slug' => 'refacciones',
                'children' => [
                    ['nombre' => 'Ford', 'slug' => 'ford'],
                    [
                        'nombre' => 'Motorcraft',
                        'slug' => 'motorcraft',
                        'children' => [
                            [
                                'nombre' => 'Aceites',
                                'slug' => 'aceites',
                                'children' => [
                                    ['nombre' => 'Aceite para motor a Diesel', 'slug' => 'aceite-diesel'],
                                    ['nombre' => 'Aceite para motor a gasolina', 'slug' => 'aceite-gasolina'],
                                ],
                            ],
                            [
                                'nombre' => 'Baterías',
                                'slug' => 'baterias',
                                'children' => [
                                    ['nombre' => 'Acumuladores AMG', 'slug' => 'acumuladores-amg'],
                                    ['nombre' => 'Acumuladores AMG-Auxiliar', 'slug' => 'acumuladores-amg-auxiliar'],
                                    ['nombre' => 'Acumuladores SLI', 'slug' => 'acumuladores-sli'],
                                ],
                            ],
                            ['nombre' => 'Amortiguadores', 'slug' => 'amortiguadores'],
                            ['nombre' => 'Anticongelante', 'slug' => 'anticongelante'],
                            ['nombre' => 'Automotriz', 'slug' => 'automotriz'],
                            ['nombre' => 'Balatas', 'slug' => 'balatas'],
                            ['nombre' => 'Bandas', 'slug' => 'bandas'],
                            ['nombre' => 'Bobinas de ignición', 'slug' => 'bobinas-ignicion'],
                            ['nombre' => 'Bujías', 'slug' => 'bujias'],
                            ['nombre' => 'Cables para bujías', 'slug' => 'cables-bujias'],
                            ['nombre' => 'Condensadores', 'slug' => 'condensadores'],
                            [
                                'nombre' => 'Filtros',
                                'slug' => 'filtros',
                                'children' => [
                                    ['nombre' => 'Filtros de aceite', 'slug' => 'filtros-aceite'],
                                    ['nombre' => 'Filtros de aire', 'slug' => 'filtros-aire'],
                                    ['nombre' => 'Filtros de cabina', 'slug' => 'filtros-cabina'],
                                    ['nombre' => 'Filtros de combustible', 'slug' => 'filtros-combustible'],
                                ],
                            ],
                            ['nombre' => 'Fluidos de transmisión y eje trasero', 'slug' => 'fluidos-transmision-eje'],
                            ['nombre' => 'Grasas', 'slug' => 'grasas'],
                            ['nombre' => 'Kit de clutch', 'slug' => 'kit-clutch'],
                            ['nombre' => 'Liquido para frenos', 'slug' => 'liquido-frenos'],
                            ['nombre' => 'Mangueras', 'slug' => 'mangueras'],
                            ['nombre' => 'Platinos', 'slug' => 'platinos'],
                            ['nombre' => 'Plumas limpiaparabrisas', 'slug' => 'plumas-limpiaparabrisas'],
                            [
                                'nombre' => 'Químicos',
                                'slug' => 'quimicos',
                                'children' => [
                                    ['nombre' => 'Químicos de aire acondicionado', 'slug' => 'quimicos-aire-acondicionado'],
                                    ['nombre' => 'Químicos de motor', 'slug' => 'quimicos-motor'],
                                    ['nombre' => 'Químicos y adhesivos', 'slug' => 'quimicos-adhesivos'],
                                ],
                            ],
                            ['nombre' => 'Rotores de freno', 'slug' => 'rotores-freno'],
                            ['nombre' => 'Urea grado automotriz', 'slug' => 'urea-automotriz'],
                        ]
                    ]
                ]
            ]
        ];

        // 3. Función recursiva para insertar
        $this->insertCategories($categories);

        $this->command->info('¡Categorías sincronizadas exitosamente!');
    }

    private function insertCategories(array $nodes, $parentId = null)
    {
        foreach ($nodes as $node) {
            $id = DB::table('categorias')->insertGetId([
                'nombre' => $node['nombre'],
                'slug' => $node['slug'],
                'parent_categoria_id' => $parentId, // Descomentar si tu tabla tiene recursividad real
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            if (isset($node['children']) && !empty($node['children'])) {
                $this->insertCategories($node['children'], $id);
            }
        }
    }
}
