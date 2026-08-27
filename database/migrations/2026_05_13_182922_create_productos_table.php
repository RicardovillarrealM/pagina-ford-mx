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
        Schema::create('productos', function (Blueprint $table) {
            $table->id('producto_id');
            $table->foreignId('categoria_id')
                ->nullable()
                ->constrained('categorias', 'categoria_id')
                ->nullOnDelete();

            $table->string('sku', 50)->unique();
            $table->string('nombre');
            $table->text('descripcion')->nullable();
            $table->decimal('precio', 10, 2);
            $table->unsignedInteger('stock')->default(0);
            $table->enum('marca_producto', ['Ford', 'Motorcraft']);
            $table->integer('start_year')->nullable();
            $table->integer('end_year')->nullable();
            $table->string('imagen_url')->nullable();
            $table->json('imagenes')->nullable();
            $table->json('compatibilidad')->nullable();
            $table->json('atributos')->nullable();
            $table->enum('status', ['active', 'paused'])->default('active');
            $table->boolean('is_legacy')->default(false);
            $table->timestamps();
            $table->softDeletes();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('productos');
    }
};
