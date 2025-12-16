<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Direccion extends Model
{
    use HasFactory;

    protected $table = 'direcciones';
    protected $primaryKey = 'direccion_id';

    protected $fillable = [
        'user_id',
        'calle',
        'numero_interior',
        'colonia',
        'municipio',
        'estado',
        'ciudad',
        'codigo_postal',
        'referencias',
        'tipo_domicilio',
        'nombre_contacto',
        'telefono_contacto'
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
