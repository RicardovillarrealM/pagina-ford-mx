<?php
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use App\Models\Product;
use Illuminate\Support\Facades\DB;

try {
    echo "Current Product Count: " . Product::count() . "\n";

    DB::statement('SET FOREIGN_KEY_CHECKS=0;');
    Product::truncate();
    DB::statement('SET FOREIGN_KEY_CHECKS=1;');

    echo "All products deleted successfully.\n";
    echo "New Product Count: " . Product::count() . "\n";
} catch (\Exception $e) {
    echo "Error: " . $e->getMessage() . "\n";
}
