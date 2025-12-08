<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class ProductController extends Controller
{
    public function index()
    {
        return Inertia::render('Admin/Products/Index');
    }

    public function create()
    {
        // Asegúrate de que tu modelo Category tenga 'categoria_id'
        $categories = Category::all(['categoria_id', 'nombre']);
        return Inertia::render('Admin/Products/Create', [
            'categories' => $categories,
        ]);
    }

    public function store(Request $request)
    {
        // Validación para crear
        $validated = $request->validate([
            'sku' => 'required|string|max:50|unique:productos,sku',
            'nombre' => 'required|string|max:255|unique:productos,nombre',
            'descripcion' => 'nullable|string',
            'precio' => 'required|numeric|min:0',
            'stock' => 'required|integer|min:0',
            'categoria_id' => 'required|exists:categorias,categoria_id',
<<<<<<< Updated upstream
<<<<<<< Updated upstream
            'imagen' => 'nullable|image|mimes:jpeg,png,jpg,gif,svg|max:2048', // Validación de imagen
            // 'compatibilidad' => 'array', // Se asume que estos campos se manejarán después
            // 'atributos' => 'array',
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
            'imagen.image' => 'La imagen debe ser un archivo de imagen válido.',
            'imagen.mimes' => 'La imagen debe ser de tipo jpeg, png, jpg, gif o svg.',
            'imagen.max' => 'La imagen no debe superar los 2 MB.',
        ]);

        $imagePath = null;

        // 2. Lógica de Almacenamiento de Imagen (S3-Ready)
        if ($request->hasFile('imagen')) {
            // Usamos el disco 'public' que puede ser local o S3 (según .env)
            // El path se guarda como 'productos/nombre_archivo.ext'
            $imagePath = $request->file('imagen')->store('productos', 'public');
        }

        // 3. Creación del Producto
        // Nota: Se asume que el modelo Product existe y tiene los campos fillable
        $product = Product::create([
            'sku' => $validated['sku'],
            'nombre' => $validated['nombre'],
            'descripcion' => $validated['descripcion'],
            'precio' => $validated['precio'],
            'stock' => $validated['stock'],
            'categoria_id' => $validated['categoria_id'],
            'imagen_url' => $imagePath, // Guardamos el path relativo
            // 'featured' removido: no existe en la tabla
            // Los campos 'sku' y 'marca_producto' se pueden generar o añadir aquí
        ]);

        // 4. Lógica de Compatibilidad y Atributos (Pendiente de implementación completa)
        // if (isset($validated['compatibilidad'])) { ... }
        // if (isset($validated['atributos'])) { ... }

        // Volver a la misma página para permitir que el frontend muestre el mensaje en el modal
        return back()->with('success', 'Producto creado exitosamente. Imagen guardada en el disco: ' . config('filesystems.default'));
=======
            'imagenes.*' => 'nullable|image|mimes:jpeg,png,jpg,gif,svg|max:4096',
            'compatibilidad' => 'nullable|array',
            'atributos' => 'nullable|array',
        ]);

=======
            'imagenes.*' => 'nullable|image|mimes:jpeg,png,jpg,gif,svg|max:4096',
            'compatibilidad' => 'nullable|array',
            'atributos' => 'nullable|array',
        ]);

>>>>>>> Stashed changes
        try {
            $storedImagePaths = [];
            if ($request->hasFile('imagenes')) {
                foreach ($request->file('imagenes') as $file) {
                    $storedImagePaths[] = $file->store('productos', 'public');
                }
            }

            // Crear el producto
            Product::create([
                'sku' => $validated['sku'],
                'nombre' => $validated['nombre'],
                'descripcion' => $validated['descripcion'] ?? null,
                'precio' => $validated['precio'],
                'stock' => $validated['stock'],
                'categoria_id' => $validated['categoria_id'],
                'imagen_url' => count($storedImagePaths) ? $storedImagePaths[0] : null,
                'imagenes' => $storedImagePaths ?: null,
                'compatibilidad' => $validated['compatibilidad'] ?? null,
                'atributos' => $validated['atributos'] ?? null,
            ]);

            return to_route('admin.inventory.index')->with('success', 'Producto creado exitosamente.');

        } catch (\Throwable $e) {
            \Log::error('Error creando producto: ' . $e->getMessage());
            return back()->withErrors(['error' => 'Error al guardar: ' . $e->getMessage()]);
        }
    }

    /**
     * ESTA ES LA FUNCIÓN CORREGIDA QUE DEBES PROBAR
     */
    public function update(Request $request, $id)
    {
        // Registro temporal para confirmar qué datos llegan desde Inertia
        \Log::info('--- INTENTO DE ACTUALIZACIÓN ---');
        \Log::info('Método HTTP:', [$request->method()]);
        \Log::info('Datos recibidos:', $request->all());

        // 1. Buscar producto (findOrFail lanza error 404 automático si no existe)
        $product = Product::findOrFail($id);

        // 2. Validación "Inteligente"
        // 'sometimes': Solo valida el campo si el formulario lo envió.
        // Rule::unique: Ignora el ID actual (usando 'producto_id') para evitar conflictos.
        $validated = $request->validate([
            'sku' => [
                'sometimes', 'required', 'string', 'max:50',
                Rule::unique('productos', 'sku')->ignore($product->producto_id, 'producto_id')
            ],
            'nombre' => [
                'sometimes', 'required', 'string', 'max:255',
                Rule::unique('productos', 'nombre')->ignore($product->producto_id, 'producto_id')
            ],
            'descripcion'  => 'sometimes|nullable|string',
            'precio'       => 'sometimes|required|numeric|min:0',
            'stock'        => 'sometimes|required|integer|min:0',
            'categoria_id' => 'sometimes|required|exists:categorias,categoria_id',
            'imagenes.*'   => 'nullable|image|mimes:jpeg,png,jpg,gif,svg|max:4096',
            'compatibilidad' => 'sometimes|nullable|array',
            'atributos'    => 'sometimes|nullable|array',
        ]);

        try {
            // 3. Manejo de Imágenes (Si se subieron nuevas)
            if ($request->hasFile('imagenes')) {
                $newImages = [];
                foreach ($request->file('imagenes') as $file) {
                    $newImages[] = $file->store('productos', 'public');
                }
                
                // Combinar con las existentes o reemplazar según tu lógica. 
                // Aquí las reemplazamos o agregamos. Asumiré que agregamos a las existentes:
                $currentImages = is_array($product->imagenes) ? $product->imagenes : [];
                $finalImages = array_merge($currentImages, $newImages);
                
                $product->imagenes = $finalImages;
                // Actualizar imagen principal si no tenía
                if (empty($product->imagen_url) && count($finalImages) > 0) {
                    $product->imagen_url = $finalImages[0];
                }
            }

            // 4. ACTUALIZACIÓN PARCIAL (La solución a tu problema)
            // 'fill' toma el array validado y actualiza SOLO esos campos en el objeto.
            // Excluimos 'imagenes' porque ya lo procesamos arriba manualmente.
            $dataToUpdate = collect($validated)->except(['imagenes'])->toArray();
            
            $product->fill($dataToUpdate);

            // 5. Guardar cambios en BD
            $product->save();

            // 6. Redirección limpia para Inertia
            return back()->with('success', 'Producto actualizado correctamente.');

        } catch (\Throwable $e) {
            \Log::error('Error actualizando producto: ' . $e->getMessage());
            return back()->withErrors(['error' => 'Error al actualizar: ' . $e->getMessage()]);
        }
    }

    public function destroy($id)
    {
        $product = Product::findOrFail($id);

        try {
            if (is_array($product->imagenes)) {
                foreach ($product->imagenes as $p) {
                    Storage::disk('public')->delete($p);
                }
            }
            $product->delete();
            return back()->with('success', 'Producto eliminado.');
        } catch (\Throwable $e) {
            return back()->withErrors(['error' => 'No se pudo eliminar el producto.']);
        }
<<<<<<< Updated upstream
>>>>>>> Stashed changes
=======
>>>>>>> Stashed changes
    }
}