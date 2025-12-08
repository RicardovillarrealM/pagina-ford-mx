<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage; // Importar la fachada Storage
use Illuminate\Support\Facades\Validator;
use Inertia\Inertia;

class ProductController extends Controller
{
    /**
     * Muestra la vista de listado y el botón para crear un nuevo producto.
     */
    public function index()
    {
        // Se asume que la vista principal de administración lista los productos
        // Nota: Se debe asegurar que los modelos Product y Category existan y estén configurados
        // $products = Product::with('category')->get();
        // $categories = Category::all();

        return Inertia::render('Admin/Products/Index', [
            // 'products' => $products,
            // 'categories' => $categories,
        ]);
    }

    /**
     * Muestra el formulario para crear un nuevo producto.
     */
    public function create()
    {
        // Se asume que el modelo Category usa 'categoria_id' como PK
        $categories = Category::all(['categoria_id', 'nombre']);
        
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
            'sku' => 'required|string|max:50|unique:productos,sku',
            'nombre' => 'required|string|max:255',
            'descripcion' => 'nullable|string',
            'precio' => 'required|numeric|min:0',
            'stock' => 'required|integer|min:0',
            'categoria_id' => 'required|exists:categorias,categoria_id',
            'imagenes.*' => 'nullable|image|mimes:jpeg,png,jpg,gif,svg|max:4096', // Validación para cada imagen
            'compatibilidad' => 'nullable|array',
            'atributos' => 'nullable|array',
        ], [
            'sku.required' => 'El No. de parte (SKU) es obligatorio.',
            'sku.unique' => 'El No. de parte (SKU) ya está registrado.',
            'sku.max' => 'El No. de parte (SKU) no debe exceder 50 caracteres.',
            'nombre.required' => 'El nombre del producto es obligatorio.',
            'precio.required' => 'El precio es obligatorio.',
            'precio.numeric' => 'El precio debe ser un número.',
            'stock.required' => 'El stock es obligatorio.',
            'stock.integer' => 'El stock debe ser un número entero.',
            'categoria_id.required' => 'La categoría es obligatoria.',
            'categoria_id.exists' => 'La categoría seleccionada no es válida.',
            'imagenes.*.image' => 'Cada imagen debe ser un archivo de imagen válido.',
            'imagenes.*.mimes' => 'Las imágenes deben ser jpeg, png, jpg, gif o svg.',
            'imagenes.*.max' => 'Cada imagen no debe superar los 4 MB.',
        ]);

        $storedImagePaths = [];

        try {
            // 2. Lógica de Almacenamiento de Imágenes (varias)
            if ($request->hasFile('imagenes')) {
                foreach ($request->file('imagenes') as $file) {
                    if (!$file) continue;
                    $path = $file->store('productos', 'public');
                    $storedImagePaths[] = $path;
                }
            }

            // 3. Creación del Producto
            $product = Product::create([
                'sku' => $validated['sku'],
                'nombre' => $validated['nombre'],
                'descripcion' => $validated['descripcion'] ?? null,
                'precio' => $validated['precio'],
                'stock' => $validated['stock'],
                'categoria_id' => $validated['categoria_id'],
                'imagen_url' => count($storedImagePaths) ? $storedImagePaths[0] : null, // imagen principal
                'imagenes' => $storedImagePaths ?: null,
                'compatibilidad' => $validated['compatibilidad'] ?? null,
                'atributos' => $validated['atributos'] ?? null,
            ]);
        } catch (\Throwable $e) {
            // Registrar error y devolver JSON claro para depuración desde DevTools
            \Log::error('Error guardando producto: ' . $e->getMessage());
            $payload = ['error' => 'Error guardando producto. ' . $e->getMessage()];
            if (app()->environment('local')) {
                $payload['trace'] = $e->getTraceAsString();
            }
            return response()->json($payload, 409);
        }

        // 4. Devolver confirmación al administrador.
        // Si la petición espera JSON (Inertia/XHR), devolvemos JSON con el id creado
        // para que el frontend pueda manejar la respuesta sin redirecciones.
        // Si la petición es desde Inertia (tiene el header X-Inertia), debemos **redirigir**
        // a una ruta Inertia en lugar de devolver JSON plano. Inertia espera una respuesta
        // válida (redirect or Inertia response) para completar su ciclo. Redirigimos al
        // panel admin (`admin.home`) y pasamos datos flash para que estén disponibles.
        if ($request->header('X-Inertia')) {
            // Devolver una instrucción Inertia de ubicación para forzar que el cliente
            // realice la navegación completa a la ruta admin.home. Esto establece
            // la cabecera `X-Inertia-Location` y hace que el cliente vaya a esa URL.
            return Inertia::location(route('admin.home'));
        }

        // Para peticiones AJAX/JSON (no-Inertia), devolvemos JSON con detalles.
        if ($request->wantsJson() || $request->expectsJson()) {
            return response()->json([
                'success' => true,
                'created_product_id' => $product->producto_id,
                'stock' => $product->stock,
            ], 201);
        }

        // Si no es petición XHR, redirigimos de vuelta con flash.
        return back()->with('success', 'Producto creado exitosamente.')->with('created_product_id', $product->producto_id);
    }
}