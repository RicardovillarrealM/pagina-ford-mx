<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class AdminUserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Asegurar que el único administrador sea admin@zapata.com
        \App\Models\User::updateOrCreate(
            ['email' => 'admin@zapata.com'],
            [
                'name' => 'Administrador Zapata',
                'password' => \Illuminate\Support\Facades\Hash::make('AdminZapata123!'),
                'rol' => 'admin',
                'email_verified_at' => now(),
            ]
        );

        // Eliminar otros administradores
        \App\Models\User::where('rol', 'admin')
            ->where('email', '!=', 'admin@zapata.com')
            ->delete();
    }
}
