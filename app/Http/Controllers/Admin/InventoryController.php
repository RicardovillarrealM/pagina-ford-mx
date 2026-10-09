<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;
use App\Models\Category;
use App\Models\Product;
use App\Services\StockSyncService;

class InventoryController extends Controller
{
    public function index(Request $request)
    {
        // Pasar datos mínimos: usuario autenticado y categorías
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

        $paginatedProducts = $productsQuery->orderBy('nombre')->paginate(50)->withQueryString();

        // Mapear los productos a un payload ligero para la vista
        $paginatedProducts->getCollection()->transform(function ($p) {
            return [
                'id' => $p->producto_id,
                'nombre' => $p->nombre,
                'precio' => '$' . number_format($p->precio, 0, '.', ','),
                'precio_raw' => isset($p->precio) ? (float) $p->precio : null,
                'stock' => (int) ($p->stock ?? 0),
                'codigo' => $p->sku ?? '',
                'categoria' => $p->category ? $p->category->nombre : '',
                'descripcion' => $p->descripcion ?? '',
                'compatibilidad' => $p->compatibilidad ?? [],
                'atributos' => $p->atributos ?? [],
                'imagenes' => $p->imagenes ?? [],
                'imagen_url' => $p->image_url ?? $p->imagen_url ?? null,
            ];
        });

        // Información de última sincronización
        $lastSyncInfo = Cache::get('last_stock_sync_info', function () {
            $hasProducts = Product::exists();
            if (!$hasProducts) return null;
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

        // Asegurarse de que server_file_exists siempre esté actualizado
        if ($lastSyncInfo) {
            $lastSyncInfo['server_file_exists'] = file_exists(base_path('Inventario_diario.xls')) || file_exists(storage_path('app/Inventario_diario.xls'));
        }

        return Inertia::render('Admin/Inventory/Index', [
            'auth' => [
                'user' => Auth::user(),
            ],
            'categories' => $categories,
            'products' => $paginatedProducts,
            'filters' => [
                'q' => $request->input('q', ''),
                'category' => $request->input('category', 'Todas las Categorias'),
            ],
            'lastSyncInfo' => $lastSyncInfo,
        ]);
    }

    /**
     * Sincroniza el inventario desde archivo subido o archivo existente en el servidor.
     */
    public function syncStock(Request $request, StockSyncService $stockService)
    {
        // Aumentar tiempo de ejecución para archivos grandes de SAP
        set_time_limit(300);

        try {
            $tempPath = null;
            $isUploaded = false;

            if ($request->hasFile('file')) {
                $request->validate([
                    'file' => 'required|file|max:131072', // hasta 128 MB
                ]);

                $file = $request->file('file');
                $filename = 'inventario_upload_' . time() . '.' . ($file->getClientOriginalExtension() ?: 'xls');
                $storedPath = $file->storeAs('temp_uploads', $filename);
                $tempPath = storage_path('app/' . $storedPath);
                $isUploaded = true;
            } else {
                // Verificar si existe archivo en la raíz o storage
                if (file_exists(base_path('Inventario_diario.xls'))) {
                    $tempPath = base_path('Inventario_diario.xls');
                } elseif (file_exists(storage_path('app/Inventario_diario.xls'))) {
                    $tempPath = storage_path('app/Inventario_diario.xls');
                } else {
                    return response()->json([
                        'success' => false,
                        'message' => 'No se subió ningún archivo y no se encontró Inventario_diario.xls en el servidor.',
                    ], 422);
                }
            }

            // Ejecutar la sincronización
            $stats = $stockService->syncFromFile($tempPath);

            // Si fue subido, guardar copia permanente en storage como Inventario_diario.xls
            if ($isUploaded && file_exists($tempPath)) {
                $permanentPath = storage_path('app/Inventario_diario.xls');
                @copy($tempPath, $permanentPath);
                @unlink($tempPath);
            }

            $syncInfo = array_merge($stats, [
                'synced_at' => now()->toIso8601String(),
                'synced_at_formatted' => now()->format('d/m/Y H:i:s'),
                'server_file_exists' => true,
            ]);

            Cache::forever('last_stock_sync_info', $syncInfo);

            if ($request->wantsJson() || $request->ajax()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Stock sincronizado correctamente.',
                    'stats' => $syncInfo,
                ]);
            }

            return redirect()->route('admin.inventory.index')->with([
                'success' => 'Stock sincronizado correctamente.',
                'syncStats' => $syncInfo,
            ]);

        } catch (\Throwable $e) {
            Log::error('Error en syncStock: ' . $e->getMessage());

            if ($request->wantsJson() || $request->ajax()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Error al sincronizar el stock: ' . $e->getMessage(),
                ], 500);
            }

            return redirect()->route('admin.inventory.index')->withErrors([
                'sync_error' => 'Error al sincronizar: ' . $e->getMessage(),
            ]);
        }
    }
}
