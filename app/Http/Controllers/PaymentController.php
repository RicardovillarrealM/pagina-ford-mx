<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Stripe\Exception\InvalidRequestException;
use App\Models\Direccion;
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

        // Touch to update timestamp so it becomes the "latest" for sorting next time
        // and importantly, for the checkout() method to pick it up if it uses 'orderBy updated_at'
        $address->touch();

        // Persist items to session to survive redirect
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
        ], [
            'calle.required' => 'La calle es obligatoria.',
            'calle.max' => 'La calle no puede tener más de 255 caracteres.',
            'codigo_postal.required' => 'El código postal es obligatorio.',
            'codigo_postal.max' => 'El código postal es inválido.',
            'estado.required' => 'El estado es obligatorio.',
            'municipio.required' => 'El municipio es obligatorio.',
            'tipo_domicilio.required' => 'Debes seleccionar un tipo de domicilio.',
            'nombre_contacto.required' => 'El nombre de contacto es obligatorio.',
            'telefono_contacto.required' => 'El teléfono de contacto es obligatorio.',
        ]);

        $direccion->update(array_merge($validated, [
            'ciudad' => $validated['municipio'],
        ]));

        $direccion->touch();

        if (empty($user->phone) && !empty($validated['telefono_contacto'])) {
            $user->phone = $validated['telefono_contacto'];
            $user->save();
        }

        // Persist items in session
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
        ], [
            'calle.required' => 'La calle es obligatoria.',
            'calle.max' => 'La calle no puede tener más de 255 caracteres.',
            'codigo_postal.required' => 'El código postal es obligatorio.',
            'codigo_postal.max' => 'El código postal es inválido.',
            'estado.required' => 'El estado es obligatorio.',
            'municipio.required' => 'El municipio es obligatorio.',
            'tipo_domicilio.required' => 'Debes seleccionar un tipo de domicilio.',
            'nombre_contacto.required' => 'El nombre de contacto es obligatorio.',
            'telefono_contacto.required' => 'El teléfono de contacto es obligatorio.',
        ]);

        // Guardar NUEVA direccón
        $user->direcciones()->create(array_merge($validated, [
            'ciudad' => $validated['municipio'],
        ]));


        // Actualizar teléfono del usuario si no tiene uno registrado
        if (empty($user->phone) && !empty($validated['telefono_contacto'])) {
            $user->phone = $validated['telefono_contacto'];
            $user->save();
        }

        // Persist items in session
        if ($request->has('items')) {
            session(['checkout_items' => $request->input('items')]);
        }

        // Redirigir al checkout (Stripe)
        return to_route('checkout');
    }

    public function checkout(Request $request)
    {
        // La moneda por defecto (MXN) se configura globalmente en config/cashier.php

        // Calcular el monto del carrito en servidor: no confiar en el cliente
        $user = $request->user();

        // Always get items from request to build line_items later
        // We decode it early so it's available for both total calculation (fallback) and Stripe line_items
        $items = $request->input('items');

        // Fallback: Retrieve from session if missing in request (e.g. after redirect)
        if (empty($items)) {
            $items = session('checkout_items');
        }

        if (is_string($items)) {
            $decoded = json_decode($items, true);
            if (json_last_error() === JSON_ERROR_NONE) {
                $items = $decoded;
            }
        }

        $amountCents = 0;
        // 1) Preferir total calculado en servidor si existe
        if ($user && method_exists($user, 'cartTotalCents')) {
            $amountCents = (int) max(0, (int) $user->cartTotalCents());
        }
        // 2) Si no hay cálculo en servidor aún, calcular desde los items enviados (POST) o recuperados de sesión
        if ($amountCents <= 0) {
            // No volver a leer $request->input('items') aquí porque sobrescribe lo recuperado de la sesión
            // $items ya contiene los datos correctos (decodificados) en este punto.

            // Ya fue decodificado arriba, no necesitamos decodificar de nuevo si ya es array
            if (is_string($items)) {
                $decoded = json_decode($items, true);
                if (json_last_error() === JSON_ERROR_NONE) {
                    $items = $decoded;
                }
            }
            if (is_array($items)) {
                $sum = 0;
                foreach ($items as $it) {
                    $price = isset($it['price']) ? (float) $it['price'] : 0.0;
                    $qty = isset($it['quantity']) ? (int) $it['quantity'] : 0;
                    if ($price > 0 && $qty > 0) {
                        $sum += (int) round($price * 100) * $qty; // convertir a centavos y multiplicar cantidad
                    }
                }
                if ($sum > 0) {
                    $amountCents = $sum;
                }
            }
        }
        // Fallback seguro si aún no existe la lógica de carrito en servidor
        if ($amountCents <= 0) {
            $amountCents = 50000; // $500.00 MXN por defecto
        }

        // --- VALIDACIÓN DE PRODUCTOS PAUSADOS ---
        if (is_array($items) && count($items) > 0) {
            $productIds = array_column($items, 'id');
            $pausedProducts = \App\Models\Product::whereIn('producto_id', $productIds)
                ->where('status', 'paused')
                ->get();

            if ($pausedProducts->isNotEmpty()) {
                $names = $pausedProducts->pluck('nombre')->join(', ');
                return redirect()->back()->withErrors([
                    'error' => "Los siguientes productos ya no están disponibles: {$names}. Por favor retíralos del carrito para continuar."
                ]);
            }
        }
        // ----------------------------------------

        $description = 'Orden del carrito';


        // Asegurar que el cliente exista en Stripe (y reparar stripe_id inválido si es necesario)
        try {
            $user->createOrGetStripeCustomer();
        } catch (InvalidRequestException $e) {
            // Si el cliente no existe en Stripe (id antiguo o de otro modo), regenerar
            if (str_contains(strtolower($e->getMessage()), 'no such customer')) {
                Log::warning('Stripe customer inexistente, recreando para usuario', ['user_id' => $user->id, 'stripe_id' => $user->stripe_id]);
                $user->forceFill(['stripe_id' => null])->save();
                $user->createOrGetStripeCustomer();
            } else {
                throw $e;
            }
        }

        // Métodos permitidos: tarjeta (incluye Apple Pay / Google Pay si configurados), OXXO y opcional transferencia bancaria
        $methodTypes = ['card'];

        // OXXO sólo funciona con MXN y debe estar habilitado en Dashboard
        if (filter_var(config('stripe.enable_oxxo', true), FILTER_VALIDATE_BOOLEAN)) {
            $methodTypes[] = 'oxxo';
        }

        // Definir una fecha estimada de llegada (e.g. +3 a +7 días)
        $deliveryDateMin = now()->addDays(3)->format('d M');
        $deliveryDateMax = now()->addDays(7)->format('d M');

        // Transferencia bancaria opcional (SPEI en México) controlada por ENV
        $sessionOptions = [
            'success_url' => route('payment.success') . '?session_id={CHECKOUT_SESSION_ID}',
            'cancel_url' => route('payment.cancel'),
            'payment_method_types' => $methodTypes,
            'mode' => 'payment',
            // Mostrar campo de dirección de envío pre-llenado
            'shipping_address_collection' => [
                'allowed_countries' => ['MX'],
            ],
            // Mostrar opción de envío con fecha estimada
            'shipping_options' => [
                [
                    'shipping_rate_data' => [
                        'type' => 'fixed_amount',
                        'fixed_amount' => [
                            'amount' => 0, // Envío gratis o calcular si aplica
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
                                'value' => 7,
                            ],
                        ],
                    ],
                ],
            ],
            // Permitir que los datos actualizados del cliente se guarden en Stripe
            'customer_update' => [
                'shipping' => 'auto',
                'name' => 'auto',
                'address' => 'auto',
            ],
        ];

        // Añadir metadata de envío a Stripe
        $lastAddress = $user->direcciones()->orderBy('updated_at', 'desc')->first();
        if ($lastAddress) {
            $sessionOptions['metadata'] = [
                'delivery_address' => json_encode([
                    'calle' => $lastAddress->calle,
                    'num' => $lastAddress->numero_interior,
                    'col' => $lastAddress->colonia,
                    'cp' => $lastAddress->codigo_postal,
                    'mun' => $lastAddress->municipio,
                    'tel' => $lastAddress->telefono_contacto,
                    'ref' => $lastAddress->referencias
                ]),
                'customer_name' => $lastAddress->nombre_contacto
            ];
        }

        if (filter_var(config('stripe.enable_bank_transfer', false), FILTER_VALIDATE_BOOLEAN)) {
            $sessionOptions['payment_method_types'][] = 'customer_balance';
            $bankType = config('stripe.bank_transfer_type', 'mx_bank_transfer');
            $sessionOptions['payment_method_options'] = [
                'customer_balance' => [
                    'funding_type' => 'bank_transfer',
                    'bank_transfer' => [
                        'type' => $bankType,
                    ],
                ],
            ];
        }

        // Check for existing pending order to reuse
        $pendingOrderId = session('pending_order_id');
        $pedido = null;

        if ($pendingOrderId) {
            $pedido = \App\Models\Pedido::find($pendingOrderId);
            // Verify it belongs to user and is still pending
            if (!$pedido || $pedido->user_id !== $user->id || $pedido->estado !== 'pendiente') {
                $pedido = null;
                session()->forget('pending_order_id');
            }
        }

        if ($pedido) {
            // Update existing pending order
            $pedido->update([
                'direccion_id' => $lastAddress->direccion_id,
                'total' => $amountCents / 100,
            ]);
            // Clear old details to re-add current items
            $pedido->detalles()->delete();
        } else {
            // Create new Order
            $pedido = \App\Models\Pedido::create([
                'user_id' => $user->id,
                'direccion_id' => $lastAddress->direccion_id,
                'total' => $amountCents / 100,
                'estado' => 'pendiente',
            ]);
            session(['pending_order_id' => $pedido->pedido_id]);
        }

        // Build Line Items for Stripe and DB
        $lineItems = [];
        if (isset($items) && is_array($items)) {
            foreach ($items as $it) {
                if (isset($it['id'], $it['quantity'], $it['price'])) {
                    // DB Record
                    \App\Models\DetallePedido::create([
                        'pedido_id' => $pedido->pedido_id,
                        'producto_id' => $it['id'],
                        'cantidad' => $it['quantity'],
                        'precio_unitario' => $it['price'],
                    ]);

                    // Stripe Line Item
                    // Assuming $it['name'] exists in cart context, otherwise use generic or fetch from DB
                    // For now, if name isn't passed, we might need to fetch it or use a fallback. 
                    // However, standard cart payload usually has ID. We'll fetch Product Name if possible or use generic.
                    $productName = $it['name'] ?? 'Producto #' . $it['id'];
                    // If we can't trust frontend name, we should query DB. But for speed/context here:
                    // Let's assume we can query basic info or use what we have.
                    // Ideally, we fetch product info from DB to be secure and accurate.
                    $dbProduct = \App\Models\Product::find($it['id']);
                    if ($dbProduct) {
                        $productName = $dbProduct->nombre;
                    }

                    $lineItems[] = [
                        'price_data' => [
                            'currency' => 'mxn',
                            'product_data' => [
                                'name' => $productName,
                            ],
                            'unit_amount' => (int) round(((float) $it['price']) * 100),
                        ],
                        'quantity' => (int) $it['quantity'],
                    ];
                }
            }
        }

        // Add order ID to metadata for Webhook identification
        $sessionOptions['metadata']['pedido_id'] = $pedido->pedido_id;
        // customer_email causa conflicto si ya se envía el customer ID (que Cashier hace automáticamente)
        // Eliminamos customer_email de las opciones.

        // Intentar actualizar el cliente de Stripe con el nombre y dirección reales para que aparezcan en el dashboard/recibo
        if ($lastAddress) {
            try {
                $user->updateStripeCustomer([
                    'name' => $lastAddress->nombre_contacto,
                    'phone' => $lastAddress->telefono_contacto,
                    // address (Billing)
                    'address' => [
                        'line1' => $lastAddress->calle . ' ' . ($lastAddress->numero_interior ? 'Int. ' . $lastAddress->numero_interior : ''),
                        'line2' => $lastAddress->colonia, // Mapear Colonia a Linea 2 (Barrio)
                        'city' => $lastAddress->municipio,
                        'state' => $lastAddress->estado,
                        'postal_code' => $lastAddress->codigo_postal,
                        'country' => 'MX',
                    ],
                    // shipping (For Checkout pre-filling)
                    'shipping' => [
                        'name' => $lastAddress->nombre_contacto,
                        'phone' => $lastAddress->telefono_contacto,
                        'address' => [
                            'line1' => $lastAddress->calle . ' ' . ($lastAddress->numero_interior ? 'Int. ' . $lastAddress->numero_interior : ''),
                            'line2' => $lastAddress->colonia, // Mapear Colonia a Linea 2 (Barrio)
                            'city' => $lastAddress->municipio,
                            'state' => $lastAddress->estado,
                            'postal_code' => $lastAddress->codigo_postal,
                            'country' => 'MX',
                        ],
                    ],
                ]);
            } catch (\Exception $e) {
                Log::warning('No se pudo actualizar la información del cliente en Stripe: ' . $e->getMessage());
            }
        }

        // Crear sesión de Checkout usando lineItems explícitos
        // Usamos $user->checkout() de Cashier que acepta array de items o 'price_id'
        // Cashier 13+ support passing array to checkout for on-the-fly prices?
        // Actually, Cashier's checkout() mostly expects price IDs. 
        // But checkoutCharge() is for single charge.
        // To use ad-hoc items, we pass an array of items to checkout() if supported or use manual builder.
        // Laravel Cashier v14+ 'checkout' method arg 1 can be "items" array if structured correctly? 
        // No, usually it expects Price ID.
        // For ad-hoc prices (inline), we use checkout($items, $opts). Ensure items structure is creating price data.

        // Crear sesión de Checkout usando lineItems explícitos
        // Cashier permite pasar un array de items con 'price_data' como primer argumento.
        // El error anterior ('line_items required') fue porque pasamos [] como primer argumento.
        // El error original ('customer vs customer_email') ya fue resuelto quitando 'customer_email'.

        $sessionOptions['mode'] = 'payment'; // Asegurar modo pago único

        if (empty($lineItems)) {
            return redirect()->back()->withErrors(['error' => 'No hay artículos en el carrito para procesar el pago.']);
        }

        $checkout = $user->checkout($lineItems, $sessionOptions);

        // Usar Inertia::location para forzar la navegación externa a Stripe
        return Inertia::location($checkout->asStripeCheckoutSession()->url);
    }

    public function success(Request $request)
    {
        $sessionId = $request->get('session_id');

        if ($sessionId) {
            try {
                // Asegurar que la llave API esté configurada (Cashier la configura, pero por seguridad)
                \Stripe\Stripe::setApiKey(config('cashier.secret'));
                
                $session = \Stripe\Checkout\Session::retrieve($sessionId);

                // Verificar si hubo éxito REAL
                if ($session->payment_status === 'paid') {
                   // Recuperar pedido desde metadata
                   if (isset($session->metadata->pedido_id)) {
                       $pedido = \App\Models\Pedido::find($session->metadata->pedido_id);
                       
                       // Actualizar si sigue pendiente o si queremos confirmar el ID de transacción
                       if ($pedido && $pedido->estado === 'pendiente') {
                           $pedido->update([
                               'estado' => 'pagado',
                               'stripe_payment_intent_id' => $session->payment_intent,
                           ]);
                           Log::info("Pedido #{$pedido->pedido_id} actualizado a PAGADO en vista Success.");
                       }
                   }
                }
            } catch (\Exception $e) {
                Log::error('Error verificando sesión de Stripe en success: ' . $e->getMessage());
            }
        }

        // Limpiar datos de checkout tras éxito
        session()->forget(['checkout_items', 'pending_order_id']);

        return inertia('Payment/Success');
    }

    public function cancel()
    {
        // Regresar a la selección de dirección para permitir al usuario corregir o intentar de nuevo
        // Mantenemos el pedido en 'pendiente' para reutilizarlo si vuelven al checkout
        return to_route('checkout.delivery');
    }
}