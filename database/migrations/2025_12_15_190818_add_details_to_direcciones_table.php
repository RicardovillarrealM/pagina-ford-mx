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
        Schema::table('direcciones', function (Blueprint $table) {
            $table->string('numero_interior', 50)->nullable()->after('calle');
            $table->string('colonia', 100)->nullable()->after('numero_interior');
            $table->string('municipio', 100)->nullable()->after('colonia');
            $table->text('referencias')->nullable()->after('codigo_postal');
            $table->enum('tipo_domicilio', ['residencial', 'laboral'])->default('residencial')->after('referencias');
            $table->string('nombre_contacto', 255)->nullable()->after('tipo_domicilio');
            $table->string('telefono_contacto', 20)->nullable()->after('nombre_contacto');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('direcciones', function (Blueprint $table) {
            $table->dropColumn([
                'numero_interior',
                'colonia',
                'municipio',
                'referencias',
                'tipo_domicilio',
                'nombre_contacto',
                'telefono_contacto'
            ]);
        });
    }
};
