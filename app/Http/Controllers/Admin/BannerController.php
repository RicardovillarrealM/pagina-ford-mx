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
        $messages = [
            'image.uploaded' => 'La imagen no pudo subirse. Verifica que el archivo no supere los 25 MB.',
            'image.max' => 'La imagen es demasiado pesada. El tamaño máximo permitido es de 25 MB.',
            'image.mimes' => 'El formato debe ser JPG, PNG, WEBP, SVG o GIF.',
            'external_image_url.url' => 'La URL de la imagen debe ser un enlace web válido (ej: https://...).',
        ];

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
            'image' => 'nullable|file|mimes:jpeg,png,jpg,webp,svg,gif,avif,bmp|max:25600',
            'external_image_url' => 'nullable|url|max:1000',
            'extra_data' => 'nullable|array',
        ], $messages);

        $imagePath = null;
        $imageData = null;
        $imageMime = null;
        $extraData = $validated['extra_data'] ?? [];

        if ($request->hasFile('image')) {
            $file = $request->file('image');
            $optimized = $this->processOptimizedImage($file);

            if ($optimized) {
                $imageData = $optimized['data'];
                $imageMime = $optimized['mime'];
                $ext = match ($imageMime) {
                    'image/png' => 'png',
                    'image/jpeg', 'image/jpg' => 'jpg',
                    'image/svg+xml' => 'svg',
                    'image/gif' => 'gif',
                    default => 'webp',
                };
                $filename = uniqid('banner_') . '.' . $ext;
                $imagePath = 'banners/' . $filename;
                // Guardar copia en disco local también como acelerador de caché
                try {
                    Storage::disk('public')->put($imagePath, $optimized['binary']);
                } catch (\Throwable $e) {
                    // Silenciar si el disco temporal no responde
                }
            } else {
                $filename = uniqid('banner_') . '.' . $file->getClientOriginalExtension();
                $imagePath = $file->storeAs('banners', $filename, 'public');
            }
        } elseif ($request->filled('external_image_url')) {
            $imagePath = $request->input('external_image_url');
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
            'image_data' => $imageData,
            'image_mime' => $imageMime,
            'extra_data' => !empty($extraData) ? $extraData : null,
        ]);

        return redirect()->back()->with('success', 'Banner creado y guardado permanentemente.');
    }

    /**
     * Actualiza un banner existente con limpieza automática y persistencia permanente en base de datos.
     */
    public function update(Request $request, SiteBanner $banner)
    {
        $messages = [
            'image.uploaded' => 'La imagen no pudo subirse. Verifica que el archivo no supere los 25 MB.',
            'image.max' => 'La imagen es demasiado pesada. El tamaño máximo permitido es de 25 MB.',
            'image.mimes' => 'El formato debe ser JPG, PNG, WEBP, SVG o GIF.',
            'external_image_url.url' => 'La URL de la imagen debe ser un enlace web válido (ej: https://...).',
        ];

        $validated = $request->validate([
            'title' => 'nullable|string|max:255',
            'subtitle' => 'nullable|string',
            'badge' => 'nullable|string|max:100',
            'button_text' => 'nullable|string|max:100',
            'button_link' => 'nullable|string|max:255',
            'bg_color' => 'nullable|string|max:255',
            'order' => 'nullable|integer',
            'is_active' => 'nullable|boolean',
            'image' => 'nullable|file|mimes:jpeg,png,jpg,webp,svg,gif,avif,bmp|max:25600',
            'external_image_url' => 'nullable|url|max:1000',
            'remove_image' => 'nullable|boolean',
            'extra_data' => 'nullable|array',
        ], $messages);

        $incomingExtra = isset($validated['extra_data']) && is_array($validated['extra_data'])
            ? array_merge((array) ($banner->extra_data ?? []), $validated['extra_data'])
            : (array) ($banner->extra_data ?? []);

        // Remover residuos previos de base64 en extra_data si existían para mantenerlo liviano
        unset($incomingExtra['image_base64']);

        $dataToUpdate = [
            'title' => $validated['title'] ?? $banner->title ?? 'Banner Publicitario',
            'subtitle' => $validated['subtitle'] ?? null,
            'badge' => $validated['badge'] ?? null,
            'button_text' => $validated['button_text'] ?? null,
            'button_link' => $validated['button_link'] ?? null,
            'bg_color' => $validated['bg_color'] ?? $banner->bg_color,
            'order' => $validated['order'] ?? $banner->order,
            'is_active' => $request->has('is_active') ? $request->boolean('is_active') : $banner->is_active,
        ];

        // Reemplazo de imagen física o URL externa
        if ($request->hasFile('image')) {
            if ($banner->image_path && !str_starts_with($banner->image_path, 'http') && Storage::disk('public')->exists($banner->image_path)) {
                Storage::disk('public')->delete($banner->image_path);
            }

            $file = $request->file('image');
            $optimized = $this->processOptimizedImage($file);

            if ($optimized) {
                $dataToUpdate['image_data'] = $optimized['data'];
                $dataToUpdate['image_mime'] = $optimized['mime'];
                $ext = match ($optimized['mime']) {
                    'image/png' => 'png',
                    'image/jpeg', 'image/jpg' => 'jpg',
                    'image/svg+xml' => 'svg',
                    'image/gif' => 'gif',
                    default => 'webp',
                };
                $filename = uniqid('banner_') . '.' . $ext;
                $dataToUpdate['image_path'] = 'banners/' . $filename;
                try {
                    Storage::disk('public')->put($dataToUpdate['image_path'], $optimized['binary']);
                } catch (\Throwable $e) {
                    // Silenciar
                }
            } else {
                $filename = uniqid('banner_') . '.' . $file->getClientOriginalExtension();
                $dataToUpdate['image_path'] = $file->storeAs('banners', $filename, 'public');
            }
        } elseif ($request->filled('external_image_url')) {
            if ($banner->image_path && !str_starts_with($banner->image_path, 'http') && Storage::disk('public')->exists($banner->image_path)) {
                Storage::disk('public')->delete($banner->image_path);
            }
            $dataToUpdate['image_path'] = $request->input('external_image_url');
            $dataToUpdate['image_data'] = null;
            $dataToUpdate['image_mime'] = null;
        } elseif ($request->boolean('remove_image')) {
            if ($banner->image_path && !str_starts_with($banner->image_path, 'http') && Storage::disk('public')->exists($banner->image_path)) {
                Storage::disk('public')->delete($banner->image_path);
            }
            $dataToUpdate['image_path'] = null;
            $dataToUpdate['image_data'] = null;
            $dataToUpdate['image_mime'] = null;
        }

        $dataToUpdate['extra_data'] = !empty($incomingExtra) ? $incomingExtra : null;

        $banner->update($dataToUpdate);

        return redirect()->back()->with('success', 'Banner actualizado y guardado permanentemente.');
    }

    /**
     * Entrega la imagen del banner con streaming de alto rendimiento y rehidratación automática.
     * Si Render reinició el contenedor y la imagen no está en el disco local,
     * la recupera al instante desde la base de datos (TiDB Cloud) y la sirve con cabeceras de caché.
     */
    public function serveImage(SiteBanner $banner)
    {
        // 1. Si es un enlace web externo
        if ($banner->image_path && (str_starts_with($banner->image_path, 'http://') || str_starts_with($banner->image_path, 'https://'))) {
            return redirect()->away($banner->image_path);
        }

        // 2. Si el archivo físico ya existe en el disco local de este contenedor, servirlo rápido
        if ($banner->image_path && Storage::disk('public')->exists($banner->image_path)) {
            $path = Storage::disk('public')->path($banner->image_path);
            return response()->file($path, [
                'Cache-Control' => 'public, max-age=31536000, immutable',
                'ETag' => md5(($banner->updated_at?->timestamp ?? '1') . '_' . $banner->id),
            ]);
        }

        // 3. Rehidratar desde los datos persistentes en la base de datos
        $imageData = $banner->image_data ?: ($banner->extra_data['image_base64'] ?? null);
        $mime = $banner->image_mime ?: 'image/webp';

        if ($imageData) {
            $binary = null;
            if (str_starts_with($imageData, 'data:')) {
                if (preg_match('/^data:([^;]+);base64,(.+)$/', $imageData, $matches)) {
                    $mime = $matches[1];
                    $binary = base64_decode($matches[2]);
                }
            } else {
                $binary = base64_decode($imageData);
            }

            if ($binary) {
                // Guardar en el disco local del contenedor como caché de alta velocidad para próximas visitas
                try {
                    $ext = match ($mime) {
                        'image/png' => 'png',
                        'image/jpeg', 'image/jpg' => 'jpg',
                        'image/svg+xml' => 'svg',
                        'image/gif' => 'gif',
                        default => 'webp',
                    };
                    $cachedPath = 'banners/banner_' . $banner->id . '.' . $ext;
                    Storage::disk('public')->put($cachedPath, $binary);
                } catch (\Throwable $e) {
                    // Silenciar si no se puede escribir momentáneamente
                }

                return response($binary, 200, [
                    'Content-Type' => $mime,
                    'Cache-Control' => 'public, max-age=31536000, immutable',
                    'ETag' => md5(($banner->updated_at?->timestamp ?? '1') . '_' . $banner->id),
                ]);
            }
        }

        // 4. Si no hay archivo ni en disco ni en base de datos, 404
        return abort(404, 'Imagen de banner no disponible.');
    }

    /**
     * Procesa, optimiza y comprime la imagen subida.
     * Retorna array con:
     * - 'data': string base64 compacto para la BD
     * - 'mime': MIME type (image/webp, etc.)
     * - 'binary': binario puro para caché en disco
     */
    private function processOptimizedImage($file): ?array
    {
        try {
            $realPath = $file->getRealPath();
            $originalMime = $file->getClientMimeType() ?: 'image/jpeg';

            // SVG se almacena como texto directamente
            if (str_contains($originalMime, 'svg')) {
                $raw = file_get_contents($realPath);
                return [
                    'data' => base64_encode($raw),
                    'mime' => 'image/svg+xml',
                    'binary' => $raw,
                ];
            }

            // Si GD está disponible, optimizar a WebP y redimensionar si supera 1920px
            if (extension_loaded('gd') && function_exists('imagecreatefromstring')) {
                $raw = file_get_contents($realPath);
                $img = @imagecreatefromstring($raw);
                if ($img !== false) {
                    $width = imagesx($img);
                    $height = imagesy($img);

                    $maxWidth = 1920;
                    $maxHeight = 1080;
                    if ($width > $maxWidth || $height > $maxHeight) {
                        $ratio = min($maxWidth / $width, $maxHeight / $height);
                        $newWidth = (int) ($width * $ratio);
                        $newHeight = (int) ($height * $ratio);

                        $resized = imagecreatetruecolor($newWidth, $newHeight);
                        imagealphablending($resized, false);
                        imagesavealpha($resized, true);

                        imagecopyresampled($resized, $img, 0, 0, 0, 0, $newWidth, $newHeight, $width, $height);
                        imagedestroy($img);
                        $img = $resized;
                    }

                    ob_start();
                    // Preferir WebP por su excelente compresión y calidad
                    if (function_exists('imagewebp')) {
                        imagewebp($img, null, 82);
                        $binary = ob_get_clean();
                        imagedestroy($img);
                        return [
                            'data' => base64_encode($binary),
                            'mime' => 'image/webp',
                            'binary' => $binary,
                        ];
                    } else {
                        imagejpeg($img, null, 82);
                        $binary = ob_get_clean();
                        imagedestroy($img);
                        return [
                            'data' => base64_encode($binary),
                            'mime' => 'image/jpeg',
                            'binary' => $binary,
                        ];
                    }
                }
            }

            // Fallback general si GD no pudo procesarlo
            $raw = file_get_contents($realPath);
            return [
                'data' => base64_encode($raw),
                'mime' => $originalMime,
                'binary' => $raw,
            ];
        } catch (\Throwable $e) {
            \Illuminate\Support\Facades\Log::warning('No se pudo optimizar imagen para banner: ' . $e->getMessage());
            return null;
        }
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
