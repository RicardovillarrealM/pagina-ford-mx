<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Si quieres mantener factories, descomenta o añade aquí.
        // User::factory(10)->create();

        // Usuario de prueba (opcional): coméntalo si no lo necesitas.
        // User::factory()->create([
        //     'name' => 'Test User',
        //     'email' => 'test@example.com',
        // ]);

        // Seed personalizado con datos iniciales
        $this->call(DatosInicialesSeeder::class);
    }
}