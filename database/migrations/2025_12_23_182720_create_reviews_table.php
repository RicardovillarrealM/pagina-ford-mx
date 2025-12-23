<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        if (!Schema::hasTable('reviews')) {
            Schema::create('reviews', function (Blueprint $table) {
                $table->id();
                $table->foreignId('user_id')->constrained('users')->onDelete('cascade');
                // Assuming 'products' table uses 'producto_id' as primary key
                $table->foreignId('producto_id')->references('producto_id')->on('products')->onDelete('cascade');
                // Assuming 'pedidos' table uses 'pedido_id' as primary key
                $table->foreignId('pedido_id')->references('pedido_id')->on('pedidos')->onDelete('cascade');
                
                $table->tinyInteger('rating')->unsigned(); // 1-5
                $table->text('comment')->nullable();
                
                $table->timestamps();

                // Unique constraint to prevent duplicate reviews for the same product in the same order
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
