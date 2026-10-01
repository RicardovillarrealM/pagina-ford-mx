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
        Schema::create('site_banners', function (Blueprint $table) {
            $table->id();
            $table->string('section', 50)->index(); // 'hero', 'liquidation', 'promo_card'
            $table->string('title')->nullable();
            $table->text('subtitle')->nullable();
            $table->string('badge')->nullable(); // Etiqueta opcional (ej: "¡LIQUIDACIÓN DE INVENTARIO!", "OFERTA LIMITADA")
            $table->string('button_text')->nullable();
            $table->string('button_link')->nullable();
            $table->string('image_path')->nullable(); // Ruta en storage público
            $table->string('bg_color')->nullable(); // Gradiente o clase de color
            $table->json('extra_data')->nullable(); // Para datos adicionales como porcentaje de descuento, etc.
            $table->integer('order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('site_banners');
    }
};
