<?php
require __DIR__ . '/../vendor/autoload.php';
$app = require_once __DIR__ . '/../bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use App\Models\Product;

$filePath = __DIR__ . '/../storage/app/productos_para_descripcion.csv';

// Obtener todos los productos activos o inactivos de la base de datos
$products = Product::select('sku', 'nombre', 'marca_producto', 'descripcion')->get();

$handle = fopen($filePath, 'w');

if (!$handle) {
    echo "❌ No se pudo crear el archivo en: $filePath\n";
    exit(1);
}

// Escribir cabecera con UTF-8 BOM para que Excel en Windows lo abra correctamente con acentos
fprintf($handle, chr(0xEF).chr(0xBB).chr(0xBF));

// Cabeceras de columna
fputcsv($handle, ['SKU', 'Nombre', 'Marca', 'Descripcion']);

$count = 0;
foreach ($products as $product) {
    fputcsv($handle, [
        $product->sku,
        $product->nombre,
        $product->marca_producto,
        $product->descripcion ?? ''
    ]);
    $count++;
}

fclose($handle);

echo "✅ Exportación completada con éxito. Se exportaron {$count} productos.\n";
echo "📍 El archivo de plantilla está listo en: $filePath\n";
