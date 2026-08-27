<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('vehiculos', function (Blueprint $table) {
            $table->id('vehiculo_id');
            $table->foreignId('vehicle_brand_id')->constrained('vehicle_brands')->cascadeOnDelete();
            $table->foreignId('vehicle_model_id')->constrained('vehicle_models')->cascadeOnDelete();
            $table->foreignId('vehicle_version_id')->nullable()->constrained('vehicle_versions')->nullOnDelete();
            $table->integer('year');
            $table->string('engine', 50)->nullable();
            $table->string('cylinders', 20)->nullable();
            $table->string('transmission', 50)->nullable();
            $table->string('drive_type', 30)->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();

            $table->unique(
                ['vehicle_brand_id', 'vehicle_model_id', 'vehicle_version_id', 'year', 'engine', 'cylinders'],
                'vehiculos_unique_index'
            );
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('vehiculos');
    }
};
