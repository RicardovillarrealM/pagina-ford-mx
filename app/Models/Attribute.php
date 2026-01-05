<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Attribute extends Model
{
    use HasFactory;

    protected $table = 'atributos';
    protected $primaryKey = 'atributo_id';

    protected $fillable = ['nombre'];

    public function products()
    {
        return $this->belongsToMany(Product::class, 'valores_atributos_producto', 'atributo_id', 'producto_id')
                    ->withPivot('valor');
    }
}
