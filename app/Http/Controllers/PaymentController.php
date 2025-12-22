<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Stripe\Exception\InvalidRequestException;
use App\Models\Direccion;
use App\Models\Pedido;
use App\Models\Product;
use App\Models\DetallePedido;
use Inertia\Inertia;

class PaymentController extends Controller
{
    public function delivery(Request $request)
    {
        $user = $request->user();

        // If 'new' param is present, force show the form
        if ($request->query('new')) {
            return inertia('Payment/DeliveryAddress', [
                'initialAddress' => null,
                'hasSavedAddresses' => $user->direcciones()->exists(),
            ]);
        }

        // Check for saved addresses
        $addresses = $user->direcciones()->orderBy('updated_at', 'desc')->get();

        if ($addresses->isNotEmpty()) {
            return inertia('Payment/SelectAddress', [
                'addresses' => $addresses
            ]);
        }

        // No saved addresses, default to form
        return inertia('Payment/DeliveryAddress', [
            'initialAddress' => null,
            'hasSavedAddresses' => false,
        ]);
    }

    public function useAddress(Request $request, $id)
    {
        $user = $request->user();
        $address = $user->direcciones()->findOrFail($id);

        $address->touch();

        if ($request->has('items')) {
            session(['checkout_items' => $request->input('items')]);
        }

        return to_route('checkout');
    }

    public function editAddress(Request $request, $id)
    {
        $user = $request->user();
        $direccion = $user->direcciones()->findOrFail($id);

        return inertia('Payment/DeliveryAddress', [
            'initialAddress' => $direccion,
            'hasSavedAddresses' => $user->direcciones()->exists(),
            'isEditing' => true,
        ]);
    }

    public function updateAddress(Request $request, $id)
    {
        $user = $request->user();
        $direccion = $user->direcciones()->findOrFail($id);

        $validated = $request->validate([
            'calle' => 'required|string|max:255',
            'numero_interior' => 'nullable|string|max:50',
            'codigo_postal' => 'required|string|max:10',
            'estado' => 'required|string|max:100',
            'municipio' => 'required|string|max:100',
            'colonia' => 'nullable|string|max:100',
            'referencias' => 'nullable|string',
            'tipo_domicilio' => 'required|in:residencial,laboral',
            'nombre_contacto' => 'required|string|max:255',
            'telefono_contacto' => 'required|string|max:20',
        ]);

        $direccion->update(array_merge($validated, [
            'ciudad' => $validated['municipio'],
        ]));

        $direccion->touch();

        if (empty($user->phone) && !empty($validated['telefono_contacto'])) {
            $user->phone = $validated['telefono_contacto'];
            $user->save();
        }

        if ($request->has('items')) {
            session(['checkout_items' => $request->input('items')]);
        }

        return to_route('checkout');
    }

    public function saveDelivery(Request $request)
    {
        $user = $request->user();

        $validated = $request->validate([
            'calle' => 'required|string|max:255',
            'numero_interior' => 'nullable|string|max:50',
            'codigo_postal' => 'required|string|max:10',
            'estado' => 'required|string|max:100',
            'municipio' => 'required|string|max:100',
            'colonia' => 'nullable|string|max:100',
            'referencias' => 'nullable|string',
            'tipo_domicilio' => 'required|in:residencial,laboral',
            'nombre_contacto' => 'required|string|max:255',
            'telefono_contacto' => 'required|string|max:20',
        ]);

        $user->direcciones()->create(array_merge($validated, [
            'ciudad' => $validated['municipio'],
        ]));

        if (empty($user->phone) && !empty($validated['telefono_contacto'])) {
            $user->phone = $validated['telefono_contacto'];
            $user->save();
        }

        if ($request->has('items')) {
            session(['checkout_items' => $request->input('items')]);
        }

        return to_route('checkout');
    }

    public function checkout(Request $request)
    {
        $user = $request->user();
        $items = $request->input('items') ?? session('checkout_items');

        if (is_string($items)) {
            $items = json_decode($items, true);
        }

        // Validación de productos pausados
        if (is_array($items) && count($items) > 0) {
            $productIds = array_column($items, 'id');
            $pausedProducts = Product::whereIn('producto_id', $productIds)
                ->where('status', 'paused')
                ->get();

            if ($pausedProducts->isNotEmpty()) {
                $names = $pausedProducts->pluck('nombre')->join(', ');
                return redirect()->back()->withErrors([
                    'error' => "Los siguientes productos ya no están disponibles: {$names}."
                ]);
            }
        }

        // Asegurar cliente en Stripe
        try {
            $user->createOrGetStripeCustomer();
        } catch (InvalidRequestException $e) {
            if (str_contains(strtolower($e->getMessage()), 'no such customer')) {
                $user->forceFill(['stripe_id' => null])->save();
                $user->createOrGetStripeCustomer();
            } else {
                throw $e;
            }
        }

        $lastAddress = $user->direcciones()->orderBy('updated_at', 'desc')->first();
        
        // Manejo de Pedido
        $pendingOrderId = session('pending_order_id');
        $pedido = Pedido::where('pedido_id', $pendingOrderId)
                        ->where('user_id', $user->id)
                        ->where('estado', 'pendiente')
                        ->first();

        if ($pedido) {
            $pedido->update(['direccion_id' => $lastAddress->direccion_id]);
            $pedido->detalles()->delete();
        } else {
            $pedido = Pedido::create([
                'user_id' => $user->id,
                'direccion_id' => $lastAddress->direccion_id,
                'total' => 0, // Se actualizará con los items
                'estado' => 'pendiente',
            ]);
            session(['pending_order_id' => $pedido->pedido_id]);
        }

        $lineItems = [];
        $totalSum = 0;

        foreach ($items as $it) {
            $dbProduct = Product::find($it['id']);
            $price = (float)($it['price'] ?? 0);
            $qty = (int)($it['quantity'] ?? 0);

            if ($dbProduct && $qty > 0) {
                DetallePedido::create([
                    'pedido_id' => $pedido->pedido_id,
                    'producto_id' => $dbProduct->producto_id,
                    'cantidad' => $qty,
                    'precio_unitario' => $price,
                ]);

                $lineItems[] = [
                    'price_data' => [
                        'currency' => 'mxn',
                        'product_data' => ['name' => $dbProduct->nombre],
                        'unit_amount' => (int) round($price * 100),
                    ],
                    'quantity' => $qty,
                ];
                $totalSum += ($price * $qty);
            }
        }

        $pedido->update(['total' => $totalSum]);

        // Actualizar cliente en Stripe con la dirección seleccionada
        if ($user->hasStripeId()) {
            $stripeAddress = [
                'line1' => $lastAddress->calle . ' ' . $lastAddress->numero_interior,
                'line2' => $lastAddress->colonia,
                'city' => $lastAddress->ciudad ?? $lastAddress->municipio,
                'state' => $lastAddress->estado,
                'postal_code' => $lastAddress->codigo_postal,
                'country' => 'MX',
            ];

            $user->updateStripeCustomer([
                'name' => $lastAddress->nombre_contacto,
                'phone' => $lastAddress->telefono_contacto ?? $user->phone,
                'address' => $stripeAddress,
                'shipping' => [
                    'name' => $lastAddress->nombre_contacto,
                    'phone' => $lastAddress->telefono_contacto ?? $user->phone,
                    'address' => $stripeAddress,
                ],
                'preferred_locales' => ['es-MX'],
            ]);
        }

        $checkout = $user->checkout($lineItems, [
            'success_url' => route('payment.success') . '?session_id={CHECKOUT_SESSION_ID}',
            'cancel_url' => route('payment.cancel'),
            'metadata' => ['pedido_id' => $pedido->pedido_id],
            'locale' => 'es',
            'shipping_address_collection' => ['allowed_countries' => ['MX']],
            'shipping_options' => [
                [
                    'shipping_rate_data' => [
                        'type' => 'fixed_amount',
                        'fixed_amount' => [
                            'amount' => 0,
                            'currency' => 'mxn',
                        ],
                        'display_name' => 'Envío Estándar',
                        'delivery_estimate' => [
                            'minimum' => [
                                'unit' => 'business_day',
                                'value' => 3,
                            ],
                            'maximum' => [
                                'unit' => 'business_day',
                                'value' => 5,
                            ],
                        ],
                    ],
                ],
            ],
            'invoice_creation' => [
                'enabled' => true,
            ],
        ]);

        return Inertia::location($checkout->asStripeCheckoutSession()->url);
    }

    public function success(Request $request)
    {
        $sessionId = $request->get('session_id');

        if ($sessionId) {
            try {
                \Stripe\Stripe::setApiKey(config('cashier.secret'));
                $session = \Stripe\Checkout\Session::retrieve($sessionId);

                if ($session->payment_status === 'paid') {
                    $pedidoId = $session->metadata->pedido_id ?? session('pending_order_id');
                    $pedido = Pedido::find($pedidoId);

                    if ($pedido && $pedido->estado === 'pendiente') {
                        $invoiceUrl = null;
                        $receiptUrl = null;
                        
                        if ($session->invoice) {
                            try {
                                $invoice = \Stripe\Invoice::retrieve($session->invoice);
                                $invoiceUrl = $invoice->hosted_invoice_url ?? $invoice->invoice_pdf;
                            } catch (\Exception $e) {
                                Log::error('Error recuperando factura: ' . $e->getMessage());
                            }
                        }

                        if ($session->payment_intent) {
                            try {
                                $paymentIntent = \Stripe\PaymentIntent::retrieve($session->payment_intent);
                                $receiptUrl = $paymentIntent->latest_charge 
                                    ? \Stripe\Charge::retrieve($paymentIntent->latest_charge)->receipt_url 
                                    : null;
                            } catch (\Exception $e) {
                                Log::error('Error recuperando recibo: ' . $e->getMessage());
                            }
                        }

                        $pedido->update([
                            'estado' => 'pagado',
                            'stripe_payment_intent_id' => $session->payment_intent,
                            'invoice_url' => $invoiceUrl,
                            'receipt_url' => $receiptUrl,
                        ]);
                        Log::info("Pedido #{$pedido->pedido_id} PAGADO verificado por Stripe.");
                        
                        // Retornamos el pedido actualizado para que Success.tsx pueda redirigir
                        session()->forget(['checkout_items', 'pending_order_id']);
                        return inertia('Payment/Success', ['order' => $pedido]);
                    }
                     // Si el pedido ya estaba pagado, intentamos recuperarlo para redirigir
                    if ($pedido && $pedido->estado === 'pagado') {
                         session()->forget(['checkout_items', 'pending_order_id']);
                         return inertia('Payment/Success', ['order' => $pedido]);
                    }
                }
            } catch (\Exception $e) {
                Log::error('Error verificando pago: ' . $e->getMessage());
            }
        }

        session()->forget(['checkout_items', 'pending_order_id']);
        return inertia('Payment/Success');
    }

    public function cancel()
    {
        return to_route('checkout.delivery');
    }
}