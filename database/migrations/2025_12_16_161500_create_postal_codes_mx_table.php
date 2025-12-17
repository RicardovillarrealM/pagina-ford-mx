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
        if (!Schema::hasTable('postal_codes_mx')) {
            Schema::create('postal_codes_mx', function (Blueprint $table) {
                $table->id();
                $table->string('d_codigo')->index(); // Zip Code
                $table->string('d_asenta'); // Colonia
                $table->string('d_tipo_asenta'); // Type of settlement
                $table->string('d_mnpio'); // Municipality
                $table->string('d_estado'); // State
                $table->string('d_ciudad')->nullable(); // City
                $table->string('d_CP')->nullable(); // Postal Code admin
                $table->string('c_estado')->nullable();
                $table->string('c_oficina')->nullable();
                $table->string('c_CP')->nullable(); 
                $table->string('c_tipo_asenta')->nullable();
                $table->string('c_mnpio')->nullable();
                $table->string('id_asenta_cpcons')->nullable();
                $table->string('d_zona')->nullable();
                $table->string('c_cve_ciudad')->nullable();
                // No timestamps needed as per model
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('postal_codes_mx');
    }
};
