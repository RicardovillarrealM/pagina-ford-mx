<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PostalCode extends Model
{
    protected $table = 'postal_codes_mx';
    public $timestamps = false;
    protected $guarded = [];
}
