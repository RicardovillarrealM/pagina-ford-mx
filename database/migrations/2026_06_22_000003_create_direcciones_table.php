<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('direcciones', function (Blueprint $table) {
            $table->id('direccion_id');
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->string('calle');
            $table->string('numero_interior', 50)->nullable();
            $table->string('colonia', 100)->nullable();
            $table->string('municipio', 100);
            $table->string('estado', 100);
            $table->string('ciudad', 100);
            $table->string('codigo_postal', 10);
            $table->text('referencias')->nullable();
            $table->enum('tipo_domicilio', ['residencial', 'laboral']);
            $table->string('nombre_contacto');
            $table->string('telefono_contacto', 20);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('direcciones');
    }
};