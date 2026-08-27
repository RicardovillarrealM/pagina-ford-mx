<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('compatibilidad', function (Blueprint $table) {
            $table->id();
            $table->foreignId('producto_id')->constrained('productos', 'producto_id')->cascadeOnDelete();
            $table->foreignId('vehiculo_id')->constrained('vehiculos', 'vehiculo_id')->cascadeOnDelete();
            $table->text('note')->nullable();
            $table->timestamps();

            $table->unique(['producto_id', 'vehiculo_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('compatibilidad');
    }
};
