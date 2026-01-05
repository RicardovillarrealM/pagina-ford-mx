<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Brand extends Model
{
    use HasFactory;

    protected $table = 'marcas';
    protected $primaryKey = 'marca_id';

    protected $fillable = ['nombre'];

    public function models()
    {
        return $this->hasMany(CarModel::class, 'marca_id', 'marca_id');
    }
}
