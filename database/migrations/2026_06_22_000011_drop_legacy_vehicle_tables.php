<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::dropIfExists('vehiculos');
        Schema::dropIfExists('modelos');
        Schema::dropIfExists('marcas');
    }

    public function down(): void
    {
        Schema::create('marcas', function ($table) {
            $table->id('marca_id');
            $table->string('nombre');
            $table->timestamps();
        });

        Schema::create('modelos', function ($table) {
            $table->id('modelo_id');
            $table->unsignedBigInteger('marca_id');
            $table->string('nombre');
            $table->timestamps();
        });

        Schema::create('vehiculos', function ($table) {
            $table->id('vehiculo_id');
            $table->unsignedBigInteger('modelo_id');
            $table->integer('anio');
            $table->string('version')->nullable();
            $table->string('motor')->nullable();
            $table->timestamps();
        });
    }
};