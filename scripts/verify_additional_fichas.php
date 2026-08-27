<?php
require __DIR__ . '/../vendor/autoload.php';
$app = require_once __DIR__ . '/../bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use App\Models\Product;

$skuToCheck = 'M-C2A-DGL';
$product = Product::where('sku', $skuToCheck)->first();

if ($product) {
    echo "✅ Producto Encontrado:\n";
    echo "   - ID: {$product->producto_id}\n";
    echo "   - Nombre: {$product->nombre}\n";
    echo "   - SKU: {$product->sku}\n";
    echo "   - Marca: {$product->marca_producto}\n";
    echo "   - Categoria ID: {$product->categoria_id}\n";
    echo "   - Precio: \${$product->precio}\n";
    echo "   - Stock: {$product->stock}\n";
    echo "   - Atributos (Ficha Técnica):\n";
    if (is_array($product->atributos)) {
        foreach ($product->atributos as $key => $value) {
            echo "     * $key: $value\n";
        }
    } else {
        echo "     (Vacío o no decodificado: " . json_encode($product->atributos) . ")\n";
    }
} else {
    echo "❌ No se encontró el producto con SKU: $skuToCheck\n";
    
    // Buscar alguno con atributos poblados para verificar
    $sample = Product::whereNotNull('atributos')
        ->where('atributos', '<>', '[]')
        ->where('atributos', '<>', '')
        ->latest('updated_at')
        ->first();
        
    if ($sample) {
        echo "\n💡 Producto de ejemplo con atributos poblados recientemente:\n";
        echo "   - SKU: {$sample->sku}\n";
        echo "   - Nombre: {$sample->nombre}\n";
        echo "   - Atributos: " . json_encode($sample->atributos, JSON_UNESCAPED_UNICODE) . "\n";
    } else {
        echo "\n❌ No se encontraron productos con atributos poblados.\n";
    }
}
