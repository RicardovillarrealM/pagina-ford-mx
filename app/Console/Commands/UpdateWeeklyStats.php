<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\Log;

class UpdateWeeklyStats extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'stats:update-weekly';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Actualiza las estadísticas semanales de productos cada viernes';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        try {
            $startOfWeek = now()->startOfWeek();
            
            // Calcular productos agregados esta semana
            $totalProducts = \App\Models\Product::count();
            $unitsAddedThisWeek = \App\Models\Product::where('created_at', '>=', $startOfWeek)->sum('stock');
            
            $this->info("╔══════════════════════════════════════════╗");
            $this->info("║  Actualización de Estadísticas Semanales ║");
            $this->info("╚══════════════════════════════════════════╝");
            $this->newLine();
            $this->line("📊 Total de productos: <fg=green>{$totalProducts}</>");
            $this->line("📦 Unidades añadidas esta semana: <fg=green>{$unitsAddedThisWeek}</>");
            $this->newLine();
            $this->info("✅ Estadísticas actualizadas correctamente");
            
            Log::info('Estadísticas semanales actualizadas', [
                'totalProducts' => $totalProducts,
                'unitsAddedThisWeek' => $unitsAddedThisWeek,
                'fecha' => now()->toDateTimeString()
            ]);
            
            return Command::SUCCESS;
        } catch (\Throwable $e) {
            $this->error("❌ Error al actualizar estadísticas: {$e->getMessage()}");
            Log::error('Error actualizando estadísticas semanales: ' . $e->getMessage());
            return Command::FAILURE;
        }
    }
}
