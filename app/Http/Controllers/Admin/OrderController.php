<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\Pedido;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Barryvdh\DomPDF\Facade\Pdf;
use App\Mail\ShippingLabelSent;

class OrderController extends Controller
{
    public function index(Request $request)
    {
        $query = Pedido::query()->with(['user', 'direccion', 'detalles.producto']);

        // Check if we are in Shipping Section
        $section = $request->input('section');
        $isShipping = $section === 'shipping';

        // Filter by Status
        if ($request->has('status') && $request->status) {
            // Map frontend 'Completado' to 'pagado' if necessary
            $status = $request->status;
            if ($status === 'Completado')
                $status = 'pagado';

            // Logic: In "Orders" view (not shipping), "Pagado" should also show "Enviado"
            // so they don't disappear from the main list when processed.
            if (!$isShipping && $status === 'pagado') {
                $query->whereIn('estado', ['pagado', 'enviado']);
            } else {
                $query->where('estado', $status);
            }
        } elseif ($isShipping) {
            // Default for Shipping section is "Por Enviar" (pagado)
            $query->where('estado', 'pagado');
        }

        // Filter by Date
        if ($request->has('date') && $request->date) {
            $date = $request->date;
            if ($date === 'hoy') {
                $query->whereDate('created_at', now());
            } elseif ($date === 'semana') {
                $query->where('created_at', '>=', now()->subDays(7));
            } elseif ($date === 'mes') {
                $query->where('created_at', '>=', now()->subDays(30));
            }
        }

        // Sort by Total
        if ($request->has('total') && in_array($request->total, ['asc', 'desc'])) {
            $query->orderBy('total', $request->total);
        } else {
            $query->orderBy('created_at', 'desc');
        }

        $orders = $query->paginate(15)->through(function ($order) {
            return [
                'id' => $order->pedido_id, // Raw ID for logic
                'display_id' => '#ORD-' . $order->pedido_id,
                // User logic: prioritize User Name as they are the account holder
                'client' => $order->user ? $order->user->name : ($order->direccion->nombre_contacto ?? 'N/A'),
                'product' => $order->detalles->count() . ' productos', // Simplified for table
                'date' => $order->created_at->format('d M Y'),
                'total' => '$' . number_format($order->total, 2),
                'status' => $order->estado, // Raw status
                // Full details for modal/view
                'details' => $order->detalles->map(function ($d) {
                    return [
                        'producto' => $d->producto->nombre ?? 'Producto eliminado',
                        'cantidad' => $d->cantidad,
                        'precio' => $d->precio_unitario,
                        'total' => $d->cantidad * $d->precio_unitario
                    ];
                }),
                'shipping_address' => $order->direccion,
                'raw_date' => $order->created_at->toISOString(),
                'raw_total' => $order->total,
                'tracking_number' => $order->tracking_number,
                'courier' => $order->courier,
            ];
        });

        // Stats
        $stats = [
            'stock' => \App\Models\Product::sum('stock'),
            'ordersToday' => Pedido::whereDate('created_at', now())->count(),
            'monthlyIncome' => '$' . number_format(Pedido::where('estado', 'pagado')->whereMonth('created_at', now()->month)->sum('total'), 2),
            'newClients' => \App\Models\User::whereMonth('created_at', now()->month)->count(),
        ];

        return Inertia::render('Admin/Orders_Admin', [
            'orders' => $orders, // Paginator object
            'filters' => $request->only(['status', 'date', 'total', 'section']),
            'auth' => [
                'user' => Auth::user(),
            ],
            'stats' => $stats,
            'isShipping' => $isShipping,
        ]);
    }

    public function update(Request $request, $id)
    {
        $pedido = Pedido::findOrFail($id);

        $validated = $request->validate([
            'estado' => 'required|in:pendiente,pagado,procesando,enviado,cancelado,entregado',
            'tracking_number' => 'nullable|string|max:255',
            'courier' => 'nullable|string|max:255',
            'guide_file' => 'nullable|file|mimes:pdf,jpeg,png,jpg|max:5120', // Max 5MB
            'message' => 'nullable|string',
        ]);

        // Manejo de archivo de guía
        if ($request->hasFile('guide_file')) {
            $file = $request->file('guide_file');
            $filename = 'guia-' . $pedido->pedido_id . '-' . uniqid() . '.pdf';
            $path = $file->storeAs('guides', $filename, 'public'); // Store in storage/app/public/guides
            $validated['guide_url'] = '/storage/' . $path; // URL for accessing via web if needed

            // Send Email
            if ($pedido->user || $pedido->direccion) {
                // Get email from User relationship or contact info
                $email = $pedido->user ? $pedido->user->email : null; // Fallback logic could be improved

                if ($email) {
                    // We use the absolute path for the attachment in Mailable
                    $absolutePath = storage_path('app/public/' . $path);
                    try {
                        Mail::to($email)->send(
                            new ShippingLabelSent($pedido, $request->message, $absolutePath)
                        );
                        Log::info("Correo de envío enviado a: $email para pedido #{$pedido->pedido_id}");
                    } catch (\Exception $e) {
                        // Log error but don't fail the request
                        Log::error('Error sending shipping email: ' . $e->getMessage());
                        return back()->withErrors(['message' => 'Error al enviar correo: ' . $e->getMessage()]);
                    }
                } else {
                    Log::warning("No se encontró email para el pedido #{$pedido->pedido_id}");
                    return back()->withErrors(['message' => 'El cliente no tiene un correo electrónico registrado.']);
                }
            }
        }

        // Si se envía información de rastreo o guía, actualizamos estado a enviado automáticamente
        if (($request->filled('tracking_number') || $request->hasFile('guide_file')) && $pedido->estado === 'pagado') {
            $validated['estado'] = 'enviado';
        }

        $pedido->update($validated);

        return back()->with('success', 'Pedido actualizado y notificado correctamente');
    }

    public function generateInvoice($id)
    {
        $pedido = Pedido::with(['user', 'direccion', 'detalles.producto'])->findOrFail($id);

        // Ensure DomPDF is loaded
        $pdf = Pdf::loadView('invoices.order', ['order' => $pedido]);

        return $pdf->download('recibo-compra-' . $pedido->pedido_id . '.pdf');
    }
}
