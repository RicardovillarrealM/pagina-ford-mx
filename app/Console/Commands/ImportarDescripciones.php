<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

class ImportarDescripciones extends Command
{
    protected $signature = 'importar:descripciones';
    protected $description = 'Importa descripciones de productos de forma incremental desde productos_para_descripcion.csv';

    public function handle()
    {
        $this->info('🚀 Iniciando la importación de descripciones de productos...');

        $filePath = storage_path('app/productos_para_descripcion.csv');

        if (!file_exists($filePath)) {
            $this->error("❌ El archivo no existe en la ruta: {$filePath}");
            return 1;
        }

        $handle = fopen($filePath, 'r');
        if (!$handle) {
            $this->error("❌ No se pudo abrir el archivo CSV.");
            return 1;
        }

        // Leer cabecera (y saltar BOM de UTF-8 si existe, aunque el archivo sea Windows-1252)
        $bom = fread($handle, 3);
        if ($bom !== "\xEF\xBB\xBF") {
            rewind($handle); // Regresar al inicio si no hay BOM
        }

        $headerLine = fgets($handle);
        if (!$headerLine) {
            $this->error("❌ El archivo CSV está vacío o no se puede leer.");
            fclose($handle);
            return 1;
        }

        // Limpiar saltos de línea y comas/comillas externas de la cabecera
        $headerLine = trim($headerLine, "\r\n");
        $headerLine = preg_replace('/,*$/', '', $headerLine);
        if (str_starts_with($headerLine, '"') && str_ends_with($headerLine, '"')) {
            $headerLine = substr($headerLine, 1, -1);
        }

        $header = explode("\t", $headerLine);
        if (count($header) < 4) {
            $this->error("❌ Estructura de cabeceras de CSV inválida. Debe contener al menos: SKU, Nombre, Marca, Descripcion");
            fclose($handle);
            return 1;
        }

        $totalProcesados = 0;
        $totalActualizados = 0;
        $totalSinCambios = 0;
        $totalNoEncontrados = 0;

        while (($line = fgets($handle)) !== false) {
            // Trim newlines
            $line = trim($line, "\r\n");
            if (empty($line)) {
                continue;
            }

            $fields = explode("\t", $line);
            if (count($fields) < 4) {
                continue;
            }

            // Clean fields individually (trim spaces, double and single quotes)
            $sku = trim($fields[0], " \t\n\r\0\x0B\"'");
            $nombre = trim($fields[1], " \t\n\r\0\x0B\"'");
            $marca = trim($fields[2], " \t\n\r\0\x0B\"'");
            $nuevaDescripcion = trim($fields[3]);

            if (empty($sku)) {
                continue;
            }

            // Clean Description quotes and commas
            $nuevaDescripcion = preg_replace('/^["\s,]+|["\s,]+$/', '', $nuevaDescripcion);
            $nuevaDescripcion = str_replace('""', '"', $nuevaDescripcion);

            // Convertir codificación Windows-1252 a UTF-8
            $sku = mb_convert_encoding($sku, 'UTF-8', 'Windows-1252');
            $nombre = mb_convert_encoding($nombre, 'UTF-8', 'Windows-1252');
            $marca = mb_convert_encoding($marca, 'UTF-8', 'Windows-1252');
            $nuevaDescripcion = mb_convert_encoding($nuevaDescripcion, 'UTF-8', 'Windows-1252');

            $sku = trim($sku);
            $nuevaDescripcion = trim($nuevaDescripcion);

            $totalProcesados++;

            // Buscar el producto por SKU
            $producto = DB::table('productos')->where('sku', $sku)->first();

            if ($producto) {
                $descripcionActual = trim($producto->descripcion ?? '');

                if ($descripcionActual !== $nuevaDescripcion) {
                    // Actualizar descripción
                    DB::table('productos')
                        ->where('producto_id', $producto->producto_id)
                        ->update([
                            'descripcion' => $nuevaDescripcion,
                            'updated_at' => now(),
                        ]);
                    $totalActualizados++;
                } else {
                    $totalSinCambios++;
                }
            } else {
                $totalNoEncontrados++;
            }
        }

        fclose($handle);

        $this->info("✅ Proceso de importación de descripciones completado.");
        $this->info("   - Total filas leídas: {$totalProcesados}");
        $this->info("   - Descripciones actualizadas: {$totalActualizados}");
        $this->info("   - Sin cambios (idénticas): {$totalSinCambios}");
        $this->info("   - Productos no encontrados en BD: {$totalNoEncontrados}");

        return 0;
    }
}
