<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('postal_codes_mx', function (Blueprint $table) {
            $table->id();
            $table->string('d_codigo', 10);
            $table->string('d_asenta');
            $table->string('d_tipo_asenta')->nullable();
            $table->string('d_mnpio');
            $table->string('d_estado');
            $table->string('d_ciudad')->nullable();
            $table->string('d_CP', 10)->nullable();
            $table->string('c_estado', 10)->nullable();
            $table->string('c_oficina', 20)->nullable();
            $table->string('c_tipo_asenta', 20)->nullable();
            $table->string('c_mnpio', 20)->nullable();
            $table->string('id_asenta_cpcons', 20)->nullable();
            $table->string('d_zona', 50)->nullable();
            $table->string('c_cve_ciudad', 20)->nullable();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('postal_codes_mx');
    }
};