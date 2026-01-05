<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Vehicle extends Model
{
    use HasFactory;

    protected $table = 'vehiculos';
    protected $primaryKey = 'vehiculo_id';

    protected $fillable = ['modelo_id', 'anio', 'version', 'motor'];

    public function model()
    {
        return $this->belongsTo(CarModel::class, 'modelo_id', 'modelo_id');
    }

    public function products()
    {
        return $this->belongsToMany(Product::class, 'compatibilidad', 'vehiculo_id', 'producto_id');
    }
}
