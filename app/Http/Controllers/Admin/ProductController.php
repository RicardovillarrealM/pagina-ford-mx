<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Illuminate\Support\Facades\Log;

class ProductController extends Controller
{
    public function index()
    {
        return Inertia::render('Admin/Products/Index');
    }

    public function create()
    {
        $categories = Category::all(['categoria_id', 'nombre']);
        return Inertia::render('Admin/Products/Create', [
            'categories' => $categories,
        ]);
    }

    public function store(Request $request)
    {
        // 1. Validación (Versión completa con soporte para arrays y múltiples imágenes)
        $validated = $request->validate([
            'sku' => 'required|string|max:50|unique:productos,sku',
            'nombre' => 'required|string|max:255|unique:productos,nombre',
            'descripcion' => 'nullable|string',
            'precio' => 'required|numeric|min:0',
            'stock' => 'required|integer|min:0',
            'categoria_id' => 'required|exists:categorias,categoria_id',
            'imagenes.*' => 'nullable|image|mimes:jpeg,png,jpg,gif,svg|max:4096', // Soporte para múltiples imágenes
            'compatibilidad' => 'nullable|array',
            'atributos' => 'nullable|array',
        ], [
            'sku.required' => 'El No. de parte (SKU) es obligatorio.',
            'sku.unique' => 'El No. de parte (SKU) ya está registrado.',
            'nombre.required' => 'El nombre del producto es obligatorio.',
            'precio.required' => 'El precio es obligatorio.',
            'stock.required' => 'El stock es obligatorio.',
            'categoria_id.required' => 'La categoría es obligatoria.',
            'imagenes.*.image' => 'Cada archivo debe ser una imagen válida.',
            'imagenes.*.max' => 'Cada imagen no debe superar los 4 MB.',
        ]);

        try {
            // 2. Lógica de Almacenamiento de Imágenes
            $storedImagePaths = [];
            if ($request->hasFile('imagenes')) {
                foreach ($request->file('imagenes') as $file) {
                    if (!$file) continue;
                    $storedImagePaths[] = $file->store('productos', 'public');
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
                // Usamos la primera imagen como principal si existe
                'imagen_url' => count($storedImagePaths) ? $storedImagePaths[0] : null,
                'imagenes' => $storedImagePaths ?: null,
                'compatibilidad' => $validated['compatibilidad'] ?? null,
                'atributos' => $validated['atributos'] ?? null,
            ]);

            // 4. Retorno exitoso
            // Redirigimos al inventario con un mensaje flash
            return to_route('admin.inventory.index')->with('success', 'Producto creado exitosamente.');

        } catch (\Throwable $e) {
            Log::error('Error guardando producto: ' . $e->getMessage());
            return back()->withErrors(['error' => 'Error al guardar: ' . $e->getMessage()]);
        }
    }

    /**
     * Función de actualización inteligente
     * Maneja actualizaciones parciales y mezcla de imágenes nuevas con existentes.
     */
    public function update(Request $request, $id)
    {
        // 1. Buscar producto
        $product = Product::findOrFail($id);

        // 2. Validación "Inteligente" (sometimes + ignore id actual)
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
            // 3. Manejo de Imágenes Nuevas
            if ($request->hasFile('imagenes')) {
                $newImages = [];
                foreach ($request->file('imagenes') as $file) {
                    $newImages[] = $file->store('productos', 'public');
                }
                
                // Combinar con las existentes
                $currentImages = is_array($product->imagenes) ? $product->imagenes : [];
                $finalImages = array_merge($currentImages, $newImages);
                
                $product->imagenes = $finalImages;
                
                // Actualizar imagen principal si no tenía o si se quiere actualizar
                if (empty($product->imagen_url) && count($finalImages) > 0) {
                    $product->imagen_url = $finalImages[0];
                }
            }

            // 4. Actualización de campos de texto
            // 'except' excluye 'imagenes' porque ya lo procesamos arriba
            $dataToUpdate = collect($validated)->except(['imagenes'])->toArray();
            
            $product->fill($dataToUpdate);
            $product->save();

            return back()->with('success', 'Producto actualizado correctamente.');

        } catch (\Throwable $e) {
            Log::error('Error actualizando producto: ' . $e->getMessage());
            return back()->withErrors(['error' => 'Error al actualizar: ' . $e->getMessage()]);
        }
    }

    public function destroy($id)
    {
        $product = Product::findOrFail($id);

        try {
            // Borrar imágenes físicas del disco 'public'
            if (is_array($product->imagenes)) {
                foreach ($product->imagenes as $p) {
                    if ($p && Storage::disk('public')->exists($p)) {
                        Storage::disk('public')->delete($p);
                    }
                }
            }
            
            // Borrar registro de BD
            $product->delete();
            
            return back()->with('success', 'Producto eliminado.');
            
        } catch (\Throwable $e) {
            Log::error('Error eliminando producto: ' . $e->getMessage());
            return back()->withErrors(['error' => 'No se pudo eliminar el producto.']);
        }
    }
}