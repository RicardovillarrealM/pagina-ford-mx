<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Symfony\Component\HttpFoundation\Response;

class StripeWebhookController extends Controller
{
    public function handle(Request $request): Response
    {
        $payload = $request->getContent();
        $sigHeader = $request->header('Stripe-Signature');
        $secret = config('services.stripe.webhook_secret');

        if (!$secret) {
            return response('Webhook secret not configured', 401);
        }

        try {
            $event = \Stripe\Webhook::constructEvent($payload, $sigHeader, $secret);
        } catch (\UnexpectedValueException $e) {
            return response('Invalid payload', 400);
        } catch (\Stripe\Exception\SignatureVerificationException $e) {
            return response('Invalid signature', 400);
        }

        $type = is_array($event) ? ($event['type'] ?? '') : $event->type;

        switch ($type) {
            case 'checkout.session.completed':
                $session = $event->data->object;
                if (isset($session->metadata->pedido_id)) {
                    $pedidoId = $session->metadata->pedido_id;
                    $pedido = \App\Models\Pedido::find($pedidoId);
                    if ($pedido) {
                        $pedido->update([
                            'estado' => 'pagado',
                            'stripe_payment_intent_id' => $session->payment_intent ?? null,
                        ]);

                        // Descontar stock
                        foreach ($pedido->detalles as $detalle) {
                            if ($detalle->producto) {
                                $detalle->producto->decrement('stock', $detalle->cantidad);
                            }
                        }

                        Log::info("Pedido #{$pedidoId} marcado como PAGADO (Activo) y stock descontado.");
                    }
                }
                break;

            case 'payment_intent.succeeded':
                $paymentIntent = $event->data->object;
                Log::info('Stripe: payment_intent.succeeded', ['id' => $paymentIntent->id]);

                // Fallback: Si usamos PaymentIntent directo en el futuro o si metadata viaja aquí
                if (isset($paymentIntent->metadata->pedido_id)) {
                    $pedidoId = $paymentIntent->metadata->pedido_id;
                    $pedido = \App\Models\Pedido::find($pedidoId);
                    if ($pedido && $pedido->estado === 'pendiente') {
                        $pedido->update(['estado' => 'pagado', 'stripe_payment_intent_id' => $paymentIntent->id]);

                        // Descontar stock
                        foreach ($pedido->detalles as $detalle) {
                            if ($detalle->producto) {
                                $detalle->producto->decrement('stock', $detalle->cantidad);
                            }
                        }

                        Log::info("Pedido #{$pedidoId} actualizado a PAGADO via PaymentIntent y stock descontado.");
                    }
                }
                break;

            case 'payment_intent.payment_failed':
                Log::warning('Stripe: payment_intent.payment_failed', ['event' => $event]);
                $paymentIntent = $event->data->object;
                if (isset($paymentIntent->metadata->pedido_id)) {
                    $pedido = \App\Models\Pedido::find($paymentIntent->metadata->pedido_id);
                    if ($pedido)
                        $pedido->update(['estado' => 'cancelado']);
                }
                break;

            case 'charge.succeeded':
                // Generalmente redundante si usamos checkout.session o payment_intent
                Log::info('Stripe: charge.succeeded');
                break;
            default:
                Log::debug('Stripe: evento recibido', ['type' => $type]);
        }

        return response('ok', 200);
    }
}
