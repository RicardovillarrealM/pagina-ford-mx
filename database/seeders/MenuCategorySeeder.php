<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use App\Models\Category;
use Illuminate\Support\Facades\Schema;

class MenuCategorySeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Desactivar restricciones de clave foránea para permitir truncate
        Schema::disableForeignKeyConstraints();
        Category::truncate();
        Schema::enableForeignKeyConstraints();

        // Lista de "Hojas" (Leaf Categories) del menú.
        // Se excluyen categorías padre/contenedoras como:
        // Refacciones, Motorcraft, Aceite de motor, Baterías, Filtros, Químicos
        $categories = [
            // Ford (parece ser una hoja directa bajo Refacciones)
            ['nombre' => 'Ford', 'slug' => 'ford'],

            // Subcategorías de Aceite de motor
            ['nombre' => 'Aceite para motor a Diesel', 'slug' => 'aceite-diesel'],
            ['nombre' => 'Aceite para motor a gasolina', 'slug' => 'aceite-gasolina'],

            // Subcategorías de Baterías
            ['nombre' => 'Acumuladores AMG', 'slug' => 'acumuladores-amg'],
            ['nombre' => 'Acumuladores AMG-Auxiliar', 'slug' => 'acumuladores-amg-auxiliar'],

            // Hojas directas bajo Motorcraft
            ['nombre' => 'Amortiguadores', 'slug' => 'amortiguadores'],
            ['nombre' => 'Anticongelante', 'slug' => 'anticongelante'],
            ['nombre' => 'Automotriz', 'slug' => 'automotriz'],
            ['nombre' => 'Balatas', 'slug' => 'balatas'],
            ['nombre' => 'Bandas', 'slug' => 'bandas'],
            ['nombre' => 'Bobinas de ignición', 'slug' => 'bobinas-ignicion'],
            ['nombre' => 'Bujías', 'slug' => 'bujias'],
            ['nombre' => 'Cables para bujías', 'slug' => 'cables-bujias'],
            ['nombre' => 'Condensadores', 'slug' => 'condensadores'],

            // Subcategorías de Filtros
            ['nombre' => 'Filtros de aceite', 'slug' => 'filtros-aceite'],
            ['nombre' => 'Filtros de aire', 'slug' => 'filtros-aire'],
            ['nombre' => 'Filtros de cabina', 'slug' => 'filtros-cabina'],
            ['nombre' => 'Filtros de combustible', 'slug' => 'filtros-combustible'],

            // Más hojas directas
            ['nombre' => 'Fluidos de transmisión y eje trasero', 'slug' => 'fluidos-transmision-eje'],
            ['nombre' => 'Grasas', 'slug' => 'grasas'],
            ['nombre' => 'Kit de clutch', 'slug' => 'kit-clutch'],
            ['nombre' => 'Liquido para frenos', 'slug' => 'liquido-frenos'],
            ['nombre' => 'Mangueras', 'slug' => 'mangueras'],
            ['nombre' => 'Platinos', 'slug' => 'platinos'],
            ['nombre' => 'Plumas limpiaparabrisas', 'slug' => 'plumas-limpiaparabrisas'],

            // Subcategorías de Químicos
            ['nombre' => 'Químicos de aire acondicionado', 'slug' => 'quimicos-aire-acondicionado'],
            ['nombre' => 'Químicos de motor', 'slug' => 'quimicos-motor'],
            ['nombre' => 'Químicos y adhesivos', 'slug' => 'quimicos-adhesivos'],

            // Resto de hojas
            ['nombre' => 'Rotores de freno', 'slug' => 'rotores-freno'],
            ['nombre' => 'Urea grado automotriz', 'slug' => 'urea-automotriz'],
        ];

        foreach ($categories as $cat) {
            Category::create([
                'nombre' => $cat['nombre'],
                'slug' => $cat['slug']
            ]);
        }
    }
}
