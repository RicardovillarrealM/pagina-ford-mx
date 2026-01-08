<?php
$file = __DIR__ . '/../storage/app/catalogo.csv';
if (!file_exists($file)) {
    echo "File not found: $file\n";
    exit(1);
}
if (($handle = fopen($file, "r")) !== FALSE) {
    for ($i = 0; $i < 5; $i++) {
        $line = fgets($handle);
        echo "Line $i: " . trim($line) . "\n";
    }
    fclose($handle);
}
