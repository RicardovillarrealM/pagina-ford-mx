<?php

namespace App\Http\Controllers;

use App\Http\Requests\ProfileUpdateRequest;
use App\Models\User;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Redirect;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class ProfileController extends Controller
{
    /**
     * Display the user's profile form.
     */
    public function edit(Request $request): Response
    {
        return Inertia::render('Profile/Edit', [
            'mustVerifyEmail' => $request->user() instanceof MustVerifyEmail,
            'status' => session('status'),
            'addresses' => $request->user()->direcciones()->orderBy('created_at', 'desc')->get(),
        ]);
    }

    /**
     * Update the user's profile information.
     */
    public function update(ProfileUpdateRequest $request): RedirectResponse
    {
        $request->user()->fill($request->validated());

        if ($request->user()->isDirty('email')) {
            $request->user()->email_verified_at = null;
        }

        $request->user()->save();

        return Redirect::route('profile.edit');
    }

    /**
     * Update the user's email address securely.
     */
    public function updateEmail(Request $request): RedirectResponse
    {
        $request->validate([
            'email' => ['required', 'string', 'lowercase', 'email', 'max:255', \Illuminate\Validation\Rule::unique(User::class)->ignore($request->user()->id)],
            'current_password' => ['required', 'string'],
        ]);

        $user = $request->user();

        if (!Hash::check($request->current_password, $user->password)) {
            throw ValidationException::withMessages([
                'current_password' => ['La contraseña proporcionada es incorrecta.'],
            ]);
        }

        if ($user->email !== $request->email) {
            $user->email = $request->email;
            $user->email_verified_at = null;
            $user->save();

            // Sync with Stripe immediately
            if ($user->hasStripeId()) {
                try {
                    $user->updateStripeCustomer(['email' => $request->email]);
                } catch (\Exception $e) {
                    // Log error but don't stop the flow
                    \Illuminate\Support\Facades\Log::error('Error syncing email to Stripe: ' . $e->getMessage());
                }
            }

            $user->sendEmailVerificationNotification();
        }

        return Redirect::back()->with('status', 'profile-updated');
    }

    /**
     * Delete the user's account.
     */
    public function destroy(Request $request): RedirectResponse
    {
        $request->validate([
            'password' => ['required', 'current_password'],
        ]);

        $user = $request->user();

        Auth::logout();

        $user->delete();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return Redirect::to('/');
    }
    public function updateAvatar(Request $request): RedirectResponse
    {
        $request->validate([
            'avatar' => ['required', 'image', 'mimes:jpeg,png,jpg,gif', 'max:5120'],
        ]);

        $user = $request->user();

        if ($request->hasFile('avatar')) {
            // Delete old avatar if it exists and is not a default URL
            if ($user->avatar && str_contains($user->avatar, '/storage/avatars/')) {
                $oldPath = str_replace('/storage/', '', $user->avatar);
                \Illuminate\Support\Facades\Storage::disk('public')->delete($oldPath);
            }

            $path = $request->file('avatar')->store('avatars', 'public');
            $user->avatar = '/storage/' . $path;
            $user->save();
        }

        return Redirect::route('profile.edit');
    }

    /**
     * Store a new address for the user.
     */
    public function storeAddress(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'calle' => 'required|string|max:255',
            'numero_interior' => 'nullable|string|max:50',
            'codigo_postal' => 'required|string|max:10',
            'estado' => 'required|string|max:100',
            'municipio' => 'required|string|max:100',
            'colonia' => 'nullable|string|max:100',
            'referencias' => 'nullable|string',
            'tipo_domicilio' => 'required|in:residencial,laboral',
            'nombre_contacto' => 'required|string|max:255',
            'telefono_contacto' => 'required|string|max:20',
        ]);

        $request->user()->direcciones()->create(array_merge($validated, [
            'ciudad' => $validated['municipio'], // Defaulting city to municipality
        ]));

        return Redirect::route('profile.edit');
    }

    /**
     * Update the specified address.
     */
    public function updateAddress(Request $request, \App\Models\Direccion $address): RedirectResponse
    {
        // Ensure the address belongs to the user
        if ($address->user_id !== $request->user()->id) {
            abort(403);
        }

        $validated = $request->validate([
            'calle' => 'required|string|max:255',
            'numero_interior' => 'nullable|string|max:50',
            'codigo_postal' => 'required|string|max:10',
            'estado' => 'required|string|max:100',
            'municipio' => 'required|string|max:100',
            'colonia' => 'nullable|string|max:100',
            'referencias' => 'nullable|string',
            'tipo_domicilio' => 'required|in:residencial,laboral',
            'nombre_contacto' => 'required|string|max:255',
            'telefono_contacto' => 'required|string|max:20',
        ]);

        $address->update(array_merge($validated, [
            'ciudad' => $validated['municipio'],
        ]));

        return Redirect::route('profile.edit');
    }

    /**
     * Remove the specified address.
     */
    public function destroyAddress(Request $request, \App\Models\Direccion $address): RedirectResponse
    {
        if ($address->user_id !== $request->user()->id) {
            abort(403);
        }

        $address->delete();

        return Redirect::route('profile.edit');
    }
}
