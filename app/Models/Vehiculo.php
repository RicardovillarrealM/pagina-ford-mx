<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Vehiculo extends Model
{
    use HasFactory;

    protected $table = 'vehiculos';
    protected $primaryKey = 'vehiculo_id';

    protected $fillable = [
        'vehicle_brand_id',
        'vehicle_model_id',
        'vehicle_version_id',
        'year',
        'engine',
        'cylinders',
        'transmission',
        'drive_type',
        'notes',
    ];

    public function brand()
    {
        return $this->belongsTo(VehicleBrand::class, 'vehicle_brand_id');
    }

    public function model()
    {
        return $this->belongsTo(VehicleModel::class, 'vehicle_model_id');
    }

    public function version()
    {
        return $this->belongsTo(VehicleVersion::class, 'vehicle_version_id');
    }

    public function products()
    {
        return $this->belongsToMany(Product::class, 'compatibilidad', 'vehiculo_id', 'producto_id')
                    ->withPivot('note')
                    ->withTimestamps();
    }
}
