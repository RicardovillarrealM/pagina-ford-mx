<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Support\Facades\Auth;
use Laravel\Socialite\Facades\Socialite;
use Illuminate\Support\Str;

class SocialAuthController extends Controller
{
    // Este método envía al usuario a Google
    public function redirectToGoogle()
    {
        return Socialite::driver('google')->redirect();
    }

    // Este método recibe al usuario cuando vuelve de Google
    public function handleGoogleCallback()
    {
        try {
            $googleUser = Socialite::driver('google')->user();

            // Buscamos si el usuario ya existe por su ID de Google
            $user = User::where('google_id', $googleUser->id)->first();

            if (!$user) {
                // Si no existe por ID, buscamos por email
                $user = User::where('email', $googleUser->email)->first();

                if ($user) {
                    // Si existe el email, le asignamos el ID de Google y verificamos el email automáticamente
                    $user->google_id = $googleUser->id;
                    if (!$user->email_verified_at) {
                        $user->email_verified_at = now();
                    }
                    if (!$user->avatar && $googleUser->avatar) {
                        $user->avatar = $googleUser->avatar;
                    }
                    $user->save();
                } else {
                    // Si no existe, creamos un usuario nuevo con el correo ya verificado por Google
                    $user = User::create([
                        'name' => $googleUser->name,
                        'email' => $googleUser->email,
                        'google_id' => $googleUser->id,
                        'avatar' => $googleUser->avatar,
                        'email_verified_at' => now(), // Verificado automáticamente por Google
                        'password' => bcrypt(Str::random(16)), // Contraseña aleatoria segura
                    ]);
                }
            } else {
                // Si ya existía con Google pero no tenía fecha de verificación
                if (!$user->email_verified_at) {
                    $user->email_verified_at = now();
                    $user->save();
                }
            }

            // Iniciamos sesión
            Auth::login($user);

            return redirect()->intended('/'); // Redirigir al inicio como usuario autenticado

        } catch (\Exception $e) {
            \Illuminate\Support\Facades\Log::error('Google Auth Error: ' . $e->getMessage(), ['exception' => $e]);
            // Si algo falla, redirigimos al login con error
            return redirect()->route('login')->with('error', 'Error al iniciar con Google.');
        }
    }
}
