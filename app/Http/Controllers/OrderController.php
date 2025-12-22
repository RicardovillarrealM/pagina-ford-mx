<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use App\Models\Pedido;

class OrderController extends Controller
{
    public function index()
    {
        $user = Auth::user();

        // Eager load details and products for list view (optimized)
        // Order by latest first
        $orders = $user->pedidos()
            ->with(['detalles.producto', 'direccion'])
            ->whereNotIn('estado', ['pendiente', 'cancelado']) // Solo mostrar pedidos procesados
            ->orderBy('created_at', 'desc')
            ->get();

        return Inertia::render('Orders/Index', [
            'orders' => $orders
        ]);
    }

    public function show($id)
    {
        $user = Auth::user();

        $order = $user->pedidos()
            ->where('pedido_id', $id)
            ->with(['detalles.producto', 'direccion'])
            ->firstOrFail();

        return Inertia::render('Orders/Show', [
            'order' => $order
        ]);
    }

    public function checkStatus(Request $request)
    {
        $request->validate([
            'order_id' => 'required|string',
        ]);

        $order = Pedido::where('pedido_id', $request->order_id)
            ->where('user_id', Auth::id()) // Only allow own orders
            ->first();

        if (!$order) {
            return response()->json(['error' => 'No encontramos ningún pedido con ese ID en tu cuenta.'], 404);
        }

        return response()->json([
            'status' => $order->estado,
            'date' => $order->created_at->format('d/m/Y'),
            'total' => $order->total
        ]);
    }
}
