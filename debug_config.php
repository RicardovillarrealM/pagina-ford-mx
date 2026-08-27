<?php
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$config = config('database.connections.mysql');
echo "Current Laravel Config for MySQL:\n";
echo "Host: " . $config['host'] . "\n";
echo "Database: " . $config['database'] . "\n";
echo "Username: " . $config['username'] . "\n";
echo "Password: " . ($config['password'] ? '******' : '(EMPTY)') . "\n";

echo "\nChecking .env file existence:\n";
if (file_exists('.env')) {
    echo ".env found.\n";
    // Read only the DB lines to debug without exposing everything if possible, 
    // or just rely on config. 
    // Let's just rely on config first.
} else {
    echo ".env NOT found!\n";
}
