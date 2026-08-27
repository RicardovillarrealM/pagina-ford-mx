<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\Product;
use App\Models\VehicleBrand;
use App\Models\VehicleModel;
use App\Models\VehicleVersion;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class ImportarCompatibilidad extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'importar:compatibilidad {archivo : La ruta al archivo CSV}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Importa compatibilidades de vehículos desde un archivo CSV a los productos.';

    /**
     * Map cache for normalization
     */
    protected $brandsMap = [];
    protected $modelsMap = []; // ['FORD' => ['FOCUS' => 'Focus']]

    // Cache maps for IDs to speed up relational sync
    protected $brandIdCache = [];
    protected $modelIdCache = [];
    protected $versionIdCache = [];
    protected $vehiculoIdCache = [];

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $archivo = $this->argument('archivo');
        
        if (!file_exists($archivo) && file_exists(storage_path('app/' . $archivo))) {
            $archivo = storage_path('app/' . $archivo);
        }

        if (!file_exists($archivo)) {
            $this->error("El archivo no existe: $archivo");
            return 1;
        }

        $this->info("Leyendo archivo: $archivo");

        // 1. Cargar datos de normalización (Marcas y Modelos de la DB)
        $this->loadNormalizationData();

        // 2. Leer CSV y Agrupar por SKU
        $data = $this->parseCsv($archivo);
        
        if (empty($data)) {
            $this->warn("No se encontraron datos válidos en el CSV.");
            return 0;
        }

        $totalSkus = count($data);
        $this->info("Se encontraron $totalSkus productos con compatibilidades.");

        $bar = $this->output->createProgressBar($totalSkus);
        $bar->start();

        // 3. Procesar y Actualizar
        $updated = 0;
        $skipped = 0;

        foreach ($data as $sku => $compatibilities) {
            $product = Product::where('sku', $sku)->first();

            if (!$product) {
                // $this->warn("Producto no encontrado: $sku"); // Comentado para no ensuciar la barra
                $skipped++;
                $bar->advance();
                continue;
            }

            // Guardar JSON
            // Aseguramos que sea un array indexado
            $product->compatibilidad = array_values($compatibilities);
            $product->save();

            // Sincronizar compatibilidad en tablas relacionales
            $this->syncRelationalCompatibility($product, $compatibilities);
            
            $updated++;
            $bar->advance();
        }

        $bar->finish();
        $this->newLine();
        $this->info("Proceso completado.");
        $this->info("Productos actualizados: $updated");
        $this->info("Productos no encontrados (SKU): $skipped");

        return 0;
    }

    /**
     * Lee el CSV y devuelve un array agrupado por SKU:
     * [
     *   'SKU123' => [
     *       ['marca' => 'Ford', 'modelo' => 'Focus', 'version' => 'SE', 'anios' => ['2012', '2013']]
     *   ]
     * ]
     */
    private function parseCsv($path)
    {
        $handle = fopen($path, 'r');
        if (!$handle) return [];

        // Leer cabecera
        // Esperadp: MARCA,VEHÍCULO,VERSIÓN VEHÍCULO,AÑO INICIAL,AÑOS COBERTURA,NO. DE PARTE
        $header = fgetcsv($handle, 0, ','); // Asumimos coma
        
        // Mapa de indices
        $idx = [
            'MARCA' => -1,
            'VEHÍCULO' => -1,
            'VERSIÓN' => -1,
            'AÑOS_COBERTURA' => -1,
            'SKU' => -1
        ];

        // Normalizamos cabechera para buscar
        foreach ($header as $i => $col) {
            $col = mb_strtoupper(trim($this->removeBom($col)));
            if (str_contains($col, 'MARCA')) $idx['MARCA'] = $i;
            if (str_contains($col, 'VEHÍCULO') || str_contains($col, 'VEHICULO')) {
                if (str_contains($col, 'VERSIÓN') || str_contains($col, 'VERSION')) {
                    $idx['VERSIÓN'] = $i;
                } else {
                    $idx['VEHÍCULO'] = $i;
                }
            }
            if (str_contains($col, 'COBERTURA')) $idx['AÑOS_COBERTURA'] = $i;
            if (str_contains($col, 'NO. DE PARTE') || str_contains($col, 'SKU')) $idx['SKU'] = $i;
        }

        if (in_array(-1, $idx)) {
            $this->error("No se encontraron todas las columnas necesarias. Indices detectados: " . json_encode($idx));
            fclose($handle);
            return [];
        }

        $grouped = [];

        while (($row = fgetcsv($handle, 0, ',')) !== false) {
            // Validar longitud
            if (count($row) < count($header)) continue;

            $sku = trim($row[$idx['SKU']]);
            if (empty($sku)) continue;

            $marcaRaw = trim($row[$idx['MARCA']]);
            $modeloRaw = trim($row[$idx['VEHÍCULO']]);
            $versionRaw = trim($row[$idx['VERSIÓN']]); // Puede ser vacio
            $aniosRaw = trim($row[$idx['AÑOS_COBERTURA']]);
            $anoInicialRaw = isset($header[$idx['AÑOS_COBERTURA']-1]) ? trim($row[$idx['AÑOS_COBERTURA']-1]) : null; // Hacky fallback if needed

            // --- Logica TODOS / Universal ---
            if (strtoupper($marcaRaw) === 'TODOS') {
                $marca = 'TODOS';
                $modelo = 'TODOS';
                $version = 'TODOS';
            } else {
                // Normalizar Marca y Modelo
                $marca = $this->normalizeBrand($marcaRaw);
                // Si es TODOS en vehiculo
                if (strtoupper($modeloRaw) === 'TODOS') {
                    $modelo = 'TODOS';
                } else {
                    $modelo = $this->normalizeModel($marca, $modeloRaw);
                }
                
                // Version
                if (strtoupper($versionRaw) === 'TODOS') {
                    $version = 'TODOS';
                } else {
                    $version = $versionRaw; // Version se queda raw por ahora, muy variable
                }
            }

            // --- Logica Años ---
            $anios = $this->parseYears($aniosRaw, $anoInicialRaw);

            // Construir item
            $item = [
                'marca' => $marca,
                'modelo' => $modelo,
                'version' => $version,
                'anios' => $anios
            ];

            // Limpieza de nulos o vacios
            if ($item['version'] === '') unset($item['version']);

            $grouped[$sku][] = $item;
        }

        fclose($handle);
        return $grouped;
    }

    private function parseYears($cobertura, $inicioStr)
    {
        $cobertura = strtoupper(trim($cobertura));
        $inicio = is_numeric($inicioStr) ? (int)$inicioStr : 0;
        $currentYear = min(2027, (int)date('Y') + 1); // Tope razonable

        // Caso 1: "2017 EN ADELANTE"
        if (str_contains($cobertura, 'EN ADELANTE')) {
            $start = (int)filter_var($cobertura, FILTER_SANITIZE_NUMBER_INT);
            if ($start <= 0) $start = $inicio;
            if ($start <= 0) return []; // Error

            $years = [];
            for ($y = $start; $y <= $currentYear; $y++) $years[] = (string)$y;
            return $years;
        }

        // Caso 2: "2025 Y ANTERIORES"
        if (str_contains($cobertura, 'Y ANTERIORES')) {
            $end = (int)filter_var($cobertura, FILTER_SANITIZE_NUMBER_INT);
            // Asumimos un inicio razonable si no hay dato, ej. 10 años atras?
            // O mejor usamos el $inicioStr si está disponible
            $start = $inicio > 0 ? $inicio : $end - 10; 
            
            $years = [];
            for ($y = $start; $y <= $end; $y++) $years[] = (string)$y;
            return $years;
        }

        // Caso 3: Rango "2012 - 2020" o "2012-2020"
        if (str_contains($cobertura, '-') || str_contains($cobertura, ' A ')) {
            // Reemplazar " A " por "-"
            $cobertura = str_replace(' A ', '-', $cobertura);
            $parts = explode('-', $cobertura);
            if (count($parts) >= 2) {
                $start = (int)$parts[0];
                $end = (int)$parts[1];
                if ($start > 0 && $end > 0) {
                     $years = [];
                    for ($y = $start; $y <= $end; $y++) $years[] = (string)$y;
                    return $years;
                }
            }
        }

        // Caso 4: Año único "2025"
        if (is_numeric($cobertura)) {
            return [$cobertura];
        }

        // Fallback: Si no matchea nada pero hay año inicial
        if ($inicio > 0) {
            return [(string)$inicio];
        }

        return [];
    }

    private function loadNormalizationData()
    {
        // Cargar marcas
        $brands = VehicleBrand::all();
        foreach ($brands as $b) {
            $this->brandsMap[strtoupper($b->name)] = $b->name;
        }

        // Cargar modelos (agrupados por brand_id no es facil en mapa plano, pero haremos algo approx)
        // Mejor cargamos modelos con su marca
        // ['FORD' => ['F-150' => 'F-150', 'FOCUS' => 'Focus']]
        foreach ($brands as $b) {
            $models = VehicleModel::where('vehicle_brand_id', $b->id)->get();
            foreach ($models as $m) {
                $this->modelsMap[strtoupper($b->name)][strtoupper($m->name)] = $m->name;
            }
        }
    }

    private function normalizeBrand($raw)
    {
        $upper = strtoupper($raw);
        return $this->brandsMap[$upper] ?? $raw; // Si existe en DB devuelve formato DB (Titulo), sino raw
    }

    private function normalizeModel($brand, $raw)
    {
        $brandUpper = strtoupper($brand);
        $rawUpper = strtoupper($raw);

        if (isset($this->modelsMap[$brandUpper][$rawUpper])) {
            return $this->modelsMap[$brandUpper][$rawUpper];
        }
        return $raw;
    }

    private function removeBom($text)
    {
        $bom = pack('H*','EFBBBF');
        $text = preg_replace("/^$bom/", '', $text);
        return $text;
    }

    /**
     * Sincroniza la compatibilidad del producto con las tablas relacionales.
     */
    private function syncRelationalCompatibility($product, $compatibilities)
    {
        $vehiculoIds = [];

        foreach ($compatibilities as $c) {
            $marcaName = trim($c['marca'] ?? '');
            $modeloName = trim($c['modelo'] ?? '');
            $versionName = trim($c['version'] ?? '');
            $anios = $c['anios'] ?? [];

            // Ignorar universales en la tabla relacional
            if (empty($marcaName) || empty($modeloName) || strtoupper($marcaName) === 'TODOS' || strtoupper($modeloName) === 'TODOS') {
                continue;
            }

            // 1. Obtener ID de la Marca
            $marcaUpper = strtoupper($marcaName);
            if (!isset($this->brandIdCache[$marcaUpper])) {
                $brand = \App\Models\VehicleBrand::where('name', $marcaName)->first();
                if (!$brand) {
                    $brand = \App\Models\VehicleBrand::create(['name' => $marcaName]);
                }
                $this->brandIdCache[$marcaUpper] = $brand->id;
            }
            $brandId = $this->brandIdCache[$marcaUpper];

            // 2. Obtener ID del Modelo
            $modeloUpper = strtoupper($modeloName);
            if (!isset($this->modelIdCache[$brandId][$modeloUpper])) {
                $model = \App\Models\VehicleModel::where('vehicle_brand_id', $brandId)
                    ->where('name', $modeloName)
                    ->first();
                if (!$model) {
                    $model = \App\Models\VehicleModel::create([
                        'vehicle_brand_id' => $brandId,
                        'name' => $modeloName
                    ]);
                }
                $this->modelIdCache[$brandId][$modeloUpper] = $model->id;
            }
            $modelId = $this->modelIdCache[$brandId][$modeloUpper];

            // 3. Obtener ID de la Versión (si aplica)
            $versionId = null;
            if (!empty($versionName) && strtoupper($versionName) !== 'TODOS') {
                $versionUpper = strtoupper($versionName);
                if (!isset($this->versionIdCache[$modelId][$versionUpper])) {
                    $version = \App\Models\VehicleVersion::where('vehicle_model_id', $modelId)
                        ->where('name', $versionName)
                        ->first();
                    if (!$version) {
                        $version = \App\Models\VehicleVersion::create([
                            'vehicle_model_id' => $modelId,
                            'name' => $versionName
                        ]);
                    }
                    $this->versionIdCache[$modelId][$versionUpper] = $version->id;
                }
                $versionId = $this->versionIdCache[$modelId][$versionUpper];
            }

            // 4. Buscar o crear vehículos por año
            foreach ($anios as $year) {
                if (empty($year) || !is_numeric($year)) {
                    continue;
                }

                $yearInt = (int)$year;
                $vehiculoKey = "{$brandId}|{$modelId}|" . ($versionId ?: 'null') . "|{$yearInt}";

                if (!isset($this->vehiculoIdCache[$vehiculoKey])) {
                    $vehiculo = \App\Models\Vehiculo::firstOrCreate([
                        'vehicle_brand_id' => $brandId,
                        'vehicle_model_id' => $modelId,
                        'vehicle_version_id' => $versionId,
                        'year' => $yearInt,
                    ]);
                    $this->vehiculoIdCache[$vehiculoKey] = $vehiculo->vehiculo_id;
                }
                $vehiculoId = $this->vehiculoIdCache[$vehiculoKey];

                // Asociar con nota opcional (la versión sirve como nota)
                $vehiculoIds[$vehiculoId] = [
                    'note' => $versionName ?: null
                ];
            }
        }

        // Sincronizar en la tabla pivot 'compatibilidad'
        $product->vehicles()->sync($vehiculoIds);
    }
}
