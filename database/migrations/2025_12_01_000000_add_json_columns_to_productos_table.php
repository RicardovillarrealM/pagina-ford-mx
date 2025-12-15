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
        Schema::table('productos', function (Blueprint $table) {
            if (!Schema::hasColumn('productos', 'imagenes')) {
                $table->json('imagenes')->nullable()->after('imagen_url');
            }
            if (!Schema::hasColumn('productos', 'compatibilidad')) {
                $table->json('compatibilidad')->nullable()->after('imagenes');
            }
            if (!Schema::hasColumn('productos', 'atributos')) {
                $table->json('atributos')->nullable()->after('compatibilidad');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('productos', function (Blueprint $table) {
            if (Schema::hasColumn('productos', 'atributos')) {
                $table->dropColumn('atributos');
            }
            if (Schema::hasColumn('productos', 'compatibilidad')) {
                $table->dropColumn('compatibilidad');
            }
            if (Schema::hasColumn('productos', 'imagenes')) {
                $table->dropColumn('imagenes');
            }
        });
    }
};
