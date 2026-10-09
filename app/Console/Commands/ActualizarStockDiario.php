<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Services\StockSyncService;

class ActualizarStockDiario extends Command
{
    /**
     * El nombre y la firma del comando en la consola.
     */
    protected $signature = 'stock:actualizar {file? : Ruta al archivo (por defecto Inventario_diario.xls)}';

    /**
     * La descripción del comando.
     */
    protected $description = 'Actualiza el stock real de los productos en la tienda web sumando las existencias de todos los almacenes/centros desde Inventario_diario.xls';

    /**
     * Ejecuta el comando.
     */
    public function handle(StockSyncService $stockService)
    {
        $this->info('====================================================');
        $this->info('🚀 Sincronización de Stock Real - Ford / Motorcraft');
        $this->info('====================================================');

        $fileName = $this->argument('file') ?? 'Inventario_diario.xls';

        // Resolver la ruta del archivo (raíz del proyecto o storage/app)
        $filePath = base_path($fileName);
        if (!file_exists($filePath)) {
            $filePath = storage_path('app/' . $fileName);
        }

        if (!file_exists($filePath)) {
            $this->error("❌ El archivo no existe en la ruta: {$filePath}");
            return 1;
        }

        $this->info("📂 Leyendo archivo: {$filePath}");
        $this->info("⏳ Procesando existencias y sincronizando base de datos...");

        try {
            $stats = $stockService->syncFromFile($filePath);

            $this->info("====================================================");
            $this->info("🎉 ¡Sincronización de Stock Finalizada con Éxito!");
            $this->info("====================================================");
            $this->line("✔️ Filas procesadas en archivo: " . number_format($stats['total_file_rows']));
            $this->line("✔️ Materiales únicos en archivo: " . number_format($stats['unique_materials']));
            $this->line("✔️ Productos sincronizados en tienda: " . number_format($stats['total_products']));
            $this->line("🟢 Productos con stock disponible (> 0): " . number_format($stats['with_stock']));
            $this->line("🔴 Productos agotados (stock = 0): " . number_format($stats['zero_stock']));
            $this->line("📦 Total de unidades físicas en tienda: " . number_format($stats['total_units']));
            $this->line("⏱️ Tiempo total de ejecución: {$stats['duration_seconds']}s");
            $this->info("====================================================");

            if (!empty($stats['top_products'])) {
                $this->info("\n🔝 Top 5 productos con mayor disponibilidad:");
                $tableData = [];
                foreach ($stats['top_products'] as $tp) {
                    $tableData[] = [
                        $tp['sku'],
                        mb_strimwidth($tp['nombre'], 0, 45, '...'),
                        $tp['marca'],
                        number_format($tp['stock']) . ' u.'
                    ];
                }
                $this->table(['SKU', 'Nombre', 'Marca', 'Stock Total'], $tableData);
            }

            return 0;

        } catch (\Exception $e) {
            $this->error("\n❌ Error durante la sincronización: " . $e->getMessage());
            return 1;
        }
    }
}
