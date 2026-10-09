<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage; // Importar la fachada Storage
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class ProductController extends Controller
{
    /**
     * Muestra la vista de listado y el botón para crear un nuevo producto.
     */
    public function index(Request $request)
    {
        // 1. Obtener contadores para el Dashboard (Rápido y eficiente)
        $totalProducts = Product::withTrashed()->count();
        $activeProducts = Product::where('status', 'active')->whereNull('deleted_at')->count();
        $pausedProducts = Product::where('status', 'paused')->whereNull('deleted_at')->count();
        $deletedProducts = Product::onlyTrashed()->count();

        // 2. Construir query con filtros dinámicos
        $query = Product::withTrashed()->with('category');

        if ($request->filled('q')) {
            $q = $request->input('q');
            $query->where(function ($qr) use ($q) {
                $qr->where('nombre', 'like', "%{$q}%")
                   ->orWhere('sku', 'like', "%{$q}%");
            });
        }

        if ($request->filled('category') && $request->input('category') !== 'all') {
            $categoryName = $request->input('category');
            $query->whereHas('category', function ($qc) use ($categoryName) {
                $qc->where('nombre', $categoryName);
            });
        }

        if ($request->filled('status')) {
            $status = $request->input('status');
            if ($status === 'deleted') {
                $query->onlyTrashed();
            } else {
                $query->whereNull('deleted_at');
                if ($status !== 'all') {
                    $query->where('status', $status);
                }
            }
        } else {
            $query->whereNull('deleted_at');
        }

        // 3. Paginación de 50 en 50
        $paginatedProducts = $query->orderBy('nombre')->paginate(50)->withQueryString();

        // Mapear elementos paginados
        $paginatedProducts->getCollection()->transform(function ($product) {
            $product->image_url = $product->imagen_url; // accessor

            $product->gallery_urls = collect($product->imagenes ?? [])->map(function ($path) {
                if (str_starts_with($path, 'http://') || str_starts_with($path, 'https://')) {
                    return $path;
                }
                return asset('storage/' . $path);
            })->values()->all();

            $product->atributos = $product->atributos ?? [];
            $product->compatibilidad = $product->compatibilidad ?? [];

            return $product;
        });

        $categories = Category::all();

        $lastSyncInfo = \Illuminate\Support\Facades\Cache::get('last_stock_sync_info', function () {
            return [
                'synced_at' => null,
                'synced_at_formatted' => null,
                'total_products' => Product::count(),
                'with_stock' => Product::where('stock', '>', 0)->count(),
                'zero_stock' => Product::where('stock', '<=', 0)->count(),
                'total_units' => (int) Product::sum('stock'),
                'server_file_exists' => file_exists(base_path('Inventario_diario.xls')) || file_exists(storage_path('app/Inventario_diario.xls')),
            ];
        });

        if ($lastSyncInfo) {
            $lastSyncInfo['server_file_exists'] = file_exists(base_path('Inventario_diario.xls')) || file_exists(storage_path('app/Inventario_diario.xls'));
        }

        return Inertia::render('Admin/Products/Index', [
            'products' => $paginatedProducts,
            'categories' => $categories,
            'stats' => [
                'total' => $totalProducts,
                'active' => $activeProducts,
                'paused' => $pausedProducts,
                'deleted' => $deletedProducts,
            ],
            'filters' => [
                'q' => $request->input('q', ''),
                'category' => $request->input('category', 'all'),
                'status' => $request->input('status', 'all'),
            ],
            'lastSyncInfo' => $lastSyncInfo,
        ]);
    }

    /**
     * Muestra el formulario para crear un nuevo producto.
     */
    public function create()
    {
        // Se asume que el modelo Category usa 'categoria_id' como PK
        $categories = Category::all(['categoria_id', 'nombre', 'parent_categoria_id']);

        return Inertia::render('Admin/Products/Create', [
            'categories' => $categories,
        ]);
    }

    /**
     * Almacena un nuevo producto en la base de datos.
     */
    public function store(Request $request)
    {
        // 1. Validación de datos
        $validated = $request->validate([
            'sku' => [
                'required',
                'string',
                'max:50',
                Rule::unique('productos', 'sku')->whereNull('deleted_at'),
            ],
            'nombre' => 'required|string|max:255',
            'descripcion' => 'required|string',
            'precio' => 'required|numeric|min:0',
            'stock' => 'required|integer|min:0',
            'categoria_id' => 'required|exists:categorias,categoria_id',
            'marca_producto' => 'required|string|in:Ford,Motorcraft',
            'imagen' => 'required|image|mimes:jpeg,png,jpg,gif,svg|max:2048',
            'imagenes' => 'array',
            'imagenes.*' => 'image|mimes:jpeg,png,jpg,gif,svg|max:2048',
        ], [
            'sku.required' => 'El No. de parte (SKU) es obligatorio.',
            'sku.unique' => 'El No. de parte (SKU) ya está registrado.',
            'sku.max' => 'El No. de parte (SKU) no debe exceder 50 caracteres.',
            'nombre.required' => 'El nombre del producto es obligatorio.',
            'descripcion.required' => 'La descripción es obligatoria.',
            'precio.required' => 'El precio es obligatorio.',
            'precio.numeric' => 'El precio debe ser un número.',
            'stock.required' => 'El stock es obligatorio.',
            'stock.integer' => 'El stock debe ser un número entero.',
            'categoria_id.required' => 'La categoría es obligatoria.',
            'categoria_id.exists' => 'La categoría seleccionada no es válida.',
            'imagen.required' => 'Se requiere al menos una imagen del producto.',
            'imagen.image' => 'La imagen debe ser un archivo de imagen válido.',
            'imagen.mimes' => 'La imagen debe ser de tipo jpeg, png, jpg, gif o svg.',
            'imagen.max' => 'La imagen no debe superar los 2 MB.',
            'imagenes.*.image' => 'Todas las imágenes deben ser archivos de imagen válidos.',
            'imagenes.*.mimes' => 'Las imágenes deben ser de tipo jpeg, png, jpg, gif o svg.',
            'imagenes.*.max' => 'Cada imagen no debe superar los 2 MB.',
        ]);

        $imagePath = null;
        $imagenesArray = [];

        // 2. Lógica de Almacenamiento de Imagen Principal (S3-Ready)
        if ($request->hasFile('imagen')) {
            $file = $request->file('imagen');
            $filename = uniqid() . '.' . $file->getClientOriginalExtension();
            $imagePath = $file->storeAs('productos', $filename, 'public');
        }

        // 3. Almacenar todas las imágenes adicionales
        if ($request->hasFile('imagenes')) {
            foreach ($request->file('imagenes') as $image) {
                $filename = uniqid() . '.' . $image->getClientOriginalExtension();
                $path = $image->storeAs('productos', $filename, 'public');
                $imagenesArray[] = $path;
            }
        }

        // 4. Creación del Producto
        $product = Product::create([
            'sku' => $validated['sku'],
            'nombre' => $validated['nombre'],
            'descripcion' => $validated['descripcion'],
            'precio' => $validated['precio'],
            'stock' => $validated['stock'],
            'categoria_id' => $validated['categoria_id'],
            'marca_producto' => $validated['marca_producto'],
            'imagen_url' => $imagePath,
            'imagenes' => $imagenesArray, // El modelo cast lo convierte automáticamente
        ]);

        // Guardar atributos y compatibilidad si existen
        if ($request->filled('atributos')) {
            $attrs = $request->input('atributos');
            if (is_string($attrs)) {
                $product->atributos = json_decode($attrs, true) ?: [];
            } elseif (is_array($attrs)) {
                $product->atributos = $attrs;
            }
        }

        if ($request->filled('compatibilidad')) {
            $compat = $request->input('compatibilidad');
            if (is_string($compat)) {
                $product->compatibilidad = json_decode($compat, true) ?: [];
            } elseif (is_array($compat)) {
                $product->compatibilidad = $compat;
            }
        }

        // Guardar si se actualizaron atributos o compatibilidad
        if ($request->filled('atributos') || $request->filled('compatibilidad')) {
            $product->save();
        }

        return redirect()->route('admin.products.index')->with('success', 'Producto creado exitosamente');
    }

    /**
     * Actualiza un producto existente.
     */
    public function update(Request $request, Product $product)
    {
        $validated = $request->validate([
            'sku' => [
                'required',
                'string',
                'max:50',
                Rule::unique('productos', 'sku')->whereNull('deleted_at')->ignore($product->producto_id, 'producto_id')
            ],
            'nombre' => 'required|string|max:255',
            'descripcion' => 'required|string',
            'precio' => 'required|numeric|min:0',
            'stock' => 'required|integer|min:0',
            'categoria_id' => 'required|exists:categorias,categoria_id',
            'marca_producto' => 'required|string|in:Ford,Motorcraft',
            'imagen' => 'nullable|image|mimes:jpeg,png,jpg,gif,svg|max:2048',
            'imagenes.*' => 'nullable|image|mimes:jpeg,png,jpg,gif,svg|max:2048',
            'atributos' => 'nullable',
            'compatibilidad' => 'nullable',
            'existing_images' => 'nullable|string',
        ], [
            'imagen.image' => 'La imagen debe ser un archivo de imagen válido.',
            'imagen.mimes' => 'La imagen debe ser de tipo jpeg, png, jpg, gif o svg.',
            'imagen.max' => 'La imagen no debe superar los 2 MB.',
            'imagenes.*.image' => 'Todas las imágenes deben ser archivos de imagen válidos.',
            'imagenes.*.mimes' => 'Las imágenes deben ser de tipo jpeg, png, jpg, gif o svg.',
            'imagenes.*.max' => 'Cada imagen no debe superar los 2 MB.',
        ]);

        // Si el producto está eliminado (soft delete), lo restauramos al actualizar
        if ($product->trashed()) {
            $product->restore();
        }

        // Si suben una nueva imagen principal, almacenar y actualizar el path
        if ($request->hasFile('imagen')) {
            $file = $request->file('imagen');
            $filename = uniqid() . '.' . $file->getClientOriginalExtension();
            $imagePath = $file->storeAs('productos', $filename, 'public');
            $validated['imagen_url'] = $imagePath;
        }

        // Manejo de galería: combinar existing_images (ordenadas) + nuevas
        $existingImages = [];
        if ($request->filled('existing_images')) {
            $decoded = json_decode($request->input('existing_images'), true);
            if (is_array($decoded)) {
                $existingImages = $decoded;
            }
        }

        $newPaths = [];
        if ($request->hasFile('imagenes')) {
            foreach ($request->file('imagenes') as $image) {
                $filename = uniqid() . '.' . $image->getClientOriginalExtension();
                $path = $image->storeAs('productos', $filename, 'public');
                $newPaths[] = $path;
            }
        }

        // La galería final es: imágenes existentes (en orden) + nuevas
        $validated['imagenes'] = array_values(array_merge($existingImages, $newPaths));

        // Si la primera imagen de la galería existe y no hay imagen principal, usarla como principal
        if (empty($validated['imagen_url']) && !empty($validated['imagenes'])) {
            $validated['imagen_url'] = $validated['imagenes'][0];
        }

        // Manejo de atributos y compatibilidad (como JSON/array)
        if ($request->filled('atributos')) {
            $attrs = $request->input('atributos');
            if (is_string($attrs)) {
                $decoded = json_decode($attrs, true);
                $validated['atributos'] = $decoded ?: [];
            } elseif (is_array($attrs)) {
                $validated['atributos'] = $attrs;
            }
        }

        if ($request->filled('compatibilidad')) {
            $compat = $request->input('compatibilidad');
            if (is_string($compat)) {
                $decoded = json_decode($compat, true);
                $validated['compatibilidad'] = $decoded ?: [];
            } elseif (is_array($compat)) {
                $validated['compatibilidad'] = $compat;
            }
        }

        $product->update($validated);

        return redirect()->back()->with('success', 'Producto actualizado correctamente');
    }

    /**
     * Elimina un producto y sus imágenes asociadas del almacenamiento.
     */
    /**
     * Elimina un producto (Soft Delete) y verifica si tiene pedidos activos.
     */
    public function destroy(Product $product)
    {
        // 1. Verificar si hay pedidos activos (pagado, enviado) que dependan de este producto.
        // Asumiendo que 'detalles' es la relación en Product hacia DetallePedido.
        // Si no existe la relación inversa definida, la consultamos manualmente.

        $activeOrdersCount = \App\Models\DetallePedido::where('producto_id', $product->producto_id)
            ->whereHas('pedido', function ($query) {
                // Estados considerados "Activos" donde no deberíamos borrar el producto
                $query->whereIn('estado', ['pagado', 'enviado']);
            })
            ->count();

        if ($activeOrdersCount > 0) {
            return redirect()
                ->back()
                ->withErrors(['error' => 'No se puede eliminar el producto porque tiene ' . $activeOrdersCount . ' pedido(s) activos en curso.']);
        }

        // 2. Ejecutar Soft Delete
        // NOTA: No borramos las imágenes físicas en Storage para permitir restauración futura.
        $product->delete();

        // Responder con redirección válida para Inertia
        return redirect()
            ->route('admin.products.index')
            ->with('success', 'Producto eliminado correctamente (archivado).');
    }

    /**
     * Verifica si un SKU existe (incluyendo soft-deleted) y retorna su estado.
     */
    public function checkSku(Request $request)
    {
        $sku = $request->query('sku');
        if (!$sku) {
            return response()->json(['exists' => false]);
        }

        // Buscar en productos incluyendo eliminados
        $product = Product::withTrashed()->where('sku', $sku)->first();

        if ($product) {
            // Formatear datos para consistencia con el frontend (igual que en index)
            $product->image_url = $product->imagen_url;
            $product->gallery_urls = collect($product->imagenes ?? [])->map(function ($path) {
                if (str_starts_with($path, 'http://') || str_starts_with($path, 'https://')) {
                    return $path;
                }
                return asset('storage/' . $path);
            })->values()->all();

            // Asegurar que atributos sea un array
            $product->atributos = $product->atributos ?? [];
            $product->compatibilidad = $product->compatibilidad ?? [];

            return response()->json([
                'exists' => true,
                'deleted' => $product->trashed(),
                'product' => $product,
                'category_name' => $product->category ? $product->category->nombre : 'Sin categoría',
            ]);
        }

        return response()->json(['exists' => false]);
    }

    /**
     * Restaura un producto eliminado.
     */
    public function restore($id)
    {
        $product = Product::withTrashed()->findOrFail($id);

        if ($product->trashed()) {
            $product->restore();
            return redirect()->route('admin.products.index')
                ->with('success', 'Producto restaurado exitosamente');
        }

        return redirect()->back()->with('error', 'El producto no está eliminado');
    }

    public function toggleStatus(Product $product)
    {
        if ($product->status === 'paused') {
            $hasPhoto = !empty($product->imagen_url) || (!empty($product->imagenes) && is_array($product->imagenes) && count($product->imagenes) > 0);
            if (!$hasPhoto) {
                return redirect()->back()->with('error', 'No se puede activar un producto que no tiene imagen.');
            }
        }
        $newStatus = $product->status === 'active' ? 'paused' : 'active';
        $product->status = $newStatus;
        $product->save();

        return redirect()->back()
            ->with('success', 'El estado del producto se actualizó a ' . ($newStatus === 'active' ? 'Activo' : 'Pausado'));
    }
}