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
        'year',
        'brand',
        'model',
        'version',
    ];

    public function user()
    {
        return $this->belongsTo(User::class, 'user_id');
    }
}

