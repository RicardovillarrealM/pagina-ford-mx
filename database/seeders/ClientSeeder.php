<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User; // Asegúrate de importar el modelo

class ClientSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Crear un usuario administrador (para que puedas iniciar sesión)
        User::factory()->create([
            'name' => 'SuperAdmin',
            'email' => 'admin@zapata.com',
            'rol' => 'admin',
            'password' => 'admin1234', // Usa una contraseña segura en producción
        ]);

        // 2. Crear un cliente de ejemplo específico (como los de tu tabla de captura)
        User::factory()->create([
            'name' => 'Juan Pérez',
            'email' => 'juan.perez@email.com',
            'rol' => 'cliente',
            'password' => '1234567890',
        ]);

        // 3. Generar una gran cantidad de clientes de prueba (500 en este ejemplo)
        User::factory(50)->create(); 
    }
}
