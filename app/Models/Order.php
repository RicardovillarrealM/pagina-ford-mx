<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Order extends Model
{
    public function user()
    {
        // Asume que la clave externa es 'user_id'
        return $this->belongsTo(\App\Models\User::class, 'user_id'); 
    }
}

