<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

require __DIR__.'/vendor/autoload.php';

$app = require_once __DIR__.'/bootstrap/app.php';

$kernel = $app->make(Illuminate\Contracts\Http\Kernel::class);
$kernel->bootstrap();

// Create request for /admin
$request = Request::create('/admin', 'GET');
$app->instance('request', $request);

// Find the admin user
$user = \App\Models\User::where('rol', 'admin')->first();

if (!$user) {
    echo "No admin user found!\n";
    exit(1);
}

// Log in the user
Auth::guard('web')->setUser($user);

// Handle request
$response = $kernel->handle($request);

echo "Status Code: " . $response->getStatusCode() . "\n";
echo "Headers: " . json_encode($response->headers->all(), JSON_PRETTY_PRINT) . "\n";
echo "Content length: " . strlen($response->getContent()) . "\n";
// Let's print the first 2000 characters of the content
echo "Content preview:\n" . substr($response->getContent(), 0, 2000) . "\n";

$kernel->terminate($request, $response);
