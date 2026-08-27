<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class UserGarage extends Model
{
    use HasFactory;

    protected $table = 'user_garage';
    protected $primaryKey = 'user_garage_id';

    protected $fillable = [
        'user_id',
        'vehiculo_id',
    ];

    public function user()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function vehiculo()
    {
        return $this->belongsTo(Vehiculo::class, 'vehiculo_id', 'vehiculo_id');
    }
}
