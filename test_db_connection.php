<?php
$host = '127.0.0.1'; // Force TCP/IP
$dbname = 'pagina_ford_mx'; // Adjust if different
$username = 'root';

echo "Testing Database Connections (Host: $host)...\n";

$passwords = [
    '' => '[EMPTY]',
    'root' => '[ROOT]',
    '1234' => '[1234]',
    'admin' => '[ADMIN]'
];

foreach ($passwords as $pass => $label) {
    echo "Testing password: $label ... ";
    try {
        $dsn = "mysql:host=$host;dbname=$dbname;charset=utf8mb4";
        $options = [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_TIMEOUT => 3, // Fast timeout
        ];

        $pdo = new PDO($dsn, $username, $pass, $options);
        echo "SUCCESS!\n";
        echo "Connected successfully to database '$dbname' with password '$label'.\n";
        exit(0);

    } catch (PDOException $e) {
        echo "FAILED. Error: " . $e->getMessage() . "\n";
    }
}
exit(1);
