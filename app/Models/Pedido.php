<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Pedido extends Model
{
    use SoftDeletes;

    protected $table = 'pedidos';
    protected $primaryKey = 'pedido_id';

    protected $fillable = [
        'user_id',
        'direccion_id',
        'total',
        'estado',
        'stripe_payment_intent_id',
        'stripe_charge_id',
        'tracking_number',
        'courier',
        'guide_url',
        'invoice_url',
        'receipt_url',
        'delivery_type',
        'pickup_token',
        'pickup_data',
        'requiere_factura',
        'rfc',
        'razon_social',
        'regimen_fiscal',
        'uso_cfdi',
        'codigo_postal_fiscal',
    ];

    protected $casts = [
        'pickup_data' => 'array',
        'requiere_factura' => 'boolean',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function direccion(): BelongsTo
    {
        return $this->belongsTo(Direccion::class, 'direccion_id', 'direccion_id');
    }

    public function detalles(): HasMany
    {
        return $this->hasMany(DetallePedido::class, 'pedido_id', 'pedido_id');
    }
}
