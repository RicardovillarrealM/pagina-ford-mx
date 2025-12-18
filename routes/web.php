<?php

use App\Http\Controllers\ProfileController;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\SocialAuthController;
use App\Http\Controllers\Admin\InventoryController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use App\Models\Category;
use App\Http\Controllers\Admin\OrderController;
use App\Http\Controllers\Admin\ProductController;
use App\Http\Controllers\ProductPublicController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use App\Http\Controllers\PaymentController;
use App\Http\Controllers\StripeWebhookController;
use App\Http\Controllers\Admin\ClientController;

Route::get('/', function () {
    $user = Auth::user();

    if ($user && ($user->rol ?? null) === 'admin') {
        // Si es admin autenticado, mostrar directamente el panel admin
        $categories = Category::all(['categoria_id', 'nombre']);

        // Estadísticas dinámicas
        $totalProducts = 0;
        $unitsAddedThisWeek = 0;
        try {
            // Total de productos (conteo de productos únicos)
            $totalProducts = \App\Models\Product::count();

            // Calcular el inicio de la semana actual (lunes)
            $startOfWeek = now()->startOfWeek();

            // Unidades añadidas esta semana (suma del stock de productos creados esta semana)
            $unitsAddedThisWeek = \App\Models\Product::where('created_at', '>=', $startOfWeek)->sum('stock');
        } catch (\Throwable $e) {
            Log::error('Error calculando estadísticas de productos (root): ' . $e->getMessage());
        }

        return Inertia::render('Admin/Home_Admin', [
            'auth' => [
                'user' => $user,
            ],
            'categories' => $categories,
            'totalProducts' => $totalProducts,
            'unitsAddedThisWeek' => $unitsAddedThisWeek,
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

// Dashboard del Cliente normal
Route::get('/dashboard', function () {
    return Inertia::render('Dashboard');
})->middleware(['auth', 'verified'])->name('dashboard');


Route::middleware('auth')->group(function () {
    Route::get('/pago-exitoso', [PaymentController::class, 'success'])->name('payment.success');
    Route::get('/pago-cancelado', [PaymentController::class, 'cancel'])->name('payment.cancel');
    // Checkout (Stripe Checkout hosted)
    Route::get('/checkout', [PaymentController::class, 'checkout'])->name('checkout');
    Route::post('/checkout', [PaymentController::class, 'checkout'])->name('checkout.post');
    Route::get('/checkout/delivery', [PaymentController::class, 'delivery'])->name('checkout.delivery');
    Route::post('/checkout/delivery', [PaymentController::class, 'saveDelivery'])->name('checkout.delivery.post');
    Route::post('/checkout/use-address/{id}', [PaymentController::class, 'useAddress'])->name('checkout.use-address'); // Nueva ruta
    Route::get('/checkout/address/{id}/edit', [PaymentController::class, 'editAddress'])->name('checkout.address.edit');
    Route::put('/checkout/address/{id}', [PaymentController::class, 'updateAddress'])->name('checkout.address.update');
    // API CÓDIGOS POSTALES
    Route::get('/api/postal-codes/{cp}', [App\Http\Controllers\PostalCodeController::class, 'search'])->name('postal.search');
    Route::get('/api/states', [App\Http\Controllers\PostalCodeController::class, 'getStates'])->name('postal.states');
    Route::get('/api/states/{state}/municipalities', [App\Http\Controllers\PostalCodeController::class, 'getMunicipalities'])->name('postal.municipalities');
    Route::get('/api/states/{state}/municipalities', [App\Http\Controllers\PostalCodeController::class, 'getMunicipalities'])->name('postal.municipalities');
    Route::get('/api/states/{state}/municipalities/{municipality}/colonias', [App\Http\Controllers\PostalCodeController::class, 'getColoniasByMuni'])->name('postal.colonias-by-muni');

    // Mis Compras (User)
    Route::get('/mis-compras', [App\Http\Controllers\OrderController::class, 'index'])->name('orders.index');
    Route::get('/mis-compras/{id}', [App\Http\Controllers\OrderController::class, 'show'])->name('orders.show');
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

// -----------------------------------------------------------------------------
// RUTAS DE ADMINISTRACIÓN
// -----------------------------------------------------------------------------
Route::middleware(['auth', 'admin'])->prefix('admin')->name('admin.')->group(function () {

    // CORRECCIÓN AQUÍ: El nombre ahora es 'dashboard' para que sea 'admin.dashboard'
    Route::get('/', function () {
        $categories = Category::all(['categoria_id', 'nombre']);

        // Estadísticas dinámicas
        $totalProducts = 0;
        $unitsAddedThisWeek = 0;
        $ordersToday = 0;
        $monthlyIncome = '$0.00';
        $weeklyIncome = '$0.00';
        $recentOrders = [];

        try {
            // Total de productos (conteo de productos únicos)
            $totalProducts = \App\Models\Product::count();

            // Calcular el inicio de la semana actual (lunes)
            $startOfWeek = now()->startOfWeek();

            // Unidades añadidas esta semana (suma del stock de productos creados esta semana)
            $unitsAddedThisWeek = \App\Models\Product::where('created_at', '>=', $startOfWeek)->sum('stock');

            // Pedidos hoy
            $ordersToday = \App\Models\Pedido::whereDate('created_at', now())->count();

            // Ingreso mensual (pedidos pagados este mes)
            $monthlyIncome = '$' . number_format(\App\Models\Pedido::where('estado', 'pagado')->whereMonth('created_at', now()->month)->sum('total'), 2);

            // Ingreso semanal (últimos 7 días)
            $weeklyIncome = '$' . number_format(\App\Models\Pedido::where('estado', 'pagado')->where('created_at', '>=', now()->subDays(7))->sum('total'), 2);

            // Últimos 5 pedidos para el dashboard
            $recentOrdersQuery = \App\Models\Pedido::with(['user', 'direccion', 'detalles.producto'])->orderBy('created_at', 'desc')->limit(5)->get();
            $recentOrders = $recentOrdersQuery->map(function ($order) {
                return [
                    'id' => '#ORD-' . $order->pedido_id,
                    'client' => $order->direccion ? $order->direccion->nombre_contacto : ($order->user->name ?? 'N/A'),
                    'product' => $order->detalles->count() . ' productos',
                    'date' => $order->created_at->format('d M Y'),
                    'total' => '$' . number_format($order->total, 2),
                    'status' => $order->estado,
                    'raw_id' => $order->pedido_id,
                ];
            })->toArray();

        } catch (\Throwable $e) {
            // Si falla por alguna razón (migraciones pendientes, etc.), seguir con valores por defecto
            Log::error('Error calculando estadísticas de productos: ' . $e->getMessage());
        }

        return Inertia::render('Admin/Home_Admin', [
            'auth' => [
                'user' => Auth::user(),
            ],
            'categories' => $categories,
            'totalProducts' => $totalProducts,
            'unitsAddedThisWeek' => $unitsAddedThisWeek,
            'stats' => [
                'ordersToday' => $ordersToday,
                'monthlyIncome' => $monthlyIncome,
                'weeklyIncome' => $weeklyIncome,
            ],
            'recentOrders' => $recentOrders,
        ]);
    })->name('dashboard');

    // Ruta de Pedidos (CLIENTE - Mis Compras)
    Route::get('/pedidos', [OrderController::class, 'index'])->name('orders.index');
    // Aceptar PUT y PATCH para actualizar estado de pedido
    Route::match(['put', 'patch'], '/pedidos/{id}', [OrderController::class, 'update'])->name('orders.update');

    // Ruta de Pedidos (ADMIN - Gestión)
    // Cambiamos la URL y el nombre para evitar colisiones
    Route::get('/admin/pedidos', function () {
        return Inertia::render('Admin/Orders_Admin', [
            'auth' => [
                'user' => Auth::user(),
            ],
            'stats' => [],
            'filters' => [
                'status' => request()->get('status', ''),
                'date' => request()->get('date', ''),
            ]
        ]);
    })->name('admin.orders.index');

    

    Route::get('/clients', [ClientController::class, 'index'])->name('clients.index');

    // Ruta para mostrar el formulario de crear 
    Route::get('/clients/create', [ClientController::class, 'create'])->name('clients.create');

    // 2. Ruta para guardar el nuevo cliente
    Route::post('/clients', [ClientController::class, 'store'])->name('clients.store');

    // Ruta para ver/editar un cliente específico (GET con parámetro)
    Route::get('/clients/{client}', [ClientController::class, 'show'])->name('clients.show');

    // Ruta para eliminar un cliente (DELETE con parámetro)
    Route::delete('/clients/{client}', [ClientController::class, 'destroy'])->name('clients.destroy');

    // Ruta para actualizar un cliente (usada por el formulario)
    Route::put('/clients/{client}', [ClientController::class, 'update'])->name('clients.update');


    // Endpoint ligero JSON para obtener estadísticas rápidas del inventario.
    // Usado por el frontend como fallback para actualizar contadores sin depender
    // de la navegación completa de Inertia.

    // Endpoint de estadísticas en tiempo real para el panel admin
    Route::get('/stats', function () {
        try {
            // Total de productos (conteo de productos únicos)
            $totalProducts = \App\Models\Product::count();

            // Calcular el inicio de la semana actual (lunes)
            $startOfWeek = now()->startOfWeek();

            // Unidades añadidas esta semana (suma del stock de productos creados esta semana)
            $unitsAddedThisWeek = \App\Models\Product::where('created_at', '>=', $startOfWeek)->sum('stock');
        } catch (\Throwable $e) {
            Log::error('Error calculando estadísticas /admin/stats: ' . $e->getMessage());
            $totalProducts = 0;
            $unitsAddedThisWeek = 0;
        }

        return response()->json([
            'totalProducts' => $totalProducts,
            'unitsAddedThisWeek' => $unitsAddedThisWeek,
        ]);
    })->name('stats');

    // Endpoint temporal de debug para verificar que Inertia está enviando los datos
    Route::get('/debug-stats', function () {
        $categories = Category::all(['categoria_id', 'nombre']);
        $totalProducts = \App\Models\Product::count();
        $startOfWeek = now()->startOfWeek();
        $unitsAddedThisWeek = \App\Models\Product::where('created_at', '>=', $startOfWeek)->sum('stock');

        return response()->json([
            'totalProducts' => $totalProducts,
            'unitsAddedThisWeek' => $unitsAddedThisWeek,
            'categories_count' => $categories->count(),
            'inertia_props' => [
                'auth' => ['user' => Auth::user()],
                'categories' => $categories,
                'totalProducts' => $totalProducts,
                'unitsAddedThisWeek' => $unitsAddedThisWeek,
            ]
        ]);
    });

    // Rutas de Productos (Inventario)
    Route::get('/products', [ProductController::class, 'index'])->name('products.index');
    Route::get('/products/create', [ProductController::class, 'create'])->name('products.create');
    Route::post('/products', [ProductController::class, 'store'])->name('products.store');
    Route::get('/products/check-sku', [ProductController::class, 'checkSku'])->name('products.check-sku');
    Route::post('/products/{product}/restore', [ProductController::class, 'restore'])->name('products.restore');

    // Rutas combinadas (Tuya + Develop)
    Route::put('/products/{product}', [ProductController::class, 'update'])->name('products.update')->withTrashed();
    Route::patch('/products/{product}', [ProductController::class, 'update'])->name('products.patch');
    Route::delete('/products/{product}', [ProductController::class, 'destroy'])->name('products.destroy');
    Route::patch('/products/{product}/toggle-status', [ProductController::class, 'toggleStatus'])->name('products.toggle-status');
    Route::get('/inventory', [InventoryController::class, 'index'])->name('inventory.index');

    // Ruta de Perfil del Administrador
    Route::get('/profile', function () {
        return Inertia::render('Admin/Profile', [
            'auth' => [
                'user' => Auth::user(),
            ],
        ]);
    })->name('profile');

    // Rutas de actualización de perfil de administrador
    Route::post('/profile/avatar', [\App\Http\Controllers\Admin\ProfileController::class, 'updateAvatar'])->name('profile.update.avatar');
    Route::delete('/profile/avatar', [\App\Http\Controllers\Admin\ProfileController::class, 'deleteAvatar'])->name('profile.delete.avatar');
    Route::post('/profile/email', [\App\Http\Controllers\Admin\ProfileController::class, 'updateEmail'])->name('profile.update.email');
    Route::post('/profile/password', [\App\Http\Controllers\Admin\ProfileController::class, 'updatePassword'])->name('profile.update.password');
});

// Rutas de Perfil de Usuario
Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

// Página de Error 404 personalizada
Route::fallback(function () {
    return Inertia::render('ErrorPage', [
        'errorCode' => 404,
    ])
        ->toResponse(request())->setStatusCode(404);
})->name('404');

// Páginas estáticas y legales
Route::get('/contactanos', function () {
    return Inertia::render('Contactanos');
})->name('contactanos');

Route::get('/seleccion_de_producto', function () {
    return Inertia::render('Seleccion_de_producto');
})->name('seleccion.de.producto');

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

require __DIR__ . '/auth.php';
