<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that is loaded on the first page visit.
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determine the current asset version.
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @return array<string, mixed>
     */
    // public function share(Request $request): array
    // {
    //     return [
    //         ...parent::share($request),
    //         'auth' => [
    //             'user' => $request->user(),
    //         ],
    //     ];
    // }
    /**
     * Define the props that are shared to all Inertia requests.
     *
     * @param  \Illuminate\Http\Request  $request
     * @return array
     */
    public function share(Request $request): array
    {
        return array_merge(parent::share($request), [
            // Compartir el usuario autenticado para que Inertia/React lo vea.
            'auth' => function () use ($request) {
                $user = $request->user();

                if (!$user) {
                    return ['user' => null];
                }

                // Compartir campos seguros y la ruta de avatar, si existe
                return [
                    'user' => [
                        'id' => $user->id,
                        'name' => $user->name,
                        'email' => $user->email,
                        'avatar' => $user->avatar ?? null,
                        'phone' => $user->phone,
                        'profile_photo_url' => method_exists($user, 'profile_photo_url') ? $user->profile_photo_url : ($user->profile_photo_url ?? null),
                    ],
                    'garage' => $user->garage()
                        ->latest()
                        ->take(5)
                        ->get(['user_garage_id as id', 'year', 'brand', 'model', 'version']),
                ];
            },

            // 🚀 NUEVA CONFIGURACIÓN DE ERRORES:
            // Esta función verifica si Laravel devolvió un error (403, 404, 500, etc.)
            // y lo comparte como una prop global llamada 'errorStatus'.
            'errorStatus' => function () {
                return session()->get('status')
                    ? session()->get('status')
                    : (session()->has('errors') || session()->has('error')
                        ? 500 // Error genérico si hay errores de validación, etc.
                        : null);
            },

            // Compartir slugs de categorías existentes en la base de datos
            'dbCategories' => function () {
                return \Illuminate\Support\Facades\DB::table('categorias')
                    ->pluck('slug')
                    ->toArray();
            },
        ]);
    }

    /**
     * Determines the component that should be rendered for the given page.
     *
     * @param  \Illuminate\Http\Request  $request
     * @param  string  $component
     * @param  array  $props
     * @return string|\Inertia\Response
     */

    protected function resolveComponent(string $component, array $props)
    {
        // Priorizar 'status' si lo envía un controlador, si no usar la prop global 'errorStatus'
        $rawStatus = null;

        if (array_key_exists('status', $props)) {
            $rawStatus = $props['status'];
        } elseif (array_key_exists('errorStatus', $props)) {
            $rawStatus = $props['errorStatus'];
        }

        // Normalizar a entero sólo si es numérico
        $status = null;
        if (is_numeric($rawStatus)) {
            $status = (int) $rawStatus;
        }

        // Mostrar la página de error sólo para códigos HTTP de error conocidos
        if (in_array($status, [401, 403, 404, 419, 429, 500, 503], true)) {
            return 'ErrorPage';
        }

        return $component;
    }

}
