<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class CarModel extends Model
{
    use HasFactory;

    protected $table = 'modelos';
    protected $primaryKey = 'modelo_id';

    protected $fillable = ['marca_id', 'nombre'];

    public function brand()
    {
        return $this->belongsTo(Brand::class, 'marca_id', 'marca_id');
    }

    public function vehicles()
    {
        return $this->hasMany(Vehicle::class, 'modelo_id', 'modelo_id');
    }
}
