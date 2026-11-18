<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Stripe\Exception\InvalidRequestException;
use App\Models\Direccion;
use App\Models\Pedido;
use App\Models\Product;
use App\Models\DetallePedido;
use App\Models\PostalCode;
use Illuminate\Validation\ValidationException;
use Illuminate\Support\Facades\Http;
use Inertia\Inertia;

class PaymentController extends Controller
{
    private function validateAndCanonicalizePostalAddress(array &$validated): void
    {
        $postalCode = PostalCode::where('d_codigo', $validated['codigo_postal'])->first();

        if (!$postalCode) {
            $external = Http::timeout(8)->get(
                'https://cp.terio.dev/v1/codigos-postales/' . $validated['codigo_postal']
            );
            $places = $external->ok() ? $external->json('datos', []) : [];

            if (empty($places)) {
                throw ValidationException::withMessages([
                    'codigo_postal' => 'El código postal no existe en nuestro catálogo.',
                ]);
            }

            $first = $places[0];
            $validated['estado'] = $first['estado'] ?? '';
            $validated['municipio'] = $first['municipio'] ?? '';
            $validated['ciudad'] = $first['municipio'] ?? '';
            return;
        }

        $validated['estado'] = $postalCode->d_estado;
        $validated['municipio'] = $postalCode->d_mnpio;
        $validated['ciudad'] = $postalCode->d_mnpio;
    }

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

        session([
            'delivery_type' => 'delivery',
        ]);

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

        $this->validateAndCanonicalizePostalAddress($validated);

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

        return to_route('checkout.delivery');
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

        $this->validateAndCanonicalizePostalAddress($validated);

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

        return to_route('checkout.delivery');
    }

    public function savePickup(Request $request)
    {
        $validated = $request->validate([
            'nombre_contacto' => 'required|string|max:255',
            'telefono_contacto' => 'required|string|max:20',
        ]);

        session([
            'delivery_type' => 'pickup',
            'pickup_data' => $validated,
        ]);

        if ($request->has('items')) {
            Log::info('SavePickup Items received:', ['items' => $request->input('items')]);
            session(['checkout_items' => $request->input('items')]);
        } else {
            Log::warning('SavePickup: No items in request');
        }

        return to_route('checkout');
    }

    public function checkout(Request $request)
    {
        $user = $request->user();
        $items = $request->input('items') ?? session('checkout_items');
        $deliveryType = session('delivery_type', 'delivery');
        $pickupData = session('pickup_data', []);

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

        $lastAddress = null;
        if ($deliveryType === 'delivery') {
            $lastAddress = $user->direcciones()->orderBy('updated_at', 'desc')->first();
            if (!$lastAddress) {
                return to_route('checkout.delivery');
            }
        }

        // Manejo de Pedido
        $pendingOrderId = session('pending_order_id');
        $pedido = Pedido::where('pedido_id', $pendingOrderId)
            ->where('user_id', $user->id)
            ->where('estado', 'pendiente')
            ->first();

        // Datos comunes para el pedido
        $orderData = [
            'user_id' => $user->id,
            'estado' => 'pendiente',
            'delivery_type' => $deliveryType,
            'requiere_factura' => false,
            'rfc' => null,
            'razon_social' => null,
            'regimen_fiscal' => null,
            'uso_cfdi' => null,
            'codigo_postal_fiscal' => null,
        ];

        if ($deliveryType === 'pickup') {
            $orderData['direccion_id'] = null;
            $orderData['pickup_data'] = $pickupData;
            // Generar token único si no existe
            if (!$pedido || !$pedido->pickup_token) {
                $orderData['pickup_token'] = strtoupper(\Illuminate\Support\Str::random(6));
            }
        } else {
            $orderData['direccion_id'] = $lastAddress->direccion_id;
            // Limpiar datos de pickup si cambió a delivery
            $orderData['pickup_token'] = null;
            $orderData['pickup_data'] = null;
        }

        if ($pedido) {
            $pedido->update($orderData);
            $pedido->detalles()->delete();
        } else {
            // Inicializar total en 0
            $orderData['total'] = 0;
            // Si es pickup generar token aquí también si es create
            if ($deliveryType === 'pickup') {
                $orderData['pickup_token'] = strtoupper(\Illuminate\Support\Str::random(6));
            }
            $pedido = Pedido::create($orderData);
            session(['pending_order_id' => $pedido->pedido_id]);
        }

        $lineItems = [];
        $totalSum = 0;

        foreach ($items as $it) {
            $dbProduct = Product::find($it['id']);
            $price = (float) ($it['price'] ?? 0);
            $qty = (int) ($it['quantity'] ?? 0);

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

        $branding = [
            'button_color' => '#DF0A22',
        ];

        try {
            $logoPath = public_path('motorcraft-vector-logo.png');
            $iconPath = public_path('stripe-icon-full.png');

            $stripeSecret = config('cashier.secret') ?? env('STRIPE_SECRET');
            $cacheKeyLogo = 'stripe_logo_file_id_' . substr(md5($stripeSecret), 0, 8);
            $cacheKeyIcon = 'stripe_icon_file_id_' . substr(md5($stripeSecret), 0, 8);

            $logoId = \Illuminate\Support\Facades\Cache::remember($cacheKeyLogo, 86400 * 30, function () use ($logoPath) {
                if (file_exists($logoPath)) {
                    $file = \Stripe\File::create([
                        'purpose' => 'business_logo',
                        'file' => fopen($logoPath, 'r'),
                    ]);
                    return $file->id;
                }
                return null;
            });

            $iconId = \Illuminate\Support\Facades\Cache::remember($cacheKeyIcon, 86400 * 30, function () use ($iconPath) {
                if (file_exists($iconPath)) {
                    $file = \Stripe\File::create([
                        'purpose' => 'business_icon',
                        'file' => fopen($iconPath, 'r'),
                    ]);
                    return $file->id;
                }
                return null;
            });

            if ($logoId) {
                $branding['logo'] = [
                    'type' => 'file',
                    'file' => $logoId,
                ];
            }
            if ($iconId) {
                $branding['icon'] = [
                    'type' => 'file',
                    'file' => $iconId,
                ];
            }
        } catch (\Exception $e) {
            \Illuminate\Support\Facades\Log::warning('Could not load Stripe branding settings: ' . $e->getMessage());
        }

        $stripeParams = [
            'success_url' => route('payment.success') . '?session_id={CHECKOUT_SESSION_ID}',
            'cancel_url' => route('payment.cancel'),
            'metadata' => ['pedido_id' => $pedido->pedido_id],
            'branding_settings' => $branding,
        ];

        if ($deliveryType === 'delivery') {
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
                    'email' => $user->email, // Sync current email
                    'phone' => $lastAddress->telefono_contacto ?? $user->phone,
                    'address' => $stripeAddress,
                    'preferred_locales' => ['es-MX'],
                ]);
            }

            $stripeParams['shipping_address_collection'] = ['allowed_countries' => ['MX']];
            $stripeParams['shipping_options'] = [
                [
                    'shipping_rate_data' => [
                        'type' => 'fixed_amount',
                        'fixed_amount' => [
                            'amount' => 0,
                            'currency' => 'mxn',
                        ],
                        'display_name' => 'Envío Estándar',
                        'delivery_estimate' => [
                            'minimum' => ['unit' => 'business_day', 'value' => 3],
                            'maximum' => ['unit' => 'business_day', 'value' => 5],
                        ],
                    ],
                ],
            ];
        } else {
            // Pickup: No address collection, no shipping options
            // Do not include shipping_address_collection
            $stripeParams['shipping_options'] = [];

            // Add a line item for Pickup to make the summary look complete (Products + Method)
            $lineItems[] = [
                'price_data' => [
                    'currency' => 'mxn',
                    'product_data' => [
                        'name' => 'Recoger en Tienda',
                        'description' => 'Agencia Ford Zapata - Av. Sor Juana Inés de la Cruz 234',
                    ],
                    'unit_amount' => 0,
                ],
                'quantity' => 1,
            ];

            // Update customer name to match Pickup Contact
            if ($user->hasStripeId() && !empty($pickupData['nombre_contacto'])) {
                $user->updateStripeCustomer([
                    'name' => $pickupData['nombre_contacto'],
                    'email' => $user->email, // Sync current email
                    'phone' => $pickupData['telefono_contacto'] ?? $user->phone,
                    // We do NOT set address here to avoid confusing Stripe or user
                    'preferred_locales' => ['es-MX'],
                ]);
            }
        }

        if (empty($lineItems)) {
            Log::error('Checkout Line Items Empty', ['items_raw' => $items, 'user_id' => $user->id]);
            return redirect()->route('cart.index')->withErrors(['error' => 'No se pudieron procesar los artículos de tu carrito. Intenta de nuevo.']);
        }

        $checkout = $user->checkout($lineItems, $stripeParams);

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
                        // Descontar stock
                        foreach ($pedido->detalles as $detalle) {
                            if ($detalle->producto) {
                                $detalle->producto->decrement('stock', $detalle->cantidad);
                            }
                        }

                        Log::info("Pedido #{$pedido->pedido_id} PAGADO verificado por Stripe.");

                        // Retornamos el pedido actualizado para que Success.tsx pueda redirigir
                        session()->forget(['checkout_items', 'pending_order_id', 'requiere_factura', 'billing_data']);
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

        if (isset($pedido)) {
            Log::info('Success Page Order Data:', [
                'id' => $pedido->pedido_id,
                'delivery_type' => $pedido->delivery_type,
                'pickup_token' => $pedido->pickup_token ?? 'NULL',
                'status' => $pedido->estado
            ]);
        } else {
            Log::warning('Success Page: No Order Found', ['session_id' => $sessionId]);
        }

        session()->forget(['checkout_items', 'pending_order_id']);

        return inertia('Payment/Success', [
            'order' => isset($pedido) ? [
                'pedido_id' => $pedido->pedido_id,
                'delivery_type' => $pedido->delivery_type,
                'pickup_token' => $pedido->pickup_token,
            ] : null
        ]);
    }

    public function cancel()
    {
        return to_route('checkout.delivery');
    }
}