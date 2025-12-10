<?php

use App\Http\Controllers\ProfileController;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\Admin\InventoryController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use App\Models\Category;
use App\Http\Controllers\Admin\OrderController;
use App\Http\Controllers\Admin\ProductController; // 
use App\Http\Controllers\ProductPublicController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use App\Http\Controllers\PaymentController;
use App\Http\Controllers\StripeWebhookController;
use App\Http\Controllers\SocialAuthController;

Route::get('/', function () {
    $user = Auth::user();

    if ($user && ($user->rol ?? null) === 'admin') {
        // Si es admin autenticado, mostrar directamente el panel admin
        $categories = Category::all(['categoria_id','nombre']);

        // Estadísticas dinámicas
        $totalUnitsInStock = 0;
        $productsWithStockCount = 0;
        $addedThisWeek = 0;
        try {
            $totalUnitsInStock = \App\Models\Product::sum('stock');
            // Conteo de SKUs con stock mayor a 0 — útil si la suma es 0 pero hay productos registrados
            $productsWithStockCount = \App\Models\Product::where('stock', '>', 0)->count();
            $addedThisWeek = \App\Models\Product::where('created_at', '>=', now()->subWeek())->count();
        } catch (\Throwable $e) {
            Log::error('Error calculando estadísticas de productos (root): ' .$e->getMessage());
        }

        return Inertia::render('Admin/Home_Admin', [
            'auth' => [
                'user' => $user,
            ],
            'categories' => $categories,
            'productsInStock' => $totalUnitsInStock,
            'productsWithStockCount' => $productsWithStockCount,
            'productsAddedThisWeek' => $addedThisWeek,
        ]);
    }

    // Página pública (welcome) para invitados y usuarios no-admin
    return Inertia::render('Welcome', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
        'laravelVersion' => Application::VERSION,
        'phpVersion' => PHP_VERSION,
        // Pasar cualquier flash de error (p.ej. desde middleware admin)
        'error' => session('error'),
    ]);
});

// Ruta `/dashboard` eliminada: ya no se usa. Los usuarios autenticados
// ahora son redirigidos a la página principal tras iniciar sesión.


Route::middleware('auth')->group(function () {
    Route::get('/pago-exitoso', [PaymentController::class, 'success'])->name('payment.success');
    Route::get('/pago-cancelado', [PaymentController::class, 'cancel'])->name('payment.cancel');
    // Checkout (Stripe Checkout hosted)
    Route::get('/checkout', [PaymentController::class, 'checkout'])->name('checkout');
    Route::post('/checkout', [PaymentController::class, 'checkout'])->name('checkout.post');
});
// Webhook de Stripe (no requiere auth; Stripe firma las peticiones)
Route::post('/stripe/webhook', [StripeWebhookController::class, 'handle'])->name('stripe.webhook');


//Rutas de autenticación social con Google
Route::get('auth/google', [SocialAuthController::class, 'redirectToGoogle'])->name('auth.google');
Route::get('auth/google/callback', [SocialAuthController::class, 'handleGoogleCallback']);


// Rutas de categorías (ej: /categoria/todos)
Route::get('/categoria/{category}', [CategoryController::class, 'show'])->name('categoria.show');

Route::get('/carrito', function () {
    return Inertia::render('Carrito');
})->name('cart');

// Favoritos (lista de wishlist) protegido por auth
Route::middleware('auth')->group(function () {
    Route::get('/favoritos', function () {
        return Inertia::render('Favoritos');
    })->name('favoritos');
});

// (El flujo de Stripe usa /pago-exitoso y /pago-cancelado bajo auth)

// Rutas de Administración protegidas por el middleware 'admin'
Route::middleware(['auth', 'admin'])->prefix('admin')->name('admin.')->group(function () {
    Route::get('/', function () {
        $categories = Category::all(['categoria_id','nombre']);

        // Estadísticas dinámicas
        $totalUnitsInStock = 0;
        $productsWithStockCount = 0;
        $addedThisWeek = 0;
        try {
            $totalUnitsInStock = \App\Models\Product::sum('stock');
            $productsWithStockCount = \App\Models\Product::where('stock', '>', 0)->count();
            $addedThisWeek = \App\Models\Product::where('created_at', '>=', now()->subWeek())->count();
        } catch (\Throwable $e) {
            // Si falla por alguna razón (migraciones pendientes, etc.), seguir con 0
            Log::error('Error calculando estadísticas de productos: ' . $e->getMessage());
        }

        return Inertia::render('Admin/Home_Admin', [
            'auth' => [
                'user' => Auth::user(),
            ],
            'categories' => $categories,
            'productsInStock' => $totalUnitsInStock,
            'productsWithStockCount' => $productsWithStockCount,
            'productsAddedThisWeek' => $addedThisWeek,
        ]);
    })->name('home');

    //-------------------------------
    // En web.php, dentro del grupo 'admin'

    Route::get('/pedidos', function () {
        // Los datos de prueba se movieron a Orders_Admin.tsx
        return Inertia::render('Admin/Orders_Admin', [
            'auth' => [
                'user' => Auth::user(),
            ],
            // 🚨 Importante: Ya NO se pasa la prop 'orders'
            'stats' => [], 
            // Si usas los filtros, aún debes pasar 'filters'
            'filters' => [
                'status' => request()->get('status', ''),
                'date' => request()->get('date', ''),
            ]
        ]);
    })->name('orders.index');

    // Endpoint ligero JSON para obtener estadísticas rápidas del inventario.
    // Usado por el frontend como fallback para actualizar contadores sin depender
    // de la navegación completa de Inertia.
    Route::get('/stats', function () {
        $totalUnitsInStock = 0;
        $productsWithStockCount = 0;
        $addedThisWeek = 0;
        try {
            $totalUnitsInStock = \App\Models\Product::sum('stock');
            $productsWithStockCount = \App\Models\Product::where('stock', '>', 0)->count();
            $addedThisWeek = \App\Models\Product::where('created_at', '>=', now()->subWeek())->count();
        } catch (\Throwable $e) {
            Log::error('Error calculando estadísticas de productos (stats): ' . $e->getMessage());
        }

        return response()->json([
            'productsInStock' => $totalUnitsInStock,
            'productsWithStockCount' => $productsWithStockCount,
            'productsAddedThisWeek' => $addedThisWeek,
        ]);
    })->name('admin.stats');

    Route::get('/products', [ProductController::class, 'index'])->name('products.index');
    Route::get('/products/create', [ProductController::class, 'create'])->name('products.create');
    Route::post('/products', [ProductController::class, 'store'])->name('products.store');
    Route::put('/products/{product}', [ProductController::class, 'update'])->name('products.update');
    Route::patch('/products/{product}', [ProductController::class, 'update'])->name('products.patch');
    Route::delete('/products/{product}', [ProductController::class, 'destroy'])->name('products.destroy');
    Route::get('/inventory', [InventoryController::class, 'index'])->name('inventory.index');
});

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

Route::fallback(function () {
    return Inertia::render('ErrorPage', [
        'errorCode' => 404, 
    ])
    ->toResponse(request())->setStatusCode(404); 
})->name('404');

Route::get('/contactanos', function () {
    return Inertia::render('Contactanos'); 
})->name('contactanos');



require __DIR__.'/auth.php';

// Página de selección de producto (Inertia page)
Route::get('/seleccion_de_producto', function () {
    return Inertia::render('Seleccion_de_producto');
})->name('seleccion.de.producto');

// Páginas legales y estáticas usadas por el menú
Route::get('/terminos-y-condiciones', function () {
    return Inertia::render('terminos');
})->name('terminos');

Route::get('/aviso-de-privacidad', function () {
    return Inertia::render('aviso');
})->name('aviso');

Route::get('/envios-y-devoluciones', function () {
    return Inertia::render('envios');
})->name('envios');

// Ruta pública para la ficha de producto
Route::get('/producto/{product}', [ProductPublicController::class, 'show'])->name('product.show');


