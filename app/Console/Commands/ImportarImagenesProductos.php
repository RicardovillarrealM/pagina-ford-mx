<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\DB;
use App\Models\Product;
use Illuminate\Support\Str;

class ImportarImagenesProductos extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'catalogo:imagenes {ruta : Ruta absoluta o relativa a la carpeta raiz PRODUCTOS}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Escanea carpetas locales, mueve imágenes al Storage público y actualiza la columna imagenes del producto';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $rutaRaiz = $this->argument('ruta');

        if (!File::isDirectory($rutaRaiz)) {
            $this->error("❌ La ruta no es un directorio válido: $rutaRaiz");
            return 1;
        }

        $this->info("📂 Iniciando escaneo en: $rutaRaiz");
        
        // Extensiones permitidas
        $allowedExtensions = ['jpg', 'jpeg', 'png', 'webp', 'gif'];
        
        // Contadores
        $processed = 0;
        $updated = 0;
        $errores = [];

        // 1. Obtener todas las subcarpetas de Categorías
        $categorias = File::directories($rutaRaiz);
        $totalCategorias = count($categorias);

        $this->info("Encontradas $totalCategorias categorías.");
        $bar = $this->output->createProgressBar($totalCategorias);
        $bar->start();

        foreach ($categorias as $dirCategoria) {
            // Entramos a la carpeta de Categoria (ej. "Bujias")
            // Ahora buscamos las carpetas de SKU (ej. "DYFS12YPT")
            $skusDirs = File::directories($dirCategoria);

            foreach ($skusDirs as $dirSku) {
                // El nombre de esta carpeta ES el SKU
                $sku = basename($dirSku);

                // 1. Intento Exacto
                $producto = Product::where('sku', $sku)->first();

                // 2. Intento Normalizado (quitando guiones, espacios, etc)
                if (!$producto) {
                    $skuLimpio = preg_replace('/[^A-Za-z0-9]/', '', $sku);
                    if ($skuLimpio !== $sku && strlen($skuLimpio) > 3) {
                         $producto = Product::where('sku', $skuLimpio)->first();
                         if ($producto) {
                             $this->info("   ↪ Match encontrado por normalización: '$sku' -> '$skuLimpio'");
                         }
                    }
                }

                if (!$producto) {
                    // Si sigue sin existir, saltamos
                    $msg = "⚠️ Producto no encontrado para SKU: $sku (Limpio: " . ($skuLimpio ?? $sku) . ")";
                    $this->warn("\n$msg");
                    $errores[] = $msg;
                    continue;
                }

                // Escanear archivos dentro de la carpeta del SKU
                $archivos = File::files($dirSku);
                $imagenesNuevas = [];
                $cambiosRealizados = false;

                foreach ($archivos as $archivo) {
                    if (!in_array(strtolower($archivo->getExtension()), $allowedExtensions)) {
                        continue;
                    }

                    $rutaPublica = $this->procesarImagen($producto, $archivo);
                    if ($rutaPublica) {
                        $imagenesNuevas[] = $rutaPublica;
                        $processed++;
                    }
                }

                // Actualizar el producto si hay imágenes nuevas
                if (count($imagenesNuevas) > 0) {
                    $this->actualizarProducto($producto, $imagenesNuevas);
                    $updated++;
                }
            }
            $bar->advance();
        }

        $bar->finish();
        $this->newLine();

        if (count($errores) > 0) {
            $logPath = storage_path('logs/import_errors_' . date('Y-m-d_H-i-s') . '.txt');
            File::put($logPath, implode(PHP_EOL, $errores));
            $this->error("❌ Se encontraron " . count($errores) . " errores. Log guardado en: $logPath");
        }

        $this->info("✅ Proceso finalizado.");
        $this->info("📸 Imágenes procesadas: $processed");
        $this->info("📦 Productos actualizados: $updated");

        return 0;
    }

    /**
     * Mueve el archivo físico al storage y retorna la ruta relativa.
     */
    private function procesarImagen($producto, $archivoInfo)
    {
        try {
            // 1. Definir ruta destino: products/{sku}/{filename}
            // Limpiamos el nombre del archivo
            $filename = pathinfo($archivoInfo->getFilename(), PATHINFO_FILENAME);
            $extension = $archivoInfo->getExtension();
            $cleanSku = Str::slug($producto->sku);
            $cleanFilename = Str::slug($filename);
            
            // Nombre final
            $newFilename = "{$cleanFilename}.{$extension}";
            
            // Ruta relativa dentro del disco 'public'
            $storagePath = "products/{$cleanSku}"; 
            $fullPath = "$storagePath/$newFilename";

            // 2. Mover archivo al Storage de Laravel (storage/app/public/...)
            // Leemos el contenido
            $fileContents = file_get_contents($archivoInfo->getPathname());
            
            // Guardamos en disco public
            Storage::disk('public')->put($fullPath, $fileContents);

            // Retornamos la ruta relativa que se guardará en la BD (ej. products/SKU/foto.jpg)
            return $fullPath;

        } catch (\Exception $e) {
            $this->error("Error procesando imagen para SKU {$producto->sku}: " . $e->getMessage());
            return null;
        }
    }

    /**
     * Actualiza el registro del producto con las nuevas imágenes.
     */
    private function actualizarProducto($producto, $nuevasImagenes)
    {
        // Obtener imágenes actuales (o array vacío)
        $imagenesActuales = $producto->imagenes ?? [];
        
        // Si no es array (por algún error de datos antiguos), inicializar como array
        if (!is_array($imagenesActuales)) {
            $imagenesActuales = [];
        }

        $dirty = false;

        foreach ($nuevasImagenes as $img) {
            // Evitar duplicados
            if (!in_array($img, $imagenesActuales)) {
                $imagenesActuales[] = $img;
                $dirty = true;
            }
        }

        if ($dirty) {
            $producto->imagenes = $imagenesActuales;

            // Si no tiene imagen principal, asignamos la primera de la lista
            if (empty($producto->imagen_url) && count($imagenesActuales) > 0) {
                // Guardamos la ruta relativa, el Accessor getImagenUrlAttribute se encarga de ponerle 'storage/'
                $producto->imagen_url = $imagenesActuales[0];
            }

            $producto->save();
        }
    }
}
