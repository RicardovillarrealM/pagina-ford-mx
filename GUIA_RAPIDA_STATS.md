# Guía Rápida - Estadísticas de Productos

## ✅ Implementación Completada

Se ha implementado un sistema de estadísticas que muestra en la tarjeta del menú principal:

### 📊 Lo que muestra la tarjeta:
- **Productos en Stock**: Número total de productos únicos en el catálogo
- **Unidades esta semana**: Suma del stock de productos añadidos desde el lunes de esta semana

### 🔄 Actualización Automática:
- Se ejecuta **cada viernes a las 00:00 hrs** (zona horaria México)
- Recalcula automáticamente las estadísticas
- Se resetea cada lunes (inicio de semana)

### 📝 Comandos Útiles:

#### Ver estadísticas actuales:
```bash
php artisan stats:update-weekly
```

#### Listar tareas programadas:
```bash
php artisan schedule:list
```

#### Ejecutar el scheduler manualmente (para pruebas):
```bash
php artisan schedule:run
```

### 🚀 Para Activar en Producción:

#### Opción 1: Cron Job (Linux/macOS)
```bash
crontab -e
```
Agregar:
```
* * * * * cd /ruta/a/pagina-ford-mx && php artisan schedule:run >> /dev/null 2>&1
```

#### Opción 2: Tarea Programada (Windows/Laragon)
1. Abrir "Administrador de Tareas"
2. Crear nueva tarea básica
3. Nombre: "Laravel Scheduler - Ford"
4. Desencadenador: Diariamente
5. Acción: Iniciar programa
6. Programa: `php`
7. Argumentos: `artisan schedule:run`
8. Iniciar en: `C:\laragon\www\pagina-ford-mx`
9. Configurar repetición cada 1 minuto

### 🎯 Ejemplo de Salida:

Cuando ejecutes `php artisan stats:update-weekly` verás:
```
╔══════════════════════════════════════════╗
║  Actualización de Estadísticas Semanales ║
╚══════════════════════════════════════════╝

📊 Total de productos: 3
📦 Unidades añadidas esta semana: 26

✅ Estadísticas actualizadas correctamente
```

### 📂 Archivos Creados/Modificados:

✅ `routes/web.php` - Endpoints actualizados
✅ `resources/js/Pages/Admin/Home_Admin.tsx` - Frontend actualizado
✅ `app/Console/Commands/UpdateWeeklyStats.php` - Comando nuevo
✅ `routes/console.php` - Scheduler configurado
✅ `README_STATS.md` - Documentación completa
✅ `GUIA_RAPIDA_STATS.md` - Esta guía

### 🔍 Verificación:

1. ✅ Comando funciona: `php artisan stats:update-weekly`
2. ✅ Scheduler configurado: `php artisan schedule:list`
3. ✅ Ruta del dashboard: `php artisan route:list --name=admin.dashboard`
4. ✅ Sin errores TypeScript en Home_Admin.tsx

### 💡 Notas Importantes:

- Las estadísticas se calculan **en tiempo real** al cargar el dashboard
- El comando del viernes es para **registro en logs** y mantener consistencia
- No necesitas reiniciar servicios al agregar productos
- La semana comienza el **lunes** (estándar ISO)

---

**Estado**: ✅ **IMPLEMENTADO Y PROBADO**
**Fecha**: 11 de diciembre de 2025
