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
        Schema::table('pedidos', function (Blueprint $table) {
            // Permitir pedidos sin dirección de envío (para recolección)
            $table->unsignedBigInteger('direccion_id')->nullable()->change();

            // Tipo de entrega: envío o recolección
            $table->enum('delivery_type', ['delivery', 'pickup'])->default('delivery')->after('direccion_id');

            // Token único para verificar la entrega
            $table->string('pickup_token', 20)->nullable()->unique()->after('delivery_type');

            // Datos extra de quien recoge (Nombre, Teléfono) en formato JSON
            $table->json('pickup_data')->nullable()->after('pickup_token');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('pedidos', function (Blueprint $table) {
            // Nota: Revertir direccion_id a no-nullable puede fallar si ya hay datos nulos
            // $table->unsignedBigInteger('direccion_id')->nullable(false)->change(); 

            $table->dropColumn('pickup_data');
            $table->dropColumn('pickup_token');
            $table->dropColumn('delivery_type');
        });
    }
};
