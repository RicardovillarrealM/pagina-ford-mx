<?php

namespace App\Providers;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        // Register bindings or singletons here if needed.
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // Configurar la API key de Stripe una vez, desde configuración
        $secret = config('stripe.secret');
        if ($secret) {
            \Stripe\Stripe::setApiKey($secret);
        }

        // Definición del Gate para la gestión de usuarios (crear/editar/promover)
        Gate::define('manage-users', function ($user) {
            return isset($user->rol) && $user->rol === 'admin';
        });
    }
}