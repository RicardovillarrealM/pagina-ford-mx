<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

use Illuminate\Database\Eloquent\SoftDeletes;

class Product extends Model
{
    use HasFactory, SoftDeletes;

    protected static function boot()
    {
        parent::boot();

        static::saving(function ($product) {
            $hasPhoto = !empty($product->imagen_url) || (!empty($product->imagenes) && is_array($product->imagenes) && count($product->imagenes) > 0);
            if (!$hasPhoto) {
                $product->status = 'paused';
            }
        });
    }

    /**
     * The table associated with the model.
     *
     * @var string
     */
    protected $table = 'productos';

    /**
     * The primary key associated with the table.
     *
     * @var string
     */
    protected $primaryKey = 'producto_id';

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'nombre',
        'descripcion',
        'precio',
        'stock',
        'categoria_id',
        'imagen_url',
        'imagenes',
        'compatibilidad',
        'atributos',
        'sku',
        'marca_producto',
        'start_year',
        'end_year',
        'status', // 'active', 'paused'
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'precio' => 'decimal:2',
        'stock' => 'integer',
        'atributos' => 'array',
        'imagenes' => 'array',
        'compatibilidad' => 'array',
    ];

    /**
     * The accessors to append to model's array form.
     *
     * @var array
     */
    protected $appends = ['imagen_url'];

    /**
     * Indicates if the model should be timestamped.
     *
     * @var bool
     */
    public $timestamps = true;

    /**
     * Get the category that owns the product.
     */
    public function category()
    {
        return $this->belongsTo(Category::class, 'categoria_id', 'categoria_id');
    }

    public function reviews()
    {
        return $this->hasMany(Review::class, 'producto_id', 'producto_id');
    }

    public function vehicles()
    {
        return $this->belongsToMany(Vehiculo::class, 'compatibilidad', 'producto_id', 'vehiculo_id')
                    ->withPivot('note')
                    ->withTimestamps();
    }

    /**
     * Get the full URL for the product image.
     * * @return string|null
     */
    public function getImagenUrlAttribute($value)
    {
        // El DB field original se llama 'imagen_url'. Aceptamos cualquiera de las dos claves
        $raw = $this->attributes['imagen_url'] ?? $this->attributes['image_url'] ?? null;

        if (!$raw) {
            return null;
        }

        if (str_starts_with($raw, 'http://') || str_starts_with($raw, 'https://')) {
            return $raw;
        }

        $clean = ltrim($raw, '/');
        if (str_starts_with($clean, 'storage/')) {
            return asset($clean);
        }

        return asset('storage/' . $clean);
    }
    public function attributes()
    {
        return $this->belongsToMany(Attribute::class, 'valores_atributos_producto', 'producto_id', 'atributo_id')
                    ->withPivot('valor');
    }
}