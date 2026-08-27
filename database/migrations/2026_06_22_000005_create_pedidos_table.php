<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('pedidos', function (Blueprint $table) {
            $table->id('pedido_id');
            $table->foreignId('user_id')->constrained('users')->restrictOnDelete();
            $table->foreignId('direccion_id')
                ->nullable()
                ->constrained('direcciones', 'direccion_id')
                ->nullOnDelete();

            $table->enum('delivery_type', ['delivery', 'pickup']);
            $table->string('pickup_token', 20)->unique()->nullable();
            $table->json('pickup_data')->nullable();

            $table->decimal('total', 10, 2)->default(0);
            $table->enum('estado', ['pendiente', 'pagado', 'preparando', 'enviado', 'entregado', 'cancelado'])
                ->default('pendiente');

            $table->string('stripe_payment_intent_id')->nullable();
            $table->string('stripe_charge_id')->nullable();
            $table->string('tracking_number')->nullable();
            $table->string('courier')->nullable();
            $table->string('guide_url')->nullable();
            $table->string('invoice_url')->nullable();
            $table->string('receipt_url')->nullable();

            $table->timestamps();
            $table->softDeletes();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('pedidos');
    }
};