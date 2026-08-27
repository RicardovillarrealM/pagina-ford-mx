<?php
require __DIR__ . '/../vendor/autoload.php';
$app = require_once __DIR__ . '/../bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$storagePath = storage_path('app/public');
$avatarsPath = storage_path('app/public/avatars');
$publicStorageLink = public_path('storage');

echo "Storage Path: $storagePath\n";
echo "Writable? " . (is_writable($storagePath) ? 'YES' : 'NO') . "\n";

echo "Avatars Path: $avatarsPath\n";
if (!file_exists($avatarsPath)) {
    echo "Avatars dir does not exist. Attempting to create...\n";
    if (mkdir($avatarsPath, 0755, true)) {
        echo "Created avatars dir.\n";
    } else {
        echo "Failed to create avatars dir.\n";
    }
}
echo "Avatars Writable? " . (is_writable($avatarsPath) ? 'YES' : 'NO') . "\n";

echo "Public Storage Link: $publicStorageLink\n";
if (file_exists($publicStorageLink)) {
    echo "Link exists.\n";
    echo "Is link? " . (is_link($publicStorageLink) ? 'YES' : 'NO') . "\n";
    echo "Targets: " . readlink($publicStorageLink) . "\n";
} else {
    echo "Link DOES NOT exist.\n";
}
