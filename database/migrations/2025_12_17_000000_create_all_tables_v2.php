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
        // ---------------------------------------------------------------------
        // 1. Core Users and Auth
        // ---------------------------------------------------------------------
        Schema::create('users', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('email')->unique();
            $table->timestamp('email_verified_at')->nullable();
            
            // Password nullable for Google Auth users
            $table->string('password')->nullable();
            
            // Roles and Extra Profile Info
            $table->enum('rol', ['cliente', 'admin'])->default('cliente');
            $table->string('google_id')->nullable();
            $table->string('avatar')->nullable();
            $table->string('phone')->nullable();
            
            // Cashier / Stripe columns
            $table->string('stripe_id')->nullable()->index();
            $table->string('pm_type')->nullable();
            $table->string('pm_last_four', 4)->nullable();
            $table->timestamp('trial_ends_at')->nullable();
            
            $table->rememberToken();
            $table->timestamps();
        });

        Schema::create('password_reset_tokens', function (Blueprint $table) {
            $table->string('email')->primary();
            $table->string('token');
            $table->timestamp('created_at')->nullable();
        });

        Schema::create('sessions', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->foreignId('user_id')->nullable()->index();
            $table->string('ip_address', 45)->nullable();
            $table->text('user_agent')->nullable();
            $table->longText('payload');
            $table->integer('last_activity')->index();
        });

        // Standard Laravel tables
        Schema::create('cache', function (Blueprint $table) {
            $table->string('key')->primary();
            $table->mediumText('value');
            $table->integer('expiration');
        });

        Schema::create('cache_locks', function (Blueprint $table) {
            $table->string('key')->primary();
            $table->string('owner');
            $table->integer('expiration');
        });

        Schema::create('jobs', function (Blueprint $table) {
            $table->id();
            $table->string('queue')->index();
            $table->longText('payload');
            $table->unsignedTinyInteger('attempts');
            $table->unsignedInteger('reserved_at')->nullable();
            $table->unsignedInteger('available_at');
            $table->unsignedInteger('created_at');
        });

        Schema::create('job_batches', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->string('name');
            $table->integer('total_jobs');
            $table->integer('pending_jobs');
            $table->integer('failed_jobs');
            $table->longText('failed_job_ids');
            $table->mediumText('options')->nullable();
            $table->integer('cancelled_at')->nullable();
            $table->integer('created_at');
            $table->integer('finished_at')->nullable();
        });

        Schema::create('failed_jobs', function (Blueprint $table) {
            $table->id();
            $table->string('uuid')->unique();
            $table->text('connection');
            $table->text('queue');
            $table->longText('payload');
            $table->longText('exception');
            $table->timestamp('failed_at')->useCurrent();
        });

        // ---------------------------------------------------------------------
        // 2. Direcciones
        // ---------------------------------------------------------------------
        Schema::create('direcciones', function (Blueprint $table) {
            $table->id('direccion_id');
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            
            $table->string('calle', 255);
            $table->string('numero_interior', 50)->nullable();
            $table->string('colonia', 100)->nullable();
            $table->string('municipio', 100)->nullable();
            $table->string('ciudad', 100);
            $table->string('estado', 100);
            $table->string('codigo_postal', 10);
            $table->text('referencias')->nullable();
            
            $table->enum('tipo_domicilio', ['residencial', 'laboral'])->default('residencial');
            $table->string('nombre_contacto', 255)->nullable();
            $table->string('telefono_contacto', 20)->nullable();
            
            $table->timestamps();
        });

        // ---------------------------------------------------------------------
        // 3. Catalogo Vehiculos
        // ---------------------------------------------------------------------
        Schema::create('marcas', function (Blueprint $table) {
            $table->id('marca_id');
            $table->string('nombre', 50)->unique();
            $table->timestamps();
        });

        Schema::create('modelos', function (Blueprint $table) {
            $table->id('modelo_id');
            $table->unsignedBigInteger('marca_id');
            $table->string('nombre', 50);
            $table->timestamps();

            $table->unique(['marca_id', 'nombre']);
            
            $table->foreign('marca_id')
                  ->references('marca_id')->on('marcas')
                  ->restrictOnDelete()
                  ->cascadeOnUpdate();
        });

        Schema::create('vehiculos', function (Blueprint $table) {
            $table->id('vehiculo_id');
            $table->unsignedBigInteger('modelo_id');
            $table->unsignedSmallInteger('anio');
            $table->string('version', 100);
            $table->string('motor', 100)->nullable();
            $table->timestamps();

            $table->unique(['modelo_id', 'anio', 'version', 'motor'], 'idx_vehiculo_unico');
            
            $table->foreign('modelo_id')
                  ->references('modelo_id')->on('modelos')
                  ->restrictOnDelete()
                  ->cascadeOnUpdate();
        });

        // ---------------------------------------------------------------------
        // 4. Catalogo Productos
        // ---------------------------------------------------------------------
        Schema::create('categorias', function (Blueprint $table) {
            $table->id('categoria_id');
            $table->string('nombre', 100);
            $table->string('slug')->nullable();
            $table->unsignedBigInteger('parent_categoria_id')->nullable();
            $table->timestamps();

            $table->foreign('parent_categoria_id')
                  ->references('categoria_id')->on('categorias')
                  ->nullOnDelete()
                  ->cascadeOnUpdate();
        });

        Schema::create('atributos', function (Blueprint $table) {
            $table->id('atributo_id');
            $table->string('nombre', 50)->unique();
            $table->timestamps();
        });

        Schema::create('productos', function (Blueprint $table) {
            $table->id('producto_id');
            $table->unsignedBigInteger('categoria_id')->nullable();
            
            // SKU (Removed unique index per 2025_12_17_163058)
            $table->string('sku', 50);
            
            $table->string('nombre', 255);
            $table->text('descripcion')->nullable();
            $table->decimal('precio', 10, 2);
            $table->unsignedInteger('stock')->default(0);
            $table->string('status')->default('active'); // active, paused
            $table->string('marca_producto', 100)->nullable();
            $table->string('imagen_url', 255)->nullable();
            
            // JSON fields
            $table->json('imagenes')->nullable();
            $table->json('compatibilidad')->nullable();
            $table->json('atributos')->nullable();

            $table->timestamps();
            $table->softDeletes();

            $table->foreign('categoria_id')
                  ->references('categoria_id')->on('categorias')
                  ->nullOnDelete()
                  ->cascadeOnUpdate();
        });

        Schema::create('valores_atributos_producto', function (Blueprint $table) {
            $table->unsignedBigInteger('producto_id');
            $table->unsignedBigInteger('atributo_id');
            $table->string('valor', 255);
            $table->primary(['producto_id', 'atributo_id']);
            $table->timestamps();

            $table->foreign('producto_id')
                  ->references('producto_id')->on('productos')
                  ->cascadeOnDelete()
                  ->cascadeOnUpdate();
            $table->foreign('atributo_id')
                  ->references('atributo_id')->on('atributos')
                  ->cascadeOnDelete()
                  ->cascadeOnUpdate();
        });

        Schema::create('compatibilidad', function (Blueprint $table) {
            $table->unsignedBigInteger('producto_id');
            $table->unsignedBigInteger('vehiculo_id');
            $table->primary(['producto_id', 'vehiculo_id']);
            $table->timestamps();

            $table->foreign('producto_id')
                  ->references('producto_id')->on('productos')
                  ->cascadeOnDelete()
                  ->cascadeOnUpdate();
            $table->foreign('vehiculo_id')
                  ->references('vehiculo_id')->on('vehiculos')
                  ->cascadeOnDelete()
                  ->cascadeOnUpdate();
        });

        // ---------------------------------------------------------------------
        // 5. Pedidos y Pagos
        // ---------------------------------------------------------------------
        Schema::create('pedidos', function (Blueprint $table) {
            $table->id('pedido_id');
            $table->foreignId('user_id')->constrained('users')->restrictOnDelete();
            $table->unsignedBigInteger('direccion_id');
            $table->decimal('total', 12, 2);
            $table->enum('estado', ['pendiente', 'pagado', 'procesando', 'en_camino', 'entregado', 'cancelado'])->default('pendiente');
            $table->string('stripe_payment_intent_id')->nullable()->unique();
            $table->string('stripe_charge_id')->nullable();
            $table->timestamps();

            $table->foreign('direccion_id')
                  ->references('direccion_id')->on('direcciones')
                  ->restrictOnDelete()
                  ->cascadeOnUpdate();
        });

        Schema::create('detalles_pedido', function (Blueprint $table) {
            $table->id('detalle_id');
            $table->unsignedBigInteger('pedido_id');
            $table->unsignedBigInteger('producto_id');
            $table->unsignedInteger('cantidad');
            $table->decimal('precio_unitario', 10, 2);
            $table->timestamps();

            $table->foreign('pedido_id')
                  ->references('pedido_id')->on('pedidos')
                  ->cascadeOnDelete()
                  ->cascadeOnUpdate();
            $table->foreign('producto_id')
                  ->references('producto_id')->on('productos')
                  ->restrictOnDelete()
                  ->cascadeOnUpdate();
        });

        // ---------------------------------------------------------------------
        // 6. Subscriptions (Cashier)
        // ---------------------------------------------------------------------
        Schema::create('subscriptions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id');
            $table->string('type');
            $table->string('stripe_id')->unique();
            $table->string('stripe_status');
            $table->string('stripe_price')->nullable();
            $table->integer('quantity')->nullable();
            $table->timestamp('trial_ends_at')->nullable();
            $table->timestamp('ends_at')->nullable();
            $table->timestamps();

            $table->index(['user_id', 'stripe_status']);
        });

        Schema::create('subscription_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('subscription_id');
            $table->string('stripe_id')->unique();
            $table->string('stripe_product');
            $table->string('stripe_price');
            $table->string('meter_id')->nullable();
            $table->string('meter_event_name')->nullable();
            $table->integer('quantity')->nullable();
            $table->timestamps();

            $table->index(['subscription_id', 'stripe_price']);
        });

        // ---------------------------------------------------------------------
        // 7. Postal Codes (MX)
        // ---------------------------------------------------------------------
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
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Drop in reverse order of dependencies
        Schema::dropIfExists('postal_codes_mx');
        
        Schema::dropIfExists('subscription_items');
        Schema::dropIfExists('subscriptions');
        
        Schema::dropIfExists('detalles_pedido');
        Schema::dropIfExists('pedidos');
        
        Schema::dropIfExists('compatibilidad');
        Schema::dropIfExists('valores_atributos_producto');
        Schema::dropIfExists('productos');
        Schema::dropIfExists('atributos');
        Schema::dropIfExists('categorias');
        
        Schema::dropIfExists('vehiculos');
        Schema::dropIfExists('modelos');
        Schema::dropIfExists('marcas');
        
        Schema::dropIfExists('direcciones');
        
        Schema::dropIfExists('failed_jobs');
        Schema::dropIfExists('job_batches');
        Schema::dropIfExists('jobs');
        Schema::dropIfExists('cache_locks');
        Schema::dropIfExists('cache');
        
        Schema::dropIfExists('sessions');
        Schema::dropIfExists('password_reset_tokens');
        Schema::dropIfExists('users');
    }
};
