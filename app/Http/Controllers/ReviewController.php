<?php

namespace App\Http\Controllers;

use App\Models\Pedido;
use App\Models\Review;
use App\Services\ProfanityFilter;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;

class ReviewController extends Controller
{
    public function store(Request $request, ProfanityFilter $profanityFilter)
    {
        $request->validate([
            'producto_id' => 'required|exists:productos,producto_id',
            'pedido_id' => 'required|exists:pedidos,pedido_id',
            'rating' => 'required|integer|min:1|max:5',
            'comment' => 'nullable|string|max:1000',
            'images.*' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:2048', // Max 2MB per image
            'images' => 'array|max:5', // Max 5 images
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

        // 3. Check if review exists (Update logic)
        $review = Review::where('pedido_id', $pedido->pedido_id)
            ->where('producto_id', $request->producto_id)
            ->first();

        // Profanity Filter
        $comment = $request->comment;
        if ($comment) {
            $comment = $profanityFilter->filter($comment);
        }

        // Image Handling
        $currentImages = $review ? ($review->images ?? []) : [];
        $keepImages = $request->input('keep_images', []); // Images to keep (URLs/paths)
        
        // Filter current images to only keep those requested
        $finalImages = array_values(array_intersect($currentImages, $keepImages));

        // Add new images
        if ($request->hasFile('images')) {
            foreach ($request->file('images') as $image) {
                $path = $image->store('reviews', 'public');
                $finalImages[] = $path;
            }
        }
        
        // Limit to 5 images total
        $finalImages = array_slice($finalImages, 0, 5);

        if ($review) {
            // Update existing review
            $review->update([
                'rating' => $request->rating,
                'comment' => $comment,
                'images' => $finalImages,
            ]);
            $message = '¡Tu calificación ha sido actualizada!';
        } else {
            // Create new review
            Review::create([
                'user_id' => $user->id,
                'producto_id' => $request->producto_id,
                'pedido_id' => $pedido->pedido_id,
                'rating' => $request->rating,
                'comment' => $comment,
                'images' => $finalImages,
            ]);
            $message = '¡Gracias por tu calificación!';
        }

        return back()->with('success', $message);
    }



    public function destroy(Review $review)
    {
        if ($review->user_id !== Auth::id()) {
            abort(403, 'No tienes permiso para eliminar esta reseña.');
        }

        $review->delete();

        return back()->with('success', 'Reseña eliminada correctamente.');
    }
}
