<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;

class SiteBanner extends Model
{
    use HasFactory;

    protected $table = 'site_banners';

    protected $fillable = [
        'section',
        'title',
        'subtitle',
        'badge',
        'button_text',
        'button_link',
        'image_path',
        'image_data',
        'image_mime',
        'bg_color',
        'extra_data',
        'order',
        'is_active',
    ];

    /**
     * Ocultar los datos binarios pesados de la serialización JSON / Inertia
     * para mantener la carga del HTML y props sumamente liviana.
     */
    protected $hidden = [
        'image_data',
    ];

    protected $casts = [
        'extra_data' => 'array',
        'is_active' => 'boolean',
        'order' => 'integer',
    ];

    protected $appends = ['image_url', 'has_persistent_image'];

    /**
     * Limpieza automática: al eliminar el registro se borra físicamente el archivo del disco local.
     */
    protected static function booted()
    {
        static::deleting(function ($banner) {
            if ($banner->image_path && Storage::disk('public')->exists($banner->image_path)) {
                Storage::disk('public')->delete($banner->image_path);
            }
        });
    }

    /**
     * Indica si la imagen está respaldada de forma permanente en la base de datos (inmune a reinicios de Render).
     */
    public function getHasPersistentImageAttribute(): bool
    {
        return !empty($this->image_data) || !empty($this->extra_data['image_base64']);
    }

    /**
     * Obtener URL pública completa de la imagen.
     * Retorna la ruta streaming con versionado de caché (?v=timestamp) o enlace externo.
     */
    public function getImageUrlAttribute(): ?string
    {
        // 1. Si es una URL externa directa (ej. Imgur, CDN, etc.)
        if ($this->image_path && (str_starts_with($this->image_path, 'http://') || str_starts_with($this->image_path, 'https://'))) {
            return $this->image_path;
        }

        // 2. Si tiene imagen respaldada en BD o ruta física, servir a través del endpoint permanente
        if ($this->image_data || !empty($this->extra_data['image_base64']) || $this->image_path) {
            $timestamp = $this->updated_at ? $this->updated_at->timestamp : time();
            return url('/site-banners/' . $this->id . '/image?v=' . $timestamp);
        }

        return null;
    }
}
