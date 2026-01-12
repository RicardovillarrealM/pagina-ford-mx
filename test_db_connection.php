<?php
$dsn = 'mysql:host=localhost;dbname=pagina_ford_mx';
$user = 'root';
$tests = [
    'EMPTY' => '',
    'ROOT' => 'root',
    '1234' => '1234',
    'ADMIN' => 'admin'
];

echo "Testing Database Connections...\n";

foreach ($tests as $label => $pass) {
    echo "Testing password: [$label]... ";
    try {
        $pdo = new PDO($dsn, $user, $pass);
        $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        echo "SUCCESS! Connected.\n";
        exit(0); // Exit with success code if we found a working one
    } catch (PDOException $e) {
        echo "FAILED. Error: " . $e->getMessage() . "\n";
    }
}

echo "All attempts failed.\n";
exit(1);
