# Sistema de Estadísticas Semanales

## Descripción

El sistema muestra en el menú principal (dashboard de administración):
- **Total de productos**: Número de productos únicos registrados en el sistema
- **Unidades añadidas esta semana**: Suma del stock de todos los productos creados desde el lunes de la semana actual

## Actualización Automática

### Comando Artisan
```bash
php artisan stats:update-weekly
```

Este comando recalcula las estadísticas semanales. Se ejecuta automáticamente **cada viernes a las 00:00 hrs** (zona horaria de Ciudad de México).

### Configuración del Scheduler

Para que el comando se ejecute automáticamente, es necesario configurar un **cron job** en el servidor:

#### En Linux/macOS:
```bash
crontab -e
```

Agregar la siguiente línea:
```
* * * * * cd /ruta/a/tu/proyecto && php artisan schedule:run >> /dev/null 2>&1
```

#### En Windows (usando Laragon):
1. Abrir el Administrador de Tareas
2. Crear una nueva tarea programada que ejecute:
```
cd C:\laragon\www\pagina-ford-mx && php artisan schedule:run
```
3. Configurar para que se ejecute cada minuto

### Verificar Tareas Programadas

Para ver todas las tareas programadas en tu aplicación:
```bash
php artisan schedule:list
```

### Ejecutar Manualmente

Si necesitas actualizar las estadísticas manualmente:
```bash
php artisan stats:update-weekly
```

## Lógica de Cálculo

### Total de Productos
```php
\App\Models\Product::count()
```

### Unidades Añadidas Esta Semana
```php
$startOfWeek = now()->startOfWeek(); // Lunes de esta semana
\App\Models\Product::where('created_at', '>=', $startOfWeek)->sum('stock')
```

## Archivos Modificados

- `routes/web.php` - Actualización de endpoints con nuevas estadísticas
- `resources/js/Pages/Admin/Home_Admin.tsx` - Visualización en el dashboard
- `app/Console/Commands/UpdateWeeklyStats.php` - Comando de actualización
- `routes/console.php` - Configuración del scheduler

## Notas Importantes

1. El contador de "unidades esta semana" se resetea automáticamente cada lunes (porque calcula desde `startOfWeek()`)
2. La tarea programada se ejecuta cada viernes para mantener un registro en logs
3. Las estadísticas se calculan en tiempo real al cargar el dashboard
4. No se requiere reiniciar ningún servicio después de agregar productos

## Testing

Puedes probar el comando manualmente:
```bash
php artisan stats:update-weekly
```

Deberías ver una salida similar a:
```
╔══════════════════════════════════════════╗
║  Actualización de Estadísticas Semanales ║
╚══════════════════════════════════════════╝

📊 Total de productos: 150
📦 Unidades añadidas esta semana: 45

✅ Estadísticas actualizadas correctamente
```
