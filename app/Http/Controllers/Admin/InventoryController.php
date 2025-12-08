<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Auth;
use App\Models\Category;
use App\Models\Product;

class InventoryController extends Controller
{
    public function index(Request $request)
    {
        // Pasar datos mínimos: usuario autenticado y categorías (si se necesitan)
        $categories = Category::all(['categoria_id', 'nombre']);

        // Buscar productos según query y categoría (si se proveen)
        $productsQuery = Product::with('category');

        if ($request->filled('q')) {
            $q = $request->input('q');
            $productsQuery->where(function ($qr) use ($q) {
                $qr->where('nombre', 'like', "%{$q}%")->orWhere('sku', 'like', "%{$q}%");
            });
        }

        if ($request->filled('category') && $request->input('category') !== 'Todas las Categorias') {
            $catName = $request->input('category');
            $productsQuery->whereHas('category', function ($qc) use ($catName) {
                $qc->where('nombre', $catName);
            });
        }

        $products = $productsQuery->orderBy('nombre')->get();

        // Mapear los productos a un payload ligero para la vista
        $payload = $products->map(function ($p) {
            return [
                'id' => $p->producto_id,
                'nombre' => $p->nombre,
                // --- INICIO DE LA RESOLUCIÓN DEL CONFLICTO ---
                // Se conservan los cambios de tu rama (Manage-products)
                // porque necesitas estos datos extra para poder editar el producto.
                'precio' => '$' . number_format($p->precio, 0, '.', ','),
                'precio_raw' => isset($p->precio) ? (float) $p->precio : null,
                'stock' => (int) ($p->stock ?? 0),
                'codigo' => $p->sku ?? '',
                'categoria' => $p->category ? $p->category->nombre : '',
                // Campos adicionales necesarios para edición
                'descripcion' => $p->descripcion ?? '',
                'compatibilidad' => $p->compatibilidad ?? [],
                'atributos' => $p->atributos ?? [],
                'imagenes' => $p->imagenes ?? [],
                'imagen_url' => $p->image_url ?? $p->imagen_url ?? null,
                // --- FIN DE LA RESOLUCIÓN ---
            ];
        });

        return Inertia::render('Admin/Inventory/Index', [
            'auth' => [
                'user' => Auth::user(),
            ],
            'categories' => $categories,
            'products' => $payload->all(),
            'filters' => [
                'q' => $request->input('q', ''),
                'category' => $request->input('category', 'Todas las Categorias'),
            ],
        ]);
    }
}
