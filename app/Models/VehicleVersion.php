<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class VehicleVersion extends Model
{
    protected $fillable = ['vehicle_model_id', 'name'];

    public function model()
    {
        return $this->belongsTo(VehicleModel::class, 'vehicle_model_id');
    }
}
