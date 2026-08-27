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

// --- RUTA RAÍZ (Home Admin vs Welcome) ---
Route::get('/', function () {
    $user = Auth::user();

    if ($user && ($user->rol ?? null) === 'admin') {
        $categories = Category::all(['categoria_id', 'nombre']);
        $totalProducts = \App\Models\Product::count();
        $unitsAddedThisWeek = \App\Models\Product::where('created_at', '>=', now()->startOfWeek())->sum('stock');

        return Inertia::render('Admin/Home_Admin', [
            'auth' => ['user' => $user],
            'categories' => $categories,
            'totalProducts' => $totalProducts,
            'unitsAddedThisWeek' => $unitsAddedThisWeek,
        ]);
    }

    return Inertia::render('Welcome', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
        'laravelVersion' => Application::VERSION,
        'phpVersion' => PHP_VERSION,
        'error' => session('error'),
    ]);
});

// --- RUTAS DE CLIENTE AUTENTICADO ---
Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('/dashboard', fn() => Inertia::render('Dashboard'))->name('dashboard');

    // Proceso de Pago / Checkout
    Route::get('/pago-exitoso', [PaymentController::class, 'success'])->name('payment.success');
    Route::get('/pago-cancelado', [PaymentController::class, 'cancel'])->name('payment.cancel');
    Route::get('/checkout', [PaymentController::class, 'checkout'])->name('checkout');
    Route::post('/checkout', [PaymentController::class, 'checkout'])->name('checkout.post');
    Route::get('/checkout/delivery', [PaymentController::class, 'delivery'])->name('checkout.delivery');
    Route::post('/checkout/delivery', [PaymentController::class, 'saveDelivery'])->name('checkout.delivery.post');
    Route::post('/checkout/pickup', [PaymentController::class, 'savePickup'])->name('checkout.pickup.save');
    Route::post('/checkout/use-address/{id}', [PaymentController::class, 'useAddress'])->name('checkout.use-address');
    Route::get('/checkout/address/{id}/edit', [PaymentController::class, 'editAddress'])->name('checkout.address.edit');
    Route::put('/checkout/address/{id}', [PaymentController::class, 'updateAddress'])->name('checkout.address.update');

    // Mis Compras (User View)
    Route::get('/mis-compras', [App\Http\Controllers\OrderController::class, 'index'])->name('orders.index');
    Route::get('/mis-compras/{id}', [App\Http\Controllers\OrderController::class, 'show'])->name('orders.show');

    // Reviews
    Route::post('/reviews', [App\Http\Controllers\ReviewController::class, 'store'])->name('reviews.store');
    Route::delete('/reviews/{review}', [App\Http\Controllers\ReviewController::class, 'destroy'])->name('reviews.destroy');
});

// --- RUTAS DE ADMINISTRACIÓN ---
Route::middleware(['auth', 'admin'])->prefix('admin')->name('admin.')->group(function () {

    // Dashboard Admin Principal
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
            // Últimos 5 pedidos para el dashboard (paginados)
            $recentOrders = \App\Models\Pedido::with(['user', 'direccion', 'detalles.producto'])
                ->orderBy('created_at', 'desc')
                ->paginate(5)
                ->through(function ($order) {
                    return [
                        'id' => '#ORD-' . $order->pedido_id,
                        'client' => $order->direccion ? $order->direccion->nombre_contacto : ($order->user->name ?? 'N/A'),
                        'product' => $order->detalles->sum('cantidad') . ' pzs',
                        'date' => $order->created_at->format('d M Y'),
                        'total' => '$' . number_format($order->total, 2),
                        'status' => $order->estado,
                        'raw_id' => $order->pedido_id,
                    ];
                });

        } catch (\Throwable $e) {
            // Si falla por alguna razón (migraciones pendientes, etc.), seguir con valores por defecto
            Log::error('Error calculando estadísticas de productos: ' . $e->getMessage());
        }

        // Datos para la Gráfica de Ingresos (Últimos 7 días)
        $revenueChartData = [];
        try {
            for ($i = 6; $i >= 0; $i--) {
                $date = now()->subDays($i);
                $dailyRevenue = \App\Models\Pedido::where('estado', 'pagado')
                    ->whereDate('created_at', $date)
                    ->sum('total');

                $revenueChartData[] = [
                    'name' => $date->format('D'), // Mon, Tue...
                    'value' => (float) $dailyRevenue,
                    'fullDate' => $date->format('d M Y')
                ];
            }
        } catch (\Throwable $e) {
            Log::error('Error calculando gráfica de ingresos: ' . $e->getMessage());
        }

        // Productos con Stock Bajo (< 5)
        $lowStockProducts = [];
        try {
            $lowStockProducts = \App\Models\Product::where('stock', '<=', 5)
                ->select('producto_id', 'nombre', 'stock', 'imagen_url')
                ->limit(5)
                ->get();
        } catch (\Throwable $e) {
            Log::error('Error obteniendo productos low stock: ' . $e->getMessage());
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
            'revenueChartData' => $revenueChartData,
            'lowStockProducts' => $lowStockProducts,
        ]);
    })->name('dashboard');

    // Ruta de Pedidos (CLIENTE - Mis Compras)
    Route::get('/orders', [OrderController::class, 'index'])->name('orders.index');
    // Aceptar PUT y PATCH para actualizar estado de pedido
    Route::match(['put', 'patch'], '/orders/{id}', [OrderController::class, 'update'])->name('orders.update');

    // Ruta de Pedidos (ADMIN - Gestión)
    // Cambiamos la URL y el nombre para evitar colisiones
    Route::prefix('admin')->name('admin.')->group(function () {
        Route::get('/orders', [OrderController::class, 'index'])->name('orders.index');
        Route::put('/orders/{id}', [OrderController::class, 'update'])->name('orders.update');
        Route::put('/orders/{id}/address', [OrderController::class, 'updateAddress'])->name('orders.updateAddress');
        Route::get('/orders/{id}/invoice', [OrderController::class, 'generateInvoice'])->name('orders.invoice');
    });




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



    // GESTIÓN DE PEDIDOS (ADMIN) - Consolidado
    Route::get('/orders', [OrderController::class, 'index'])->name('orders.index');
    Route::put('/orders/{id}', [OrderController::class, 'update'])->name('orders.update');
    Route::put('/orders/{id}/address', [OrderController::class, 'updateAddress'])->name('orders.updateAddress');
    Route::put('/orders/{id}/verify-pickup', [OrderController::class, 'verifyPickup'])->name('orders.verifyPickup');
    Route::put('/orders/{id}/verify-pickup', [OrderController::class, 'verifyPickup'])->name('orders.verifyPickup');
    Route::post('/orders/verify-token', [OrderController::class, 'verifyToken'])->name('orders.verifyToken');
    Route::post('/orders/lookup-token', [OrderController::class, 'lookupToken'])->name('orders.lookupToken');
    Route::get('/orders/{id}/invoice', [OrderController::class, 'generateInvoice'])->name('orders.invoice');
    Route::delete('/orders/{id}', [OrderController::class, 'destroy'])->name('orders.destroy');
    Route::post('/orders/{id}/restore', [OrderController::class, 'restore'])->name('orders.restore');

    // Vista dedicada para verificar entrega
    Route::get('/pickup-verification', fn() => Inertia::render('Admin/PickupVerification'))->name('pickup-verification');

    // Gestión de Clientes
    Route::resource('clients', ClientController::class);

    // Inventario y Productos
    Route::get('/inventory', [InventoryController::class, 'index'])->name('inventory.index');
    Route::get('/products/check-sku', [ProductController::class, 'checkSku'])->name('products.check-sku');
    Route::post('/products/{product}/restore', [ProductController::class, 'restore'])->name('products.restore');
    Route::resource('products', ProductController::class)->names('products');
    Route::patch('/products/{product}/toggle-status', [ProductController::class, 'toggleStatus'])->name('products.toggle-status');

    // Perfil Admin
    Route::get('/profile', fn() => Inertia::render('Admin/Profile', ['auth' => ['user' => Auth::user()]]))->name('profile');
    Route::post('/profile/avatar', [\App\Http\Controllers\Admin\ProfileController::class, 'updateAvatar'])->name('profile.update.avatar');
    Route::delete('/profile/avatar', [\App\Http\Controllers\Admin\ProfileController::class, 'deleteAvatar'])->name('profile.delete.avatar');
    Route::post('/profile/email', [\App\Http\Controllers\Admin\ProfileController::class, 'updateEmail'])->name('profile.update.email');
    Route::post('/profile/password', [\App\Http\Controllers\Admin\ProfileController::class, 'updatePassword'])->name('profile.update.password');

    // Stats endpoint JSON
    Route::get('/stats', function () {
        return response()->json([
            'totalProducts' => \App\Models\Product::count(),
            'unitsAddedThisWeek' => \App\Models\Product::where('created_at', '>=', now()->startOfWeek())->sum('stock'),
        ]);
    })->name('stats');
});

// --- RUTAS PÚBLICAS Y LEGALES ---
Route::post('/stripe/webhook', [StripeWebhookController::class, 'handle'])->name('stripe.webhook');
Route::post('/chatbot/check-status', [\App\Http\Controllers\OrderController::class, 'checkStatus'])->name('chatbot.check-status');
Route::get('auth/google', [SocialAuthController::class, 'redirectToGoogle'])->name('auth.google');
Route::get('auth/google/callback', [SocialAuthController::class, 'handleGoogleCallback']);

Route::get('/categoria/{category}', [CategoryController::class, 'show'])->name('categoria.show');
Route::get('/carrito', fn() => Inertia::render('Carrito'))->name('cart');
Route::get('/producto/{product}', [ProductPublicController::class, 'show'])->name('product.show');

// API Search Route
Route::get('/api/products/search', [ProductPublicController::class, 'search'])->name('api.products.search');

Route::middleware('auth')->get('/favoritos', fn() => Inertia::render('Favoritos'))->name('favoritos');

// Páginas estáticas
Route::get('/contactanos', fn() => Inertia::render('Contactanos'))->name('contactanos');
Route::get('/terminos-y-condiciones', fn() => Inertia::render('terminos'))->name('terminos');
Route::get('/aviso-de-privacidad', fn() => Inertia::render('aviso'))->name('aviso');
Route::get('/envios-y-devoluciones', fn() => Inertia::render('envios'))->name('envios');
Route::get('/aviso-facturacion', fn() => Inertia::render('AvisoFacturacion'))->name('aviso-facturacion');
Route::get('/ayuda', fn() => Inertia::render('Help/Index'))->name('help.index');

// Perfil de Usuario estándar
Route::middleware('auth')->group(function () {
    Route::get('/user/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/user/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::put('/user/profile/email', [ProfileController::class, 'updateEmail'])->name('profile.email.update');
    Route::post('/user/profile/avatar', [ProfileController::class, 'updateAvatar'])->name('profile.avatar.update');
    Route::delete('/user/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');

    // Address Management Routes
    Route::post('/user/profile/address', [ProfileController::class, 'storeAddress'])->name('profile.address.store');
    Route::put('/user/profile/address/{address}', [ProfileController::class, 'updateAddress'])->name('profile.address.update');
    Route::delete('/user/profile/address/{address}', [ProfileController::class, 'destroyAddress'])->name('profile.address.destroy');
});

// API de Códigos Postales
Route::prefix('api')->group(function () {
    Route::get('/postal-codes/{cp}', [App\Http\Controllers\PostalCodeController::class, 'search'])->name('postal.search');
    Route::get('/states', [App\Http\Controllers\PostalCodeController::class, 'getStates'])->name('postal.states');
    Route::get('/states/{state}/municipalities', [App\Http\Controllers\PostalCodeController::class, 'getMunicipalities'])->name('postal.municipalities');
    Route::get('/states/{state}/municipalities/{municipality}/colonias', [App\Http\Controllers\PostalCodeController::class, 'getColoniasByMuni'])->name('postal.colonias-by-muni');

    // Vehicle Data API
    Route::controller(\App\Http\Controllers\VehicleController::class)->group(function () {
        Route::get('/vehicles/brands', 'getBrands');
        Route::get('/vehicles/models/{brand}', 'getModels');
        Route::get('/vehicles/versions/{model}', 'getVersions');
    });
});

// Fallback 404
Route::fallback(fn() => Inertia::render('ErrorPage', ['errorCode' => 404])->toResponse(request())->setStatusCode(404))->name('404');



require __DIR__ . '/auth.php';
