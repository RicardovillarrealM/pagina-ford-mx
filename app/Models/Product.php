<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Product extends Model
{
    use HasFactory;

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
        'sku',
        'marca_producto',
        'atributos',
        'imagenes',
        'compatibilidad',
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

    /**
     * Get the full URL for the product image.
     * 
     * @return string|null
     */
    public function getImagenUrlAttribute($value)
    {
        if (!$value) {
            return null;
        }

        // Si es una URL completa (S3), devolverla tal cual
        if (str_starts_with($value, 'http://') || str_starts_with($value, 'https://')) {
            return $value;
        }

        // Si es un path relativo, generar URL desde storage público
        return asset('storage/' . $value);
    }
}
