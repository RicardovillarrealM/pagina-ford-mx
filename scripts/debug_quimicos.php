<?php

require __DIR__ . '/../vendor/autoload.php';

$app = require_once __DIR__ . '/../bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\Category;
use App\Models\Product;

echo "Analizando categoría 'Químicos'...\n";

$cat = Category::where('nombre', 'like', '%Químicos%')->first();

if (!$cat) {
    echo "No se encontró la categoría 'Químicos'.\n";
    // Listar algunas categorías parecidas
    $cats = Category::where('nombre', 'like', '%Qui%')->get();
    echo "Categorías similares encontradas: " . $cats->pluck('nombre')->implode(', ') . "\n";
    exit;
}

echo "Categoría ID: " . $cat->categoria_id . " - Nombre: " . $cat->nombre . "\n";

$products = Product::where('categoria_id', $cat->categoria_id)->get();
$countWithImages = 0;

foreach ($products as $p) {
    if (!empty($p->imagenes) && count($p->imagenes) > 0) {
        echo "✅ [SKU: {$p->sku}] {$p->nombre} - " . count($p->imagenes) . " imágenes\n";
        $countWithImages++;
    }
}

if ($countWithImages == 0) {
    echo "⚠️ Ningún producto en esta categoría tiene imágenes.\n";
} else {
    echo "\nTotal encontrados: $countWithImages\n";
}
