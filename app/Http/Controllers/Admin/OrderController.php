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
use Illuminate\Support\Facades\DB;
use Barryvdh\DomPDF\Facade\Pdf;
use App\Mail\ShippingLabelSent;
use Carbon\Carbon;

class OrderController extends Controller
{
    public function index(Request $request)
    {
        $query = Pedido::query()->with(['user', 'direccion', 'detalles.producto']);

        // 1. Identificar Sección (Lógica de feat)
        $section = $request->input('section');
        $isShipping = $section === 'shipping';

        // 2. Filtrado por Estado (Unificación de criterios)
        if ($request->has('status') && $request->status && $request->status !== 'all') {
            $status = $request->status;

            // Mapeo de 'Completado' a 'pagado' (Lógica de feat)
            if ($status === 'Completado') {
                $status = 'pagado';
            }

            if ($status === 'eliminado') {
                $query->onlyTrashed();
            } elseif (!$isShipping && $status === 'pagado') {
                // En vista general, "Pagado" incluye "Enviado" para no desaparecer de la lista
                $query->whereIn('estado', ['pagado', 'enviado']);
            } else {
                $query->where('estado', $status);
            }
        } elseif ($isShipping) {
            // Por defecto en sección envíos mostrar solo pagados (por enviar)
            $query->where('estado', 'pagado');
        }

        // 3. Filtro por Fecha (Lógica de develop)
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

        $query->orderBy('created_at', 'desc');

        // 4. Ordenamiento
        $sort = $request->get('sort', 'newest');
        $query->orderBy('pedido_id', $sort === 'oldest' ? 'asc' : 'desc');

        $orders = $query->paginate(15)->through(function ($order) {
            return [
                'id' => $order->pedido_id,
                'display_id' => '#ORD-' . $order->pedido_id,
                'client' => $order->user ? $order->user->name : ($order->direccion->nombre_contacto ?? 'N/A'),
                'product' => $order->detalles->sum('cantidad') . ' pzs',
                'date' => $order->created_at->format('d M Y'),
                'total' => '$' . number_format($order->total, 2),
                'status' => $order->estado,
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
                'deleted_at' => $order->deleted_at,
                'delivery_type' => $order->delivery_type,
                'pickup_data' => $order->pickup_data,
                'requiere_factura' => (bool) $order->requiere_factura,
                'rfc' => $order->rfc,
                'razon_social' => $order->razon_social,
                'regimen_fiscal' => $order->regimen_fiscal,
                'uso_cfdi' => $order->uso_cfdi,
                'codigo_postal_fiscal' => $order->codigo_postal_fiscal,
            ];
        });

        // Stats
        $stats = [
            'stock' => \App\Models\Product::sum('stock'),
            'ordersToday' => Pedido::whereDate('created_at', now())->count(),
            'monthlyIncome' => '$' . number_format(Pedido::where('estado', 'pagado')->whereMonth('created_at', now()->month)->sum('total'), 2),
            'weeklyIncome' => '$' . number_format(Pedido::where('estado', 'pagado')->where('created_at', '>=', now()->subDays(7))->sum('total'), 2),
        ];

        return Inertia::render('Admin/Orders_Admin', [
            'orders' => $orders,
            'filters' => $request->only(['status', 'date', 'sort', 'section', 'chart_period']),
            'auth' => [
                'user' => Auth::user(),
            ],
            'isShipping' => $isShipping,
            // Carga diferida de estadísticas para optimizar performance
            'stats' => fn() => $this->getStats()
        ]);
    }

    private function getStats()
    {
        $request = request();
        $now = now();
        $startOfMonth = $now->copy()->startOfMonth();
        $endOfMonth = $now->copy()->endOfMonth();
        $startOfLastMonth = $now->copy()->subMonth()->startOfMonth();
        $endOfLastMonth = $now->copy()->subMonth()->endOfMonth();

        // Métricas Clave
        $incomeCurrent = Pedido::where('estado', 'pagado')->whereBetween('created_at', [$startOfMonth, $endOfMonth])->sum('total');
        $incomeLast = Pedido::where('estado', 'pagado')->whereBetween('created_at', [$startOfLastMonth, $endOfLastMonth])->sum('total');
        $incomeGrowth = $incomeLast > 0 ? (($incomeCurrent - $incomeLast) / $incomeLast) * 100 : 0;

        $ordersCurrent = Pedido::whereBetween('created_at', [$startOfMonth, $endOfMonth])->count();
        $ordersLast = Pedido::whereBetween('created_at', [$startOfLastMonth, $endOfLastMonth])->count();
        $ordersGrowth = $ordersLast > 0 ? (($ordersCurrent - $ordersLast) / $ordersLast) * 100 : 0;

        $pendingCount = Pedido::whereIn('estado', ['pagado', 'procesando'])->count();

        // Configuración de Gráfica (Lógica de develop)
        $period = $request->get('chart_period', 'week');
        $startDate = now()->subDays(7);
        $endDate = now();
        $groupBy = 'day';

        if ($period === 'month') {
            $startDate = now()->subDays(30);
        } elseif ($period === 'year') {
            $startDate = now()->subYear();
            $groupBy = 'month';
        }

        $chartData = [];
        if ($groupBy === 'day') {
            $periodObj = new \DatePeriod($startDate, new \DateInterval('P1D'), $endDate);
            foreach ($periodObj as $date) {
                $val = Pedido::where('estado', 'pagado')->whereDate('created_at', $date)->sum('total');
                $chartData[] = [
                    'name' => $date->format('d M'),
                    'fullDate' => $date->format('d M Y'),
                    'value' => (float) $val
                ];
            }
        }

        $categoryData = DB::table('pedido_detalles')
            ->join('productos', 'pedido_detalles.producto_id', '=', 'productos.producto_id')
            ->join('categorias', 'productos.categoria_id', '=', 'categorias.categoria_id')
            ->select('categorias.nombre as name', DB::raw('sum(pedido_detalles.cantidad * pedido_detalles.precio_unitario) as value'))
            ->groupBy('categorias.categoria_id', 'categorias.nombre')
            ->orderByDesc('value')
            ->limit(4)
            ->get();

        return [
            'income' => ['value' => $incomeCurrent, 'growth' => round($incomeGrowth, 1), 'label' => 'Ingresos Totales'],
            'orders' => ['value' => $ordersCurrent, 'growth' => round($ordersGrowth, 1), 'label' => 'Total de Pedidos'],
            'pending' => ['value' => $pendingCount, 'label' => 'Pedidos Pendientes'],
            'ready_to_ship' => $readyToShip = Pedido::where('estado', 'pagado')->count(),
            'shipped_count' => $shippedCount = Pedido::where('estado', 'enviado')->count(),
            'shipping_efficiency' => ($readyToShip + $shippedCount) > 0
                ? round(($shippedCount / ($readyToShip + $shippedCount)) * 100)
                : 100,
            'chartData' => $chartData,
            'categoryData' => $categoryData
        ];
    }

    public function update(Request $request, $id)
    {
        $pedido = Pedido::findOrFail($id);

        $validated = $request->validate([
            'estado' => 'required|in:pendiente,pagado,procesando,enviado,cancelado,entregado,en_camino',
            'tracking_number' => 'required|string|max:255',
            'courier' => 'required|string|max:255',
            'guide_file' => 'required|file|mimes:pdf|max:5120',
            'message' => 'required|string|max:5000',
        ]);

        $file = $request->file('guide_file');
        $filename = 'guia-' . $pedido->pedido_id . '-' . uniqid() . '.pdf';
        $path = $file->storeAs('guides', $filename, 'public');
        $validated['guide_url'] = '/storage/' . $path;
        $validated['estado'] = 'enviado';
        $pedido->update($validated);

        $email = $pedido->user()->value('email');
        if (!$email) {
            Storage::disk('public')->delete($path);
            $pedido->update(['guide_url' => null, 'estado' => 'pagado']);

            return back()->withErrors([
                'guide_file' => 'El cliente no tiene un correo registrado en su cuenta.',
            ]);
        }

        $absolutePath = storage_path('app/public/' . $path);
        try {
            Mail::to($email)->send(
                new ShippingLabelSent($pedido, $validated['message'], $absolutePath)
            );
            Log::info('Guía enviada por correo', [
                'pedido_id' => $pedido->pedido_id,
                'email' => $email,
            ]);
        } catch (\Exception $e) {
            Log::error('Error enviando guía por correo', [
                'pedido_id' => $pedido->pedido_id,
                'email' => $email,
                'error' => $e->getMessage(),
            ]);

            Storage::disk('public')->delete($path);
            $pedido->update(['guide_url' => null, 'estado' => 'pagado']);

            return back()->withErrors([
                'guide_file' => 'La guía se guardó, pero no pudo enviarse por correo. Intenta nuevamente.',
            ]);
        }

        return back()->with('success', 'Pedido actualizado correctamente.');
    }

    public function generateInvoice($id)
    {
        $pedido = Pedido::with(['user', 'direccion', 'detalles.producto'])->findOrFail($id);
        $pdf = Pdf::loadView('invoices.order', ['order' => $pedido]);
        return $pdf->download('recibo-compra-' . $pedido->pedido_id . '.pdf');
    }

    public function updateAddress(Request $request, $id)
    {
        $pedido = Pedido::findOrFail($id);
        $direccion = $pedido->direccion;

        if (!$direccion) {
            return back()->withErrors(['address' => 'No hay dirección asociada.']);
        }

        $validated = $request->validate([
            'nombre_contacto' => 'required|string|max:255',
            'telefono_contacto' => 'required|string|max:20',
            'calle' => 'required|string|max:255',
            'numero_interior' => 'nullable|string|max:50',
            'colonia' => 'nullable|string|max:100',
            'municipio' => 'nullable|string|max:100',
            'estado' => 'required|string|max:100',
            'codigo_postal' => 'required|string|max:10',
            'referencias' => 'nullable|string'
        ]);

        $direccion->update($validated);

        return back()->with('success', 'Dirección actualizada.');
    }

    public function destroy($id)
    {
        $pedido = Pedido::findOrFail($id);
        $pedido->delete();
        return back()->with('success', 'Pedido eliminado correctamente.');
    }

    public function restore($id)
    {
        $pedido = Pedido::withTrashed()->findOrFail($id);
        $pedido->restore();
        return back()->with('success', 'Pedido restaurado correctamente.');
    }
    public function pickupIndex(Request $request)
    {
        // Eager load details, product and user for pending pickup orders
        $pendingPickups = Pedido::where('delivery_type', 'pickup')
            ->where('estado', 'pagado')
            ->with(['detalles.producto', 'user'])
            ->orderBy('created_at', 'asc') // Los primeros en comprar se preparan primero
            ->get()
            ->map(function ($p) {
                return [
                    'id' => $p->pedido_id,
                    'customer_name' => $p->pickup_data['nombre_contacto'] ?? $p->user->name ?? 'Cliente',
                    'customer_phone' => $p->pickup_data['telefono_contacto'] ?? $p->user->phone ?? 'Sin teléfono',
                    'customer_email' => $p->user->email ?? '',
                    'status' => $p->estado,
                    'total' => (float) $p->total,
                    'created_at' => $p->created_at->format('d/m/Y h:i A'),
                    'created_at_raw' => $p->created_at->toISOString(),
                    'pickup_token' => $p->pickup_token,
                    'items' => $p->detalles->map(function ($d) {
                        return [
                            'name' => $d->producto_nombre ?? $d->producto->nombre ?? 'Producto',
                            'sku' => $d->producto->sku ?? 'S/N',
                            'quantity' => $d->cantidad,
                            'price' => (float) $d->precio_unitario,
                            'image' => $d->producto->imagen_url ?? null,
                        ];
                    }),
                ];
            });

        $deliveredPickups = Pedido::where('delivery_type', 'pickup')
            ->where('estado', 'entregado')
            ->with(['detalles.producto', 'user'])
            ->orderBy('updated_at', 'desc')
            ->limit(30)
            ->get()
            ->map(function ($p) {
                return [
                    'id' => $p->pedido_id,
                    'customer_name' => $p->pickup_data['nombre_contacto'] ?? $p->user->name ?? 'Cliente',
                    'customer_phone' => $p->pickup_data['telefono_contacto'] ?? $p->user->phone ?? 'Sin teléfono',
                    'status' => $p->estado,
                    'total' => (float) $p->total,
                    'delivered_at' => $p->updated_at->format('d/m/Y h:i A'),
                    'pickup_token' => $p->pickup_token,
                    'items_count' => $p->detalles->sum('cantidad'),
                    'items' => $p->detalles->map(function ($d) {
                        return [
                            'name' => $d->producto_nombre ?? $d->producto->nombre ?? 'Producto',
                            'sku' => $d->producto->sku ?? 'S/N',
                            'quantity' => $d->cantidad,
                            'price' => (float) $d->precio_unitario,
                        ];
                    }),
                ];
            });

        return Inertia::render('Admin/PickupVerification', [
            'pendingPickups' => $pendingPickups,
            'deliveredPickups' => $deliveredPickups,
        ]);
    }

    public function verifyPickup(Request $request, $id)
    {
        $pedido = Pedido::findOrFail($id);

        $request->validate([
            'pickup_token' => 'required|string'
        ]);

        // Comparación insensible a mayúsculas y espacios
        if (strtoupper(trim($pedido->pickup_token)) !== strtoupper(trim($request->pickup_token))) {
            return back()->withErrors(['pickup_token' => 'El código de recolección no coincide con este pedido.']);
        }

        $pedido->update(['estado' => 'entregado']);

        $customer = $pedido->pickup_data['nombre_contacto'] ?? $pedido->user->name ?? 'el cliente';
        return back()->with('success', "¡Pedido #{$pedido->pedido_id} entregado con éxito a {$customer}!");
    }

    public function lookupToken(Request $request)
    {
        $request->validate([
            'pickup_token' => 'required|string'
        ]);

        $token = strtoupper(trim($request->pickup_token));

        $pedido = Pedido::whereRaw('UPPER(pickup_token) = ?', [$token])
            ->with(['detalles.producto', 'user'])
            ->first();

        if (!$pedido) {
            return back()->withErrors(['pickup_token' => 'Código no encontrado en el sistema.']);
        }

        if ($pedido->delivery_type !== 'pickup') {
            return back()->withErrors(['pickup_token' => 'Este pedido no es para recolección en tienda.']);
        }

        return back()->with('success', "Pedido #{$pedido->pedido_id} localizado.");
    }

    public function verifyToken(Request $request)
    {
        $request->validate([
            'pickup_token' => 'required|string'
        ]);

        $token = strtoupper(trim($request->pickup_token));

        $pedido = Pedido::whereRaw('UPPER(pickup_token) = ?', [$token])
            ->where('delivery_type', 'pickup')
            ->first();

        if (!$pedido) {
            return back()->withErrors(['pickup_token' => 'Código de recolección no encontrado en el sistema.']);
        }

        if ($pedido->estado === 'entregado') {
            return back()->withErrors(['pickup_token' => "El pedido #{$pedido->pedido_id} ya fue entregado anteriormente."]);
        }

        if ($pedido->estado !== 'pagado') {
            return back()->withErrors(['pickup_token' => "El pedido #{$pedido->pedido_id} no está pagado (Estado: {$pedido->estado})."]);
        }

        $pedido->update(['estado' => 'entregado']);

        $customer = $pedido->pickup_data['nombre_contacto'] ?? $pedido->user->name ?? 'el cliente';
        return back()->with('success', "¡Entrega confirmada para {$customer}! Pedido #{$pedido->pedido_id} marcado como entregado.");
    }
}
