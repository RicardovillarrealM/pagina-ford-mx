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
        Schema::table('site_banners', function (Blueprint $table) {
            if (!Schema::hasColumn('site_banners', 'image_data')) {
                $table->longText('image_data')->nullable()->after('image_path');
            }
            if (!Schema::hasColumn('site_banners', 'image_mime')) {
                $table->string('image_mime', 50)->nullable()->after('image_data');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('site_banners', function (Blueprint $table) {
            if (Schema::hasColumn('site_banners', 'image_data')) {
                $table->dropColumn('image_data');
            }
            if (Schema::hasColumn('site_banners', 'image_mime')) {
                $table->dropColumn('image_mime');
            }
        });
    }
};
