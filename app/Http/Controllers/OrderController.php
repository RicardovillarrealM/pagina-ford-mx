<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use App\Models\Pedido;
use Barryvdh\DomPDF\Facade\Pdf;

class OrderController extends Controller
{
    public function index()
    {
        $user = Auth::user();

        // Eager load details and products for list view (optimized)
        // Order by latest first
        $orders = $user->pedidos()
            ->with(['detalles.producto', 'direccion'])
            ->orderBy('pedido_id', 'desc')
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

        // Fetch user's reviews for this order
        $reviews = \App\Models\Review::where('pedido_id', $order->pedido_id)
            ->where('user_id', $user->id)
            ->get()
            ->keyBy('producto_id');

        // Attach review to each product detail
        $order->detalles->each(function ($detalle) use ($reviews) {
            $detalle->user_review = $reviews->get($detalle->producto_id);
        });

        return Inertia::render('Orders/Show', [
            'order' => $order
        ]);
    }

    public function ticket($id)
    {
        $user = Auth::user();

        $order = $user->pedidos()
            ->where('pedido_id', $id)
            ->with(['user', 'direccion', 'detalles.producto'])
            ->firstOrFail();

        if ($order->receipt_url) {
            return redirect()->away($order->receipt_url);
        }

        if ($order->invoice_url) {
            return redirect()->away($order->invoice_url);
        }

        $pdf = Pdf::loadView('invoices.order', ['order' => $order]);
        return $pdf->stream('ticket-compra-' . $order->pedido_id . '.pdf');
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
