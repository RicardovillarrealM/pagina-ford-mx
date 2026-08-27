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
        \App\Models\User::create([
            'name' => 'Admin Zapata',
            'email' => 'admin@zapata.com.mx',
            'password' => \Illuminate\Support\Facades\Hash::make('password123'),
            'rol' => 'admin',
            'email_verified_at' => now(),
        ]);
    }
}
