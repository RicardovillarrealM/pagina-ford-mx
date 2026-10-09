<?php

namespace App\Providers;

use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\Facades\Mail;
use App\Mail\Transport\BrevoTransport;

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
        // 2. Forzar HTTPS y la URL raíz para producción en Render
        if (str_starts_with(config('app.url'), 'https://') || $this->app->environment('production') || isset($_SERVER['HTTP_X_FORWARDED_PROTO'])) {
            URL::forceScheme('https');
            URL::forceRootUrl(config('app.url'));
        }

        // Configurar la API key de Stripe una vez, desde configuración
        $secret = config('stripe.secret');
        if ($secret) {
            \Stripe\Stripe::setApiKey($secret);
        }

        // Definición del Gate para la gestión de usuarios (crear/editar/promover)
        Gate::define('manage-users', function ($user) {
            return isset($user->rol) && $user->rol === 'admin';
        });

        // Registrar driver de correo Brevo vía HTTPS API (inmune a bloqueos de puertos SMTP)
        Mail::extend('brevo', function (array $config = []) {
            $key = $config['key'] ?? env('BREVO_API_KEY') ?? env('MAIL_PASSWORD') ?? '';
            return new BrevoTransport($key);
        });
    }
}