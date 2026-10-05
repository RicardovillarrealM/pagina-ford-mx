<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\SiteBanner;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class BannerController extends Controller
{
    /**
     * Muestra la vista de administración de banners y portada.
     */
    public function index()
    {
        $heroSlides = SiteBanner::where('section', 'hero')->orderBy('order')->get();
        $liquidationBanner = SiteBanner::where('section', 'liquidation')->first();
        $promoCards = SiteBanner::where('section', 'promo_card')->orderBy('order')->get();

        return Inertia::render('Admin/Banners/Index', [
            'auth' => [
                'user' => Auth::user(),
            ],
            'heroSlides' => $heroSlides,
            'liquidationBanner' => $liquidationBanner,
            'promoCards' => $promoCards,
        ]);
    }

    /**
     * Guarda un nuevo slide o banner.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'section' => 'required|in:hero,liquidation,promo_card',
            'title' => 'nullable|string|max:255',
            'subtitle' => 'nullable|string',
            'badge' => 'nullable|string|max:100',
            'button_text' => 'nullable|string|max:100',
            'button_link' => 'nullable|string|max:255',
            'bg_color' => 'nullable|string|max:255',
            'order' => 'nullable|integer',
            'is_active' => 'nullable|boolean',
            'image' => 'nullable|image|mimes:jpeg,png,jpg,webp,svg|max:4096',
            'extra_data' => 'nullable|array',
        ]);

        $imagePath = null;
        if ($request->hasFile('image')) {
            $file = $request->file('image');
            $filename = uniqid('banner_') . '.' . $file->getClientOriginalExtension();
            $imagePath = $file->storeAs('banners', $filename, 'public');
        }

        SiteBanner::create([
            'section' => $validated['section'],
            'title' => $validated['title'] ?? 'Banner Publicitario',
            'subtitle' => $validated['subtitle'] ?? null,
            'badge' => $validated['badge'] ?? null,
            'button_text' => $validated['button_text'] ?? null,
            'button_link' => $validated['button_link'] ?? null,
            'bg_color' => $validated['bg_color'] ?? 'bg-gradient-to-r from-[#DF0A22] to-[#800512]',
            'order' => $validated['order'] ?? (SiteBanner::where('section', $validated['section'])->max('order') + 1),
            'is_active' => $request->boolean('is_active', true),
            'image_path' => $imagePath,
            'extra_data' => $validated['extra_data'] ?? null,
        ]);

        return redirect()->back()->with('success', 'Banner creado exitosamente.');
    }

    /**
     * Actualiza un banner existente con limpieza automática de imagen antigua.
     */
    public function update(Request $request, SiteBanner $banner)
    {
        $validated = $request->validate([
            'title' => 'nullable|string|max:255',
            'subtitle' => 'nullable|string',
            'badge' => 'nullable|string|max:100',
            'button_text' => 'nullable|string|max:100',
            'button_link' => 'nullable|string|max:255',
            'bg_color' => 'nullable|string|max:255',
            'order' => 'nullable|integer',
            'is_active' => 'nullable|boolean',
            'image' => 'nullable|image|mimes:jpeg,png,jpg,webp,svg|max:4096',
            'remove_image' => 'nullable|boolean',
            'extra_data' => 'nullable|array',
        ]);

        $dataToUpdate = [
            'title' => $validated['title'] ?? $banner->title ?? 'Banner Publicitario',
            'subtitle' => $validated['subtitle'] ?? null,
            'badge' => $validated['badge'] ?? null,
            'button_text' => $validated['button_text'] ?? null,
            'button_link' => $validated['button_link'] ?? null,
            'bg_color' => $validated['bg_color'] ?? $banner->bg_color,
            'order' => $validated['order'] ?? $banner->order,
            'is_active' => $request->has('is_active') ? $request->boolean('is_active') : $banner->is_active,
            'extra_data' => isset($validated['extra_data']) && is_array($validated['extra_data'])
                ? array_merge((array) ($banner->extra_data ?? []), $validated['extra_data'])
                : $banner->extra_data,
        ];

        // Reemplazo de imagen física
        if ($request->hasFile('image')) {
            // Eliminar imagen física anterior si existe
            if ($banner->image_path && Storage::disk('public')->exists($banner->image_path)) {
                Storage::disk('public')->delete($banner->image_path);
            }

            $file = $request->file('image');
            $filename = uniqid('banner_') . '.' . $file->getClientOriginalExtension();
            $dataToUpdate['image_path'] = $file->storeAs('banners', $filename, 'public');
        } elseif ($request->boolean('remove_image')) {
            if ($banner->image_path && Storage::disk('public')->exists($banner->image_path)) {
                Storage::disk('public')->delete($banner->image_path);
            }
            $dataToUpdate['image_path'] = null;
        }

        $banner->update($dataToUpdate);

        return redirect()->back()->with('success', 'Banner actualizado correctamente.');
    }

    /**
     * Alternar estado activo/inactivo (Switch rápido).
     */
    public function toggleStatus(SiteBanner $banner)
    {
        $banner->update([
            'is_active' => !$banner->is_active,
        ]);

        return redirect()->back()->with('success', $banner->is_active ? 'Banner activado.' : 'Banner pausado.');
    }

    /**
     * Eliminar banner y su archivo de imagen.
     */
    public function destroy(SiteBanner $banner)
    {
        $banner->delete(); // Dispara automáticamente booted() para limpiar storage

        return redirect()->back()->with('success', 'Banner eliminado correctamente.');
    }
}
