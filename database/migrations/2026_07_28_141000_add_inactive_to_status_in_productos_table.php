<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // MySQL enum update using raw query
        DB::statement("ALTER TABLE productos MODIFY COLUMN status ENUM('active', 'paused', 'inactive') NOT NULL DEFAULT 'active'");
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Rollback to original enum
        DB::statement("ALTER TABLE productos MODIFY COLUMN status ENUM('active', 'paused') NOT NULL DEFAULT 'active'");
    }
};
