<?php

namespace App\Http\Controllers;

use App\Models\Product;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ProductPublicController extends Controller
{
    /**
     * Mostrar la ficha pública del producto.
     */
    public function show($product)
    {
        $p = Product::find($product);

        if (!$p) {
            return abort(404);
        }

        // Asegurar que las rutas de imagen sean URLs públicas
        $images = [];
        if (is_array($p->imagenes)) {
            foreach ($p->imagenes as $img) {
                if (!$img)
                    continue;
                // Si la ruta ya tiene http(s) devolver tal cual
                if (str_starts_with($img, 'http://') || str_starts_with($img, 'https://')) {
                    $images[] = $img;
                } else {
                    $images[] = asset('storage/' . $img);
                }
            }
        } elseif ($p->imagen_url) {
            $images[] = asset('storage/' . $p->imagen_url);
        }

        $canReview = false;
        $userReview = null;
        $relatedPedidoId = null;

        if (\Illuminate\Support\Facades\Auth::check()) {
            $userId = \Illuminate\Support\Facades\Auth::id();
            
            // Check for delivered order
            $latestOrder = \App\Models\Pedido::where('user_id', $userId)
                ->whereIn('estado', ['entregado', 'completado', 'pagado'])
                ->whereHas('detalles', function ($query) use ($p) {
                    $query->where('producto_id', $p->producto_id);
                })
                ->latest()
                ->first();

            if ($latestOrder) {
                $hasPurchased = true;
                $relatedPedidoId = $latestOrder->pedido_id;
            } else {
                $hasPurchased = false;
            }

            // Check if already reviewed
            $userReviewModel = $p->reviews()->where('user_id', $userId)->first();
            
            $canReview = $hasPurchased;

            if ($userReviewModel) {
                 $userReview = [
                    'id' => $userReviewModel->id,
                    'rating' => $userReviewModel->rating,
                    'comment' => $userReviewModel->comment,
                    'images' => $userReviewModel->images ?? [],
                 ];
                 // Ensure we use the pedido_id from the review if it exists, to match logic
                 $relatedPedidoId = $userReviewModel->pedido_id; 
            }
        }

        return Inertia::render('Seleccion_de_producto', [
            'product' => [
                'producto_id' => $p->producto_id,
                'nombre' => $p->nombre,
                'partNumber' => $p->sku,
                'price' => $p->precio,
                'stock' => (int) $p->stock,
                'descripcion' => $p->descripcion,
                'images' => $images,
                'compatibilidad' => $p->compatibilidad ?? [],
                'atributos' => $p->atributos ?? [],
                'marca_producto' => $p->marca_producto,
                'status' => $p->status,
                'average_rating' => $p->reviews()->avg('rating') ?? 0,
                'reviews_count' => $p->reviews()->count(),
                'reviews' => $p->reviews()->with('user:id,name')->latest()->take(5)->get()->map(function($review) {
                    return [
                        'id' => $review->id,
                        'user_name' => $review->user->name,
                        'rating' => $review->rating,
                        'comment' => $review->comment,
                        'date' => $review->created_at->diffForHumans(),
                        'images' => $review->images ?? [],
                    ];
                }),
                'can_review' => $canReview,
                'user_review' => $userReview,
                'related_pedido_id' => $relatedPedidoId,
            ],
        ]);
    }
}
