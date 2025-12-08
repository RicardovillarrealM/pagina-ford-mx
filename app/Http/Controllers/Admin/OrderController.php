<?php
namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order; // Asegúrate de tener tu modelo Order
use Illuminate\Support\Facades\Auth;
use Illuminate\Http\Request;
use Inertia\Inertia;

class OrderController extends Controller
{
    // Aceptar el objeto Request como parámetro
    public function index(Request $request)
    {
        // 1. Obtener y validar los filtros
        $statusFilter = $request->get('status');
        $dateFilter = $request->get('date');

        // 2. Inicializar la consulta
        $query = Order::select('pedido_id', 'user_id', 'total', 'estado', 'created_at')
            ->orderByDesc('created_at');
        // 3. Aplicar Filtro por Estado (Status)
        $query->when($statusFilter, function ($q, $status) {
            // Asume que el campo 'status' en la DB almacena el estado en minúsculas (ej: 'pendiente')
            return $q->where('status', $status);
        });

        // 4. Aplicar Filtro por Fecha (Date)
        $query->when($dateFilter, function ($q, $date) {
            // Se usa Carbon para obtener las fechas de inicio
            $today = now()->toDateString();
            
            if ($date === 'hoy') {
                return $q->whereDate('created_at', $today);
            }
            if ($date === 'semana') {
                return $q->where('created_at', '>=', now()->subDays(7));
            }
            if ($date === 'mes') {
                return $q->where('created_at', '>=', now()->subDays(30));
            }
            return $q;
        });

        // 5. Ejecutar la consulta
        $orders = $query->with('user')->get()->map(function (Order $order) {
            $clientName = $order->user ? $order->user->name : 'N/A';
             // ... (Tu lógica de mapeo/formato de pedidos)
            $productDetail = "Ver detalles"; 

            return [
                'id' => '#ORD-' . $order->pedido_id, // Usamos pedido_id
                'client' => $clientName, // Nombre del cliente de la tabla users
                'product' => $productDetail, // O ajusta esto a tu lógica real de productos
                'date' => $order->created_at->format('d M Y'), 
                'total' => '$' . number_format($order->total, 0, ',', '.'), // Usamos 'total'
                'status' => ucfirst($order->estado), // Usamos 'estado'
            ];
        });

        // 6. Pasar los filtros actuales de vuelta a Inertia para mantener la selección en el select
        return Inertia::render('Admin/Orders_Admin', [
            'auth' => [
                'user' => Auth::user(),
            ],
            'orders' => $orders,
            'stats' => [],
            // Devolver los filtros actuales para que React sepa qué valor está seleccionado
            'filters' => [
                'status' => $statusFilter ?? '',
                'date' => $dateFilter ?? '',
            ],
        ]);
    }
}
