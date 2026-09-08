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
        // Solo mostrar productos activos
        $p = Product::where('producto_id', $product)
            ->where('status', 'active')
            ->with(['vehicles.brand', 'vehicles.model', 'vehicles.version'])
            ->first();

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
                $relatedPedidoId = $userReviewModel->pedido_id;
            }
        }

        // Formatear atributos JSON a una estructura de array compatible con el frontend
        $atributosParsed = [];
        $atributosRaw = $p->atributos;
        if (is_string($atributosRaw)) {
            $atributosRaw = json_decode($atributosRaw, true);
        }
        if (is_array($atributosRaw)) {
            // Verificar si es un array asociativo (clave => valor) o una lista secuencial
            $isAssoc = false;
            foreach (array_keys($atributosRaw) as $k) {
                if (!is_int($k)) {
                    $isAssoc = true;
                    break;
                }
            }

            if ($isAssoc) {
                foreach ($atributosRaw as $key => $value) {
                    $friendlyName = str_replace('_', ' ', $key);
                    $friendlyName = ucwords($friendlyName);
                    $atributosParsed[] = [
                        'nombre' => $friendlyName,
                        'valor' => (string)$value,
                    ];
                }
            } else {
                foreach ($atributosRaw as $item) {
                    if (is_array($item)) {
                        $atributosParsed[] = [
                            'nombre' => $item['nombre'] ?? $item['name'] ?? '',
                            'valor' => $item['valor'] ?? $item['value'] ?? '',
                        ];
                    } elseif (is_string($item)) {
                        $atributosParsed[] = $item;
                    }
                }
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
                'compatibilidad' => $p->vehicles->isNotEmpty() 
                    ? $p->vehicles->groupBy(function($v) {
                        return $v->brand->name . '|' . $v->model->name . '|' . ($v->version ? $v->version->name : '');
                      })->map(function($group) {
                        $first = $group->first();
                        return [
                            'marca' => $first->brand->name,
                            'modelo' => $first->model->name,
                            'version' => $first->version ? $first->version->name : null,
                            'anios' => $group->map(fn($v) => (string)$v->year)->unique()->values()->all()
                        ];
                      })->values()->all()
                    : ($p->compatibilidad ?? []),
                'atributos' => $atributosParsed,
                'marca_producto' => $p->marca_producto,
                'status' => $p->status,
                'average_rating' => $p->reviews()->avg('rating') ?? 0,
                'reviews_count' => $p->reviews()->count(),
                'reviews' => $p->reviews()->with('user:id,name')->latest()->take(5)->get()->map(function ($review) {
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

    /**
     * API para autocompletado de búsqueda (JSON).
     */
    public function search(Request $request)
    {
        $query = $request->get('q');

        if (!$query) {
            return response()->json([]);
        }

        $rawQuery = trim($query);
        $cleanQuery = str_replace(['á', 'é', 'í', 'ó', 'ú'], ['a', 'e', 'i', 'o', 'u'], mb_strtolower($rawQuery));

        $terms = array_unique(array_filter([
            $rawQuery,
            $cleanQuery,
            (str_ends_with(strtolower($rawQuery), 's') && strlen($rawQuery) > 3) ? substr($rawQuery, 0, -1) : null,
            (str_ends_with(strtolower($rawQuery), 'es') && strlen($rawQuery) > 4) ? substr($rawQuery, 0, -2) : null,
        ]));

        $products = Product::where('status', 'active')
            ->where(function ($q) use ($terms) {
                foreach ($terms as $term) {
                    $q->orWhere('nombre', 'like', '%' . $term . '%')
                      ->orWhere('sku', 'like', '%' . $term . '%');
                }
            })
            ->limit(10)
            ->get(['producto_id', 'nombre', 'sku', 'imagen_url', 'precio']);

        // Mapear para asegurar URL de imagen correcta
        $results = $products->map(function ($p) {
            $img = $p->imagen_url
                ? (str_starts_with($p->imagen_url, 'http') ? $p->imagen_url : asset('storage/' . $p->imagen_url))
                : 'https://via.placeholder.com/60';

            return [
                'id' => $p->producto_id,
                'title' => $p->nombre, // DummyJSON usa 'title'
                'sku' => $p->sku,
                'price' => $p->precio,
                'thumbnail' => $img, // DummyJSON usa 'thumbnail'
            ];
        });

        return response()->json(['products' => $results]);
    }
}

