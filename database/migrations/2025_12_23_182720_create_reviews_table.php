<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        if (!Schema::hasTable('reviews')) {
            Schema::create('reviews', function (Blueprint $table) {
                $table->id();
                
                // Relación con usuarios
                $table->foreignId('user_id')->constrained('users')->onDelete('cascade');

                // Relación con productos (usando la llave primaria personalizada 'producto_id')
                $table->foreignId('producto_id')->references('producto_id')->on('productos')->onDelete('cascade');

                // Relación con pedidos (usando la llave primaria personalizada 'pedido_id')
                $table->foreignId('pedido_id')->references('pedido_id')->on('pedidos')->onDelete('cascade');

                $table->tinyInteger('rating')->unsigned(); // 1-5
                $table->text('comment')->nullable();
                $table->timestamps();

                // Restricción única para evitar duplicados de reseñas en el mismo producto del mismo pedido
                $table->unique(['pedido_id', 'producto_id']);
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('reviews');
    }
};