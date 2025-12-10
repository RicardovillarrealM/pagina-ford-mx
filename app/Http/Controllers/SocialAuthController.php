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
                    // Si existe el email, le asignamos el ID de Google
                    $user->google_id = $googleUser->id;
                    $user->save();
                } else {
                    // Si no existe, creamos un usuario nuevo
                    $user = User::create([
                        'name' => $googleUser->name,
                        'email' => $googleUser->email,
                        'google_id' => $googleUser->id,
                        'password' => bcrypt(Str::random(16)), // Contraseña aleatoria
                    ]);
                }
            }

            // Iniciamos sesión
            Auth::login($user);

            return redirect()->intended('/'); // Redirigir al inicio como usuario autenticado

        } catch (\Exception $e) {
            // Si algo falla, redirigimos al login con error
            return redirect()->route('login')->with('error', 'Error al iniciar con Google.');
        }
    }
}
