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
}
