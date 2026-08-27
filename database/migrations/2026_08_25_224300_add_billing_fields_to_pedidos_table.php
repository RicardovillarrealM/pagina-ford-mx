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
        Schema::table('pedidos', function (Blueprint $table) {
            $table->boolean('requiere_factura')->default(false);
            $table->string('rfc', 13)->nullable();
            $table->string('razon_social')->nullable();
            $table->string('regimen_fiscal')->nullable();
            $table->string('uso_cfdi')->nullable();
            $table->string('codigo_postal_fiscal', 10)->nullable();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('pedidos', function (Blueprint $table) {
            $table->dropColumn([
                'requiere_factura',
                'rfc',
                'razon_social',
                'regimen_fiscal',
                'uso_cfdi',
                'codigo_postal_fiscal',
            ]);
        });
    }
};
