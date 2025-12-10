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
        $products = Product::with('category')->get()->map(function ($product) {
            $product->image_url = $product->imagen_url; // El accessor del modelo ya genera la URL completa
            return $product;
        });
        $categories = Category::all();

        return Inertia::render('Admin/Products/Index', [
            'products' => $products,
            'categories' => $categories,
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
            'descripcion' => 'required|string',
            'precio' => 'required|numeric|min:0',
            'stock' => 'required|integer|min:0',
            'categoria_id' => 'required|exists:categorias,categoria_id',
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
            'imagen_url' => $imagePath,
            'imagenes' => json_encode($imagenesArray), // Guardar todas las imágenes como JSON
        ]);

        // 4. Lógica de Compatibilidad y Atributos (Pendiente de implementación completa)
        // if (isset($validated['compatibilidad'])) { ... }
        // if (isset($validated['atributos'])) { ... }

        return response()->json([
            'success' => true,
            'message' => 'Producto creado exitosamente',
            'product' => $product,
            'images_count' => count($imagenesArray)
        ], 201);
    }
}