<?php

use App\Http\Controllers\ProfileController;
use App\Http\Controllers\CategoryController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Auth;
use App\Models\Category;
use App\Http\Controllers\Admin\OrderController;
use App\Http\Controllers\Admin\ProductController; // 
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use App\Http\Controllers\PaymentController;
use App\Http\Controllers\StripeWebhookController;
use App\Http\Controllers\Admin\ClientController;

Route::get('/', function () {
    $user = Auth::user();

    if ($user && ($user->rol ?? null) === 'admin') {
        // Si es admin autenticado, mostrar directamente el panel admin
        return Inertia::render('Admin/Home_Admin', [
            'auth' => [
                'user' => $user,
            ],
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

Route::get('/dashboard', function () {
    return Inertia::render('Dashboard');
})->middleware(['auth', 'verified'])->name('dashboard');


Route::middleware('auth')->group(function () {
    Route::get('/pago-exitoso', [PaymentController::class, 'success'])->name('payment.success');
    Route::get('/pago-cancelado', [PaymentController::class, 'cancel'])->name('payment.cancel');
    // Checkout (Stripe Checkout hosted)
    Route::get('/checkout', [PaymentController::class, 'checkout'])->name('checkout');
    Route::post('/checkout', [PaymentController::class, 'checkout'])->name('checkout.post');
});
// Webhook de Stripe (no requiere auth; Stripe firma las peticiones)
Route::post('/stripe/webhook', [StripeWebhookController::class, 'handle'])->name('stripe.webhook');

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
        return Inertia::render('Admin/Home_Admin', [
            'auth' => [
                'user' => Auth::user(),
            ],
            'categories' => $categories,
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


    Route::get('/products', [ProductController::class, 'index'])->name('products.index');
    Route::get('/products/create', [ProductController::class, 'create'])->name('products.create');
    Route::post('/products', [ProductController::class, 'store'])->name('products.store');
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
