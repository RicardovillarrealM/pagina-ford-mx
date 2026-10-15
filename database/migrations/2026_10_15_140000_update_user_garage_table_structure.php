<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::dropIfExists('user_garage');

        Schema::create('user_garage', function (Blueprint $table) {
            $table->id('user_garage_id');
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->string('year', 10);
            $table->string('brand', 100);
            $table->string('model', 150);
            $table->string('version', 255)->default('Todas');
            $table->timestamps();

            $table->index('user_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('user_garage');
    }
};
