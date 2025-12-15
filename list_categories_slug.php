<?php

use App\Models\Category;

require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

// Force fresh query to bypass any lingering connection weirdness
$categories = Category::on('mysql')->get(['categoria_id', 'nombre', 'slug']);
echo "Total Categories: " . $categories->count() . PHP_EOL;
foreach ($categories as $c) {
    echo "ID: {$c->categoria_id} | Name: {$c->nombre} | Slug: {$c->slug}" . PHP_EOL;
}
