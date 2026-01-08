<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class CreateSaldosCategorySeeder extends Seeder
{
    public function run()
    {
        $name = 'Saldos u ofertas';
        $slug = Str::slug($name);

        $exists = DB::table('categorias')->where('slug', $slug)->exists();

        if (!$exists) {
            DB::table('categorias')->insert([
                'nombre' => $name,
                'slug' => $slug,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
            $this->command->info("Categoría '$name' creada.");
        } else {
            $this->command->info("Categoría '$name' ya existe.");
        }
    }
}
