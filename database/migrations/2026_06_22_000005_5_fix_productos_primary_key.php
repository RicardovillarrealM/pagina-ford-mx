<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('productos') && Schema::hasColumn('productos', 'id') && !Schema::hasColumn('productos', 'producto_id')) {
            DB::statement('ALTER TABLE productos CHANGE id producto_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT');
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('productos') && Schema::hasColumn('productos', 'producto_id') && !Schema::hasColumn('productos', 'id')) {
            DB::statement('ALTER TABLE productos CHANGE producto_id id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT');
        }
    }
};