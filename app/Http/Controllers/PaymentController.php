<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Stripe\Exception\InvalidRequestException;
use App\Models\Direccion;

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

        // If no addresses, show form
        $direccion = null; 
        
        return inertia('Payment/DeliveryAddress', [
            'initialAddress' => $direccion,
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

        return to_route('checkout.delivery');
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

        // Redirigir al checkout (Stripe)
        return to_route('checkout.delivery');
    }

    public function checkout(Request $request)
    {
        // La moneda por defecto (MXN) se configura globalmente en config/cashier.php

        // Calcular el monto del carrito en servidor: no confiar en el cliente
        $user = $request->user();
        $amountCents = 0;
        // 1) Preferir total calculado en servidor si existe
        if ($user && method_exists($user, 'cartTotalCents')) {
            $amountCents = (int) max(0, (int) $user->cartTotalCents());
        }
        // 2) Si no hay cálculo en servidor aún, calcular desde los items enviados (POST)
        if ($amountCents <= 0) {
            $items = $request->input('items');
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

        // Transferencia bancaria opcional (SPEI en México) controlada por ENV
        $sessionOptions = [
            'success_url' => route('payment.success'),
            'cancel_url' => route('payment.cancel'),
            'payment_method_types' => $methodTypes,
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

        // Crear y redirigir a Stripe Checkout
        return $user->checkoutCharge($amountCents, $description, 1, $sessionOptions);
    }

    public function success()
    {
        return inertia('Payment/Success'); // Asegúrate de crear esta vista en React
    }

    public function cancel()
    {
        return inertia('Payment/Cancel'); // Y esta también
    }
}