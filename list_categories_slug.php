<?php

use Illuminate\Contracts\Console\Kernel;
use App\Models\Category;
use Illuminate\Support\Facades\Schema;

require __DIR__ . '/vendor/autoload.php';

$app = require_once __DIR__ . '/bootstrap/app.php';

$app->make(Kernel::class)->bootstrap();

// Check if able to access DB
try {
    if (!Schema::hasTable('categories')) {
        echo "Table 'categories' does not exist.\n";
        exit;
    }

    $categories = Category::all(['categoria_id', 'nombre', 'slug']);

    echo "Total Categories: " . $categories->count() . "\n";
    echo sprintf("%-5s | %-30s | %-30s\n", "ID", "Name", "Slug");
    echo str_repeat("-", 70) . "\n";

    foreach ($categories as $cat) {
        echo sprintf("%-5s | %-30s | %-30s\n", $cat->categoria_id, $cat->nombre, $cat->slug);
    }

} catch (\Exception $e) {
    echo "Error: " . $e->getMessage();
}
