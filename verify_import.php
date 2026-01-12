<?php
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use App\Models\Product;

echo "Total Products: " . Product::count() . "\n";
echo "Products by Brand:\n";
$brands = Product::select('marca_producto', \Illuminate\Support\Facades\DB::raw('count(*) as total'))
    ->groupBy('marca_producto')
    ->get();

foreach ($brands as $b) {
    echo " - {$b->marca_producto}: {$b->total}\n";
}

echo "\nSample Motorcraft Product:\n";
$sample = Product::where('marca_producto', 'Motorcraft')->first();
if ($sample) {
    echo "Name: {$sample->nombre}\n";
    echo "SKU: {$sample->sku}\n";
    echo "Category ID: {$sample->categoria_id}\n";
} else {
    echo "No Motorcraft products found.\n";
}
