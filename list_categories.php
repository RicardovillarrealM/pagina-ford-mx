<?php

use App\Models\Category;

require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$categories = Category::all(['categoria_id', 'nombre']);
echo "Total Categories: " . $categories->count() . PHP_EOL;
foreach ($categories as $c) {
    echo "ID: {$c->categoria_id} | Name: {$c->nombre}" . PHP_EOL;
}
