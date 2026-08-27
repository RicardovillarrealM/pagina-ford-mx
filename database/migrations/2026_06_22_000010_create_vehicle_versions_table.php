<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('vehicle_versions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('vehicle_model_id')->constrained('vehicle_models')->cascadeOnDelete();
            $table->string('name', 120);
            $table->timestamps();

            $table->unique(['vehicle_model_id', 'name']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('vehicle_versions');
    }
};