<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // 1. Re-mapear productos que apunten a las subcategorías que serán eliminadas
        DB::table('productos')->whereIn('categoria_id', [33, 34, 35])->update([
            'categoria_id' => 32, // ID de la categoría principal 'Químicos'
            'updated_at' => now(),
        ]);

        // 2. Eliminar las subcategorías de la tabla categorias
        DB::table('categorias')->whereIn('categoria_id', [33, 34, 35])->delete();
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Re-crear las subcategorías con sus IDs originales si se hace rollback
        DB::table('categorias')->insert([
            [
                'categoria_id' => 33,
                'nombre' => 'Químicos de aire acondicionado',
                'slug' => 'quimicos-aire-acondicionado',
                'parent_id' => null,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'categoria_id' => 34,
                'nombre' => 'Químicos de motor',
                'slug' => 'quimicos-motor',
                'parent_id' => null,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'categoria_id' => 35,
                'nombre' => 'Químicos y adhesivos',
                'slug' => 'quimicos-adhesivos',
                'parent_id' => null,
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ]);
    }
};
