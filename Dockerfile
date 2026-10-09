FROM php:8.3-apache

# Instalar dependencias del sistema y extensiones de PHP
RUN apt-get update && apt-get install -y \
    git \
    curl \
    libpng-dev \
    libonig-dev \
    libxml2-dev \
    zip \
    unzip \
    libzip-dev

RUN docker-php-ext-install pdo_mysql mbstring exif pcntl bcmath gd zip

# Configurar límites de subida de PHP para inventario diario, banners y multimedia (128MB)
RUN echo "upload_max_filesize = 128M\npost_max_size = 128M\nmemory_limit = 512M\nmax_execution_time = 600\n" > /usr/local/etc/php/conf.d/uploads.ini


# Obtener Composer
COPY --from=composer:latest /usr/bin/composer /usr/bin/composer

WORKDIR /var/www/html
COPY . /var/www/html

# Instalar dependencias de PHP
RUN composer install --no-dev --optimize-autoloader --ignore-platform-reqs

# Permisos a storage y bootstrap/cache
RUN chmod -R 777 storage bootstrap/cache

# Configurar Apache DocumentRoot
ENV APACHE_DOCUMENT_ROOT /var/www/html/public
RUN sed -ri -s 's!/var/www/html!${APACHE_DOCUMENT_ROOT}!g' /etc/apache2/sites-available/*.conf
RUN sed -ri -s 's!/var/www/!${APACHE_DOCUMENT_ROOT}!g' /etc/apache2/apache2.conf

# Permitir reescritura para evitar 404
RUN echo '<Directory /var/www/html/public>\n\
    Options Indexes FollowSymLinks\n\
    AllowOverride All\n\
    Require all granted\n\
</Directory>' > /etc/apache2/conf-available/laravel.conf \
    && a2enconf laravel

RUN a2enmod rewrite

# Configurar ServerName para evitar advertencias de Apache
RUN echo "ServerName localhost" >> /etc/apache2/apache2.conf

# Permitir que VirtualHost responda en cualquier puerto
RUN sed -i 's/<VirtualHost \*:80>/<VirtualHost \*:*>/g' /etc/apache2/sites-available/*.conf

# Copiar y dar permisos al script de inicio
COPY docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh
RUN sed -i 's/\r$//' /usr/local/bin/docker-entrypoint.sh && chmod +x /usr/local/bin/docker-entrypoint.sh

# Exponer puertos compatibles con Render (80 y 10000)
EXPOSE 80 10000

# Script de arranque con manejo dinámico de puertos y migraciones
CMD ["/usr/local/bin/docker-entrypoint.sh"]