<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::dropIfExists('pedido_detalles');

        Schema::create('pedido_detalles', function (Blueprint $table) {
            $table->id('detalle_id');
            $table->foreignId('pedido_id')
                ->constrained('pedidos', 'pedido_id')
                ->cascadeOnDelete();
            $table->foreignId('producto_id')
                ->constrained('productos', 'producto_id')
                ->restrictOnDelete();

            $table->unsignedInteger('cantidad');
            $table->decimal('precio_unitario', 10, 2);
            $table->timestamps();

            $table->unique(['pedido_id', 'producto_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('pedido_detalles');
    }
};