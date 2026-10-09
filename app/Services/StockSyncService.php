<?php

namespace App\Services;

use Illuminate\Support\Facades\DB;
use Exception;

class StockSyncService
{
    /**
     * Sincroniza las existencias de productos en la base de datos a partir de un archivo de inventario diario (TSV/Excel SAP).
     *
     * @param string $filePath Ruta absoluta al archivo
     * @return array Estadísticas y resultado de la sincronización
     * @throws Exception
     */
    public function syncFromFile(string $filePath): array
    {
        if (!file_exists($filePath) || !is_readable($filePath)) {
            throw new Exception("El archivo no existe o no se puede leer en la ruta: {$filePath}");
        }

        $startTime = microtime(true);
        $f = fopen($filePath, 'r');
        if (!$f) {
            throw new Exception("No se pudo abrir el flujo de lectura del archivo.");
        }

        // 1. Leer encabezados
        $headerLine = fgets($f);
        if ($headerLine === false) {
            fclose($f);
            throw new Exception("El archivo está vacío.");
        }

        $headers = explode("\t", trim($headerLine));
        $matIdx = array_search('Material', $headers);
        $stockIdx = array_search('Stock Almacen', $headers);

        if ($matIdx === false || $stockIdx === false) {
            fclose($f);
            throw new Exception("El archivo no contiene las columnas requeridas: 'Material' y 'Stock Almacen'. Asegúrate de subir el reporte de inventario diario.");
        }

        // 2. Procesar el archivo y sumar el stock por Material de todos los almacenes/centros
        $stockSums = [];
        $totalRows = 0;

        while (($line = fgets($f)) !== false) {
            $totalRows++;
            $cols = explode("\t", trim($line));
            $rawMat = $cols[$matIdx] ?? '';
            if (empty($rawMat)) continue;

            $mat = trim(trim($rawMat, '="'), '"');
            $stockVal = isset($cols[$stockIdx]) ? (float)$cols[$stockIdx] : 0.0;

            if (!isset($stockSums[$mat])) {
                $stockSums[$mat] = 0.0;
            }
            $stockSums[$mat] += $stockVal;
        }
        fclose($f);

        $uniqueMaterials = count($stockSums);

        // 3. Consultar todos los productos actuales de la base de datos
        $dbProducts = DB::table('productos')->pluck('stock', 'sku')->toArray();
        $totalDb = count($dbProducts);

        if ($totalDb === 0) {
            return [
                'total_file_rows' => $totalRows,
                'unique_materials' => $uniqueMaterials,
                'total_products' => 0,
                'with_stock' => 0,
                'zero_stock' => 0,
                'total_units' => 0,
                'duration_seconds' => round(microtime(true) - $startTime, 2),
                'top_products' => [],
            ];
        }

        // 4. Preparar actualizaciones
        $updates = [];
        $withStockCount = 0;
        $zeroStockCount = 0;
        $totalUnits = 0;

        foreach ($dbProducts as $sku => $currentStock) {
            if (isset($stockSums[$sku])) {
                $newStock = max(0, (int) round($stockSums[$sku]));
            } else {
                $newStock = 0; // Si no figura en el reporte diario, su existencia es 0
            }

            $updates[] = [
                'sku' => (string)$sku,
                'stock' => $newStock,
            ];

            if ($newStock > 0) {
                $withStockCount++;
                $totalUnits += $newStock;
            } else {
                $zeroStockCount++;
            }
        }

        // 5. Aplicar actualización mediante tabla temporal (máxima velocidad, compatible con nubes como TiDB)
        try {
            DB::statement("CREATE TEMPORARY TABLE IF NOT EXISTS temp_stock_sync (
                sku VARCHAR(50) NOT NULL PRIMARY KEY,
                stock INT UNSIGNED NOT NULL
            )");
            DB::statement("TRUNCATE TABLE temp_stock_sync");

            $chunks = array_chunk($updates, 500);
            foreach ($chunks as $chunk) {
                $placeholders = [];
                $params = [];
                foreach ($chunk as $item) {
                    $placeholders[] = "(?, ?)";
                    $params[] = $item['sku'];
                    $params[] = $item['stock'];
                }

                $insertSql = "INSERT INTO temp_stock_sync (sku, stock) VALUES " . implode(',', $placeholders);
                DB::insert($insertSql, $params);
            }

            // Sincronizar en una sola sentencia SQL directa
            DB::update("
                UPDATE productos p
                INNER JOIN temp_stock_sync t ON p.sku = t.sku
                SET p.stock = t.stock, p.updated_at = NOW()
            ");

            DB::statement("DROP TEMPORARY TABLE IF EXISTS temp_stock_sync");

        } catch (Exception $e) {
            DB::statement("DROP TEMPORARY TABLE IF EXISTS temp_stock_sync");
            throw $e;
        }

        $duration = round(microtime(true) - $startTime, 2);

        // 6. Obtener Top 5 productos con mayor disponibilidad
        $topProducts = DB::table('productos')
            ->select('sku', 'nombre', 'stock', 'marca_producto')
            ->orderByDesc('stock')
            ->limit(5)
            ->get()
            ->map(function ($p) {
                return [
                    'sku' => $p->sku,
                    'nombre' => $p->nombre,
                    'marca' => $p->marca_producto,
                    'stock' => (int) $p->stock,
                ];
            })
            ->toArray();

        return [
            'total_file_rows' => $totalRows,
            'unique_materials' => $uniqueMaterials,
            'total_products' => $totalDb,
            'with_stock' => $withStockCount,
            'zero_stock' => $zeroStockCount,
            'total_units' => $totalUnits,
            'duration_seconds' => $duration,
            'top_products' => $topProducts,
        ];
    }
}
