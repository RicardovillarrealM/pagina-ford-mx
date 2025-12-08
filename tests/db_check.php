<?php
try {
    $pdo = new PDO('mysql:host=127.0.0.1;dbname=pagina_ford_mx;charset=utf8mb4', 'root', '');
    $stmt = $pdo->query('SELECT COUNT(*) as c FROM users');
    $row = $stmt->fetch(PDO::FETCH_ASSOC);
    echo 'OK - users: '.($row['c'] ?? '0').PHP_EOL;
} catch (PDOException $e) {
    echo 'ERROR: '.$e->getMessage().PHP_EOL;
}
