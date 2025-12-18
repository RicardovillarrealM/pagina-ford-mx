<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\Pedido;
use Illuminate\Support\Facades\Auth;

class OrderController extends Controller
{
    public function index(Request $request)
    {
        $query = Pedido::query()->with(['user', 'direccion', 'detalles.producto']);

        // Filter by Status
        if ($request->has('status') && $request->status) {
             // Map frontend 'Completado' to 'pagado' if necessary, or just expect correct values
             // The UI filter currently sends specific strings. We'll standardise.
             $status = $request->status;
             if ($status === 'Completado') $status = 'pagado'; // Legacy map
             $query->where('estado', $status);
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
                'client' => $order->direccion ? $order->direccion->nombre_contacto : ($order->user->name ?? 'N/A'),
                'product' => $order->detalles->count() . ' productos', // Simplified for table
                'date' => $order->created_at->format('d M Y'), 
                'total' => '$' . number_format($order->total, 2),
                'status' => $order->estado, // Raw status
                // Full details for modal/view
                'details' => $order->detalles->map(function($d) {
                    return [
                        'producto' => $d->producto->nombre ?? 'Producto eliminado',
                        'cantidad' => $d->cantidad,
                        'precio' => $d->precio_unitario,
                        'total' => $d->cantidad * $d->precio_unitario
                    ];
                }),
                'shipping_address' => $order->direccion,
                'raw_date' => $order->created_at->toISOString(),
                'raw_total' => $order->total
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
            'orders' => $orders, // Paginator object
            'filters' => $request->only(['status', 'date', 'total']),
            'auth' => [
                'user' => Auth::user(),
            ],
            'stats' => $stats
        ]);
    }
    
    public function update(Request $request, $id)
    {
        $pedido = Pedido::findOrFail($id);
        $request->validate([
            'estado' => 'required|in:pendiente,pagado,enviado,cancelado,entregado'
        ]);

        $pedido->update(['estado' => $request->estado]);

        if ($request->wantsJson()) {
            return response()->json([
                'message' => 'Pedido actualizado correctamente',
                'pedido' => $pedido
            ]);
        }

        return back();
    }

}
