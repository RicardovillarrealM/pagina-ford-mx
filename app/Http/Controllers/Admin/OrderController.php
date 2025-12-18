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
        if ($request->has('status') && $request->status && $request->status !== 'all') {
             $query->where('estado', $request->status);
        }

        // Filter by Date (Legacy simplified logic, kept if needed, but UI might prioritize status/sort)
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

        // Sort by ID (Newest/Oldest)
        $sort = $request->get('sort', 'newest'); // default newest
        if ($sort === 'oldest') {
            $query->orderBy('pedido_id', 'asc');
        } else {
            $query->orderBy('pedido_id', 'desc');
        }

        $orders = $query->paginate(15)->through(function ($order) {
            return [
                'id' => $order->pedido_id, // Raw ID for logic
                'display_id' => '#ORD-' . $order->pedido_id,
                'client' => $order->user ? $order->user->name : ($order->direccion->nombre_contacto ?? 'N/A'),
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

        return Inertia::render('Admin/Orders_Admin', [
            'orders' => $orders, // Paginator object
            'filters' => $request->only(['status', 'date', 'sort']),
            'auth' => [
                'user' => Auth::user(),
            ],
            // Use closure for partial reloads performance (stats won't recalc on filter change)
            'stats' => fn() => $this->getStats()
        ]);
    }

    private function getStats()
    {
        $request = request(); // Capture request inside closure/helper
        
        // 1. Key Metrics (Cards)
        $now = now();
        $startOfMonth = $now->copy()->startOfMonth();
        $endOfMonth = $now->copy()->endOfMonth();
        $startOfLastMonth = $now->copy()->subMonth()->startOfMonth();
        $endOfLastMonth = $now->copy()->subMonth()->endOfMonth();

        // Income
        $incomeCurrent = Pedido::where('estado', 'pagado')->whereBetween('created_at', [$startOfMonth, $endOfMonth])->sum('total');
        $incomeLast = Pedido::where('estado', 'pagado')->whereBetween('created_at', [$startOfLastMonth, $endOfLastMonth])->sum('total');
        $incomeGrowth = $incomeLast > 0 ? (($incomeCurrent - $incomeLast) / $incomeLast) * 100 : 0;

        // Orders
        $ordersCurrent = Pedido::whereBetween('created_at', [$startOfMonth, $endOfMonth])->count();
        $ordersLast = Pedido::whereBetween('created_at', [$startOfLastMonth, $endOfLastMonth])->count();
        $ordersGrowth = $ordersLast > 0 ? (($ordersCurrent - $ordersLast) / $ordersLast) * 100 : 0;

        // Pending
        // Pending (Attention Needed: Pagado & Procesando)
        $pendingCount = Pedido::whereIn('estado', ['pagado', 'procesando'])->count();

        // 2. Chart Data: Dynamic Ranges
        $period = $request->get('chart_period', 'week');
        $customStart = $request->get('chart_start');
        $customEnd = $request->get('chart_end');
        
        $startDate = now()->subDays(7);
        $endDate = now();
        $groupBy = 'day';

        if ($period === 'month') {
            $startDate = now()->subDays(30);
        } elseif ($period === 'quarter') {
            $startDate = now()->subMonths(3);
            $groupBy = 'week'; // Optional: could stay daily but might differ
        } elseif ($period === 'semester') {
            $startDate = now()->subMonths(6);
            $groupBy = 'month';
        } elseif ($period === 'year') {
            $startDate = now()->subYear();
            $groupBy = 'month';
        } elseif ($period === 'custom' && $customStart && $customEnd) {
            $startDate = \Carbon\Carbon::parse($customStart);
            $endDate = \Carbon\Carbon::parse($customEnd)->endOfDay();
            // Auto-granularity
            $diffInDays = $startDate->diffInDays($endDate);
            if ($diffInDays > 90) $groupBy = 'month';
        }

        $chartData = [];
        
        if ($groupBy === 'day') {
            // Fill gaps for days
            $periodObj = new \DatePeriod($startDate, new \DateInterval('P1D'), $endDate);
            foreach ($periodObj as $date) {
                $val = Pedido::where('estado', 'pagado')
                    ->whereDate('created_at', $date)
                    ->sum('total');
                    
                $chartData[] = [
                    'name' => $date->format('d M'), // 18 Dic
                    'fullDate' => $date->format('d M Y'),
                    'value' => (float) $val
                ];
            }
        } elseif ($groupBy === 'month') {
            // Fill gaps for months
            $periodObj = new \DatePeriod($startDate->startOfMonth(), new \DateInterval('P1M'), $endDate);
            foreach ($periodObj as $date) {
                // Query entire month
                $val = Pedido::where('estado', 'pagado')
                    ->whereYear('created_at', $date->year)
                    ->whereMonth('created_at', $date->month)
                    ->sum('total');

                $chartData[] = [
                    'name' => $date->format('M Y'), // Dic 2025
                    'fullDate' => $date->format('F Y'),
                    'value' => (float) $val
                ];
            }
        } else {
             // Fallback/Simple Week logic (just show daily for now to be safe on simple impl)
             // or specialized logic. Let's stick to daily for < 90 days.
             // If manual 'quarter' was requested, let's do daily to show detail or weeks?
             // Let's do daily for Quarter (90 points is fine for Recharts).
             $periodObj = new \DatePeriod($startDate, new \DateInterval('P1D'), $endDate);
             foreach ($periodObj as $date) {
                $val = Pedido::where('estado', 'pagado')
                    ->whereDate('created_at', $date)
                    ->sum('total');
                $chartData[] = [
                    'name' => $date->format('d M'),
                    'fullDate' => $date->format('d M Y'),
                    'value' => (float) $val
                ];
            }
        }

        // 3. Category Data (Top Categories by Revenue)
        $categoryData = \Illuminate\Support\Facades\DB::table('detalles_pedido')
            ->join('productos', 'detalles_pedido.producto_id', '=', 'productos.producto_id')
            ->join('categorias', 'productos.categoria_id', '=', 'categorias.categoria_id')
            ->select('categorias.nombre as name', \Illuminate\Support\Facades\DB::raw('sum(detalles_pedido.cantidad * detalles_pedido.precio_unitario) as value'))
            ->groupBy('categorias.categoria_id', 'categorias.nombre')
            ->orderByDesc('value')
            ->limit(4)
            ->get();

        return [
            'income' => [
                'value' => $incomeCurrent,
                'growth' => round($incomeGrowth, 1),
                'label' => 'Ingresos Totales'
            ],
            'orders' => [
                'value' => $ordersCurrent,
                'growth' => round($ordersGrowth, 1),
                'label' => 'Total de Pedidos'
            ],
            'pending' => [
                'value' => $pendingCount,
                'label' => 'Pedidos Pendientes'
            ],
            'period' => $period, // Return current period helper
            'chartData' => $chartData,
            'categoryData' => $categoryData
        ];
    }
    
    public function update(Request $request, $id)
    {
        $pedido = Pedido::findOrFail($id);
        $request->validate([
            'estado' => 'required|in:pendiente,pagado,enviado,cancelado,entregado,procesando,en_camino'
        ]);
        
        $pedido->update(['estado' => $request->estado]);
        
        return back();
    }

    public function updateAddress(Request $request, $id)
    {
        $pedido = Pedido::findOrFail($id);
        $direccion = $pedido->direccion; // BelongsTo relationship

        if (!$direccion) {
            return back()->withErrors(['address' => 'No se encontró una dirección asociada a este pedido.']);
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

        return back()->with('success', 'Información de envío actualizada correctamente.');
    }
}
