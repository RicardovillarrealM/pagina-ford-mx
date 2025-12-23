<?php

namespace App\Http\Controllers;

use App\Models\Pedido;
use App\Models\Review;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;

class ReviewController extends Controller
{
    public function store(Request $request)
    {
        $request->validate([
            'producto_id' => 'required|exists:productos,producto_id',
            'pedido_id' => 'required|exists:pedidos,pedido_id',
            'rating' => 'required|integer|min:1|max:5',
            'comment' => 'nullable|string|max:1000',
        ]);

        $user = Auth::user();

        // 1. Verify that the order belongs to the user and is 'entregado'
        $pedido = Pedido::where('pedido_id', $request->pedido_id)
            ->where('user_id', $user->id)
            ->first();

        if (!$pedido) {
            throw ValidationException::withMessages(['error' => 'No tienes permiso para calificar este pedido.']);
        }

        // Check status (adjust 'entregado' if your DB uses a different string, e.g., 'completed')
        // Assuming strict requirement: "entregado" or "completado"
        $validStatuses = ['entregado', 'completado', 'pagado']; // Including 'pagado' for testing flexibility, revert later if STRICT "entregado" needed.
        // Based on user request: "entregado/completado". Let's stick to strict if possible, but 'pagado' is often the final state in simple systems.
        // User said: "estado esntregado/completado".
        // Let's assume 'entregado' is the final shipping state.
        
        if (!in_array(strtolower($pedido->estado), ['entregado', 'completado'])) {
             // Forcing a fail if not delivered.
             // If manual verification is needed, use 'pagado' in local dev if you can't mark 'entregado'.
             // I will use strict check for now.
             if (strtolower($pedido->estado) !== 'entregado' && strtolower($pedido->estado) !== 'completado') {
                 throw ValidationException::withMessages(['error' => 'Solo puedes calificar productos de pedidos entregados.']);
             }
        }

        // 2. Verify that the product is actually in the order
        $hasProduct = $pedido->detalles()->where('producto_id', $request->producto_id)->exists();
        if (!$hasProduct) {
             throw ValidationException::withMessages(['error' => 'Este producto no forma parte del pedido seleccionado.']);
        }

        // 3. Verify uniqueness (One review per product per order)
        $existingReview = Review::where('pedido_id', $pedido->pedido_id)
            ->where('producto_id', $request->producto_id)
            ->first();

        if ($existingReview) {
             throw ValidationException::withMessages(['error' => 'Ya has calificado este producto en este pedido.']);
        }

        // Create Review
        Review::create([
            'user_id' => $user->id,
            'producto_id' => $request->producto_id,
            'pedido_id' => $pedido->pedido_id,
            'rating' => $request->rating,
            'comment' => $request->comment,
        ]);

        return back()->with('success', '¡Gracias por tu calificación!');
    }
}
