#!/bin/bash
set -e

# Configurar puerto de Apache según la variable PORT inyectada por Render (por defecto 80 o 10000)
TARGET_PORT="${PORT:-80}"
echo "--> Configuring Apache port to ${TARGET_PORT}..."

if [ "$TARGET_PORT" != "80" ]; then
    sed -i "s/Listen 80/Listen 0.0.0.0:${TARGET_PORT}\nListen 0.0.0.0:80/" /etc/apache2/ports.conf
else
    sed -i "s/Listen 80/Listen 0.0.0.0:80/" /etc/apache2/ports.conf
fi

sed -i "s/<VirtualHost \*:80>/<VirtualHost \*:*>/g" /etc/apache2/sites-available/*.conf

# Silenciar advertencia AH00558
if ! grep -q "ServerName" /etc/apache2/apache2.conf; then
    echo "ServerName localhost" >> /etc/apache2/apache2.conf
fi

echo "--> Running database migrations..."
php artisan migrate --force

echo "--> Ensuring storage symlink..."
php artisan storage:link --force

echo "--> Clearing application caches..."
php artisan config:clear
php artisan cache:clear

echo "--> Apache is listening on port ${TARGET_PORT}. Ready for traffic!"
exec apache2-foreground
