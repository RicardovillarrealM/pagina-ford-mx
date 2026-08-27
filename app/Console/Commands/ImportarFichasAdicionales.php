<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

class ImportarFichasAdicionales extends Command
{
    protected $signature = 'importar:fichas-adicionales';
    protected $description = 'Importa de manera incremental las fichas técnicas adicionales desde skus_sin_ficha.xlsx sin alterar stock ni precios.';

    public function handle()
    {
        $this->info('🚀 Iniciando la importación incremental de Fichas Técnicas Adicionales...');

        // 1. Ruta del archivo en storage/app/
        $filePath = storage_path('app/skus_sin_ficha.xlsx');

        if (!file_exists($filePath)) {
            $this->error("❌ El archivo no existe en la ruta: {$filePath}");
            return 1;
        }

        // 2. Cargar el Excel usando ZipArchive
        $zip = new \ZipArchive();
        if ($zip->open($filePath) !== TRUE) {
            $this->error("❌ No se pudo abrir el archivo Excel como archivo ZIP.");
            return 1;
        }

        // Cargar cadenas de texto compartidas (sharedStrings.xml)
        $sharedStrings = [];
        $sharedStringsXml = $zip->getFromName('xl/sharedStrings.xml');
        if ($sharedStringsXml) {
            $xml = simplexml_load_string($sharedStringsXml);
            foreach ($xml->si as $si) {
                if (isset($si->t)) {
                    $sharedStrings[] = (string)$si->t;
                } else {
                    $text = '';
                    foreach ($si->r as $r) {
                        if (isset($r->t)) {
                            $text .= (string)$r->t;
                        }
                    }
                    $sharedStrings[] = $text;
                }
            }
        }

        // Cargar workbook para obtener las pestañas
        $workbookXml = $zip->getFromName('xl/workbook.xml');
        if (!$workbookXml) {
            $this->error("❌ No se encontró la estructura de workbook.xml.");
            $zip->close();
            return 1;
        }

        $workbook = simplexml_load_string($workbookXml);
        $sheets = [];
        foreach ($workbook->sheets->sheet as $sheet) {
            $attributes = $sheet->attributes();
            $name = (string)$attributes['name'];
            
            // Obtener el rId del namespace correcto (relationships)
            $ns = $sheet->attributes('http://schemas.openxmlformats.org/officeDocument/2006/relationships');
            $rId = (string)$ns['id'];
            $sheets[$rId] = [
                'name' => $name,
            ];
        }

        // Obtener relaciones para resolver los archivos de cada hoja
        $relsXml = $zip->getFromName('xl/_rels/workbook.xml.rels');
        if (!$relsXml) {
            $this->error("❌ No se encontró la estructura de workbook.xml.rels.");
            $zip->close();
            return 1;
        }

        $rels = simplexml_load_string($relsXml);
        foreach ($rels->Relationship as $rel) {
            $attributes = $rel->attributes();
            $id = (string)$attributes['Id'];
            $target = (string)$attributes['Target'];
            if (isset($sheets[$id])) {
                $sheets[$id]['file'] = 'xl/' . $target;
            }
        }

        $totalHojas = count($sheets);
        $this->info("📄 Se encontraron {$totalHojas} pestañas en el archivo Excel.");

        $totalProcesados = 0;
        $totalCreados = 0;
        $totalActualizados = 0;

        // 3. Recorrer PESTAÑA por PESTAÑA
        foreach ($sheets as $sheetInfo) {
            $nombreHoja = $sheetInfo['name'];
            $sheetFile = $sheetInfo['file'] ?? null;

            if (!$sheetFile) {
                $this->warn("⚠️ No se pudo encontrar el archivo para la pestaña: {$nombreHoja}");
                continue;
            }

            $this->line("🔍 Procesando pestaña: {$nombreHoja}");

            $sheetXmlData = $zip->getFromName($sheetFile);
            if (!$sheetXmlData) {
                $this->warn("⚠️ No se pudo leer el archivo XML para la pestaña: {$nombreHoja}");
                continue;
            }

            $sheetXml = simplexml_load_string($sheetXmlData);

            $currentSku = null;
            $atributos = [];
            $marca = 'Motorcraft';
            $nombre = $nombreHoja;

            foreach ($sheetXml->sheetData->row as $row) {
                $rowData = [];
                // Reconstruir la fila usando las referencias de celda
                foreach ($row->c as $c) {
                    $rAttr = $c->attributes();
                    $cellRef = (string)$rAttr['r'];
                    $colIdx = $this->getColumnIndex($cellRef);

                    $type = (string)$rAttr['t'];
                    $val = isset($c->v) ? (string)$c->v : '';

                    if ($type === 's') {
                        $val = isset($sharedStrings[$val]) ? $sharedStrings[$val] : '';
                    }

                    $rowData[$colIdx] = $val;
                }

                // Llenar vacíos para mantener índices secuenciales
                if (!empty($rowData)) {
                    $maxKey = max(array_keys($rowData));
                    for ($i = 0; $i <= $maxKey; $i++) {
                        if (!isset($rowData[$i])) {
                            $rowData[$i] = '';
                        }
                    }
                    ksort($rowData);
                }

                $colA = trim($rowData[0] ?? '');
                $colB = trim($rowData[1] ?? '');

                if (empty($colA) && empty($colB)) {
                    continue; // Fila vacía
                }

                // Detectar SKU (columna A no vacía, columna B vacía)
                if (!empty($colA) && empty($colB)) {
                    if ($currentSku) {
                        $res = $this->guardarProducto($currentSku, $marca, $nombre, $atributos, $nombreHoja);
                        if ($res === 'inserted') $totalCreados++;
                        elseif ($res === 'updated') $totalActualizados++;
                        $totalProcesados++;
                    }

                    $currentSku = $colA;
                    $atributos = [];
                    $marca = 'Motorcraft'; // reset default
                    $nombre = $nombreHoja; // reset default
                    continue;
                }

                // Detectar Atributos (columna A no vacía, columna B no vacía)
                if (!empty($colA) && !empty($colB) && $currentSku) {
                    $clave = strtolower(str_replace([':', ' ', 'á', 'é', 'í', 'ó', 'ú', 'ñ'], ['', '_', 'a', 'e', 'i', 'o', 'u', 'n'], $colA));
                    // Remover caracteres especiales para un JSON limpio
                    $clave = preg_replace('/[^a-z0-9_]/', '', $clave);
                    $atributos[$clave] = $colB;

                    if ($clave === 'marca') {
                        $marca = $colB;
                    }
                    if ($clave === 'tipo_de_componente' || $clave === 'nombre_tecnico') {
                        $nombre = $colB;
                    }
                }
            }

            if ($currentSku) {
                $res = $this->guardarProducto($currentSku, $marca, $nombre, $atributos, $nombreHoja);
                if ($res === 'inserted') $totalCreados++;
                elseif ($res === 'updated') $totalActualizados++;
                $totalProcesados++;
            }
        }

        $zip->close();
        $this->info("✅ ¡Importación incremental completada!");
        $this->info("   - Total procesados: {$totalProcesados}");
        $this->info("   - Productos actualizados: {$totalActualizados}");
        $this->info("   - Productos nuevos creados: {$totalCreados}");

        return 0;
    }

    private function getColumnIndex($cellRef)
    {
        preg_match('/^[A-Z]+/i', $cellRef, $matches);
        if (empty($matches)) {
            return 0;
        }
        $letters = strtoupper($matches[0]);
        $index = 0;
        $len = strlen($letters);
        for ($i = 0; $i < $len; $i++) {
            $index = $index * 26 + (ord($letters[$i]) - 64);
        }
        return $index - 1;
    }

    private function guardarProducto($sku, $marca, $nombre, $atributos, $nombreHoja)
    {
        // Normalizar la marca para cumplir con la restricción ENUM ('Ford', 'Motorcraft')
        $marcaNormalized = 'Motorcraft';
        if (stripos($marca, 'Ford') !== false && stripos($marca, 'Motorcraft') === false) {
            $marcaNormalized = 'Ford';
        }

        // Resolver la categoría según reglas de negocio
        $categoriaId = $this->getCategoriaId($marcaNormalized, $nombreHoja, $atributos, $sku);

        // Buscar producto existente por SKU
        $productoExistente = DB::table('productos')->where('sku', $sku)->first();

        if ($productoExistente) {
            // SI EXISTE: Actualizar solo los campos de la ficha sin tocar precios, stock ni imágenes
            DB::table('productos')
                ->where('producto_id', $productoExistente->producto_id)
                ->update([
                    'marca_producto' => $marcaNormalized,
                    'nombre' => $nombre,
                    'categoria_id' => $categoriaId,
                    'atributos' => json_encode($atributos, JSON_UNESCAPED_UNICODE),
                    'updated_at' => now(),
                ]);
            return 'updated';
        } else {
            // NO EXISTE: Insertar nuevo producto con valores mínimos por defecto
            DB::table('productos')->insert([
                'sku' => $sku,
                'marca_producto' => $marcaNormalized,
                'nombre' => $nombre,
                'categoria_id' => $categoriaId,
                'atributos' => json_encode($atributos, JSON_UNESCAPED_UNICODE),
                'precio' => 0.00,
                'stock' => 0,
                'status' => 'paused',
                'created_at' => now(),
                'updated_at' => now(),
            ]);
            return 'inserted';
        }
    }

    private function getCategoriaId($marcaNormalized, $nombreHoja, $atributos, $sku = '')
    {
        $skuStr = strtoupper((string)$sku);

        // 1. Patrones de SKU para Químicos (máxima prioridad)
        if (str_starts_with($skuStr, 'FORD-APUR-') || 
            str_starts_with($skuStr, 'FORD-INFL-') || 
            str_starts_with($skuStr, 'FORD-NTHV-') || 
            str_starts_with($skuStr, 'MZC-') || 
            str_starts_with($skuStr, 'LUB-') || 
            str_starts_with($skuStr, 'FIR-') ||
            strpos($skuStr, 'FORD-APUR-') !== false ||
            strpos($skuStr, 'FORD-INFL-') !== false ||
            strpos($skuStr, 'FORD-NTHV-') !== false ||
            strpos($skuStr, 'MZC-') !== false ||
            strpos($skuStr, 'LUB-') !== false ||
            strpos($skuStr, 'FIR-') !== false) {
            return 32; // Químicos
        }

        // 2. Obtener tipo de componente o nombre técnico
        $tipoComponente = $atributos['tipo_de_componente'] ?? $atributos['nombre_tecnico'] ?? '';
        
        $cleanString = function($str) {
            $str = strtolower($str);
            $str = str_replace(['á', 'é', 'í', 'ó', 'ú', 'ñ', 'ü'], ['a', 'e', 'i', 'o', 'u', 'n', 'u'], $str);
            return trim($str);
        };

        $tipoClean = $cleanString($tipoComponente);
        $hojaClean = $cleanString($nombreHoja);

        // 3. Exclusiones de seguridad prioritarias para químicos
        $isBrake = strpos($tipoClean, 'freno') !== false;
        $isCoolant = strpos($tipoClean, 'anticongelante') !== false;
        $isFilter = strpos($tipoClean, 'filtro') !== false;
        $isHose = strpos($tipoClean, 'manguera') !== false || 
                  strpos($tipoClean, 'tuberia') !== false || 
                  strpos($tipoClean, 'tubo') !== false ||
                  strpos($tipoClean, 'conducto') !== false ||
                  strpos($tipoClean, 'manguito') !== false;

        // 4. Chequeo de Químicos por palabras clave (antes de la regla general de Ford)
        if (!$isBrake && !$isCoolant && !$isFilter && !$isHose) {
            $chemicalKeywords = ['aerosol', 'limpiador', 'grasa', 'sellador', 'adhesivo', 'silicon', 'urea', 'solvente', 'liquido', 'quimico', 'aditivo', 'cera'];
            foreach ($chemicalKeywords as $kw) {
                if (strpos($tipoClean, $kw) !== false) {
                    return 32; // Químicos
                }
            }
        }

        // 5. Regla general para marca Ford (si no es químico)
        if ($marcaNormalized === 'Ford') {
            return 2; // Category ID of 'Ford'
        }

        // 6. EXCLUSIONES DE SEGURIDAD PRIMERO (para Motorcraft u otras marcas)
        if (strpos($tipoClean, 'manguera') !== false || 
            strpos($tipoClean, 'tuberia') !== false || 
            strpos($tipoClean, 'tubo') !== false ||
            strpos($tipoClean, 'conducto') !== false ||
            strpos($tipoClean, 'manguito') !== false) {
            return 29; // Mangueras
        }
        
        if (strpos($tipoClean, 'reten') !== false || 
            strpos($tipoClean, 'conector') !== false || 
            strpos($tipoClean, 'soporte') !== false ||
            strpos($tipoClean, 'empaque') !== false ||
            strpos($tipoClean, 'sello') !== false ||
            strpos($tipoClean, 'conexion') !== false ||
            strpos($tipoClean, 'junta') !== false ||
            strpos($tipoClean, 'valvula') !== false) {
            return 3; // General Motorcraft fallback
        }

        // 4. REGLAS ESPECÍFICAS DE ALTA PRIORIDAD
        if (strpos($tipoClean, 'liquido') !== false && strpos($tipoClean, 'freno') !== false) {
            return 28; // Liquido para frenos
        }
        if (strpos($tipoClean, 'anticongelante') !== false) {
            return 12; // Anticongelante
        }

        // Filtros (Subcategorías Complejas)
        if (strpos($tipoClean, 'filtro') !== false) {
            if (strpos($tipoClean, 'aceite') !== false) {
                return 21; // Filtros de aceite
            }
            if (strpos($tipoClean, 'aire') !== false) {
                return 22; // Filtros de aire
            }
            if (strpos($tipoClean, 'cabina') !== false || strpos($tipoClean, 'polen') !== false) {
                return 23; // Filtros de cabina
            }
            if (strpos($tipoClean, 'combustible') !== false || strpos($tipoClean, 'gasolina') !== false || strpos($tipoClean, 'diesel') !== false) {
                return 24; // Filtros de combustible
            }
            return 20; // Filtros (general)
        }

        // Baterías / Acumuladores
        if (strpos($tipoClean, 'bateria') !== false || strpos($tipoClean, 'acumulador') !== false) {
            if (strpos($tipoClean, 'auxiliar') !== false) {
                return 9; // Acumuladores AMG-Auxiliar
            }
            if (strpos($tipoClean, 'amg') !== false) {
                return 8; // Acumuladores AMG
            }
            if (strpos($tipoClean, 'sli') !== false) {
                return 10; // Acumuladores SLI
            }
            return 7; // Baterías (general)
        }

        // Bujías vs Cables de bujías
        if (strpos($tipoClean, 'bujia') !== false) {
            if (strpos($tipoClean, 'cable') !== false) {
                return 18; // Cables para bujías
            }
            return 17; // Bujías
        }

        // Balatas vs Rotores de freno
        if (strpos($tipoClean, 'balata') !== false || strpos($tipoClean, 'zapata') !== false) {
            return 14; // Balatas
        }
        if (strpos($tipoClean, 'rotor') !== false || strpos($tipoClean, 'disco') !== false) {
            return 36; // Rotores de freno
        }

        // Amortiguadores
        if (strpos($tipoClean, 'amortiguador') !== false || strpos($tipoClean, 'strut') !== false) {
            return 11; // Amortiguadores
        }

        // Bandas
        if (strpos($tipoClean, 'banda') !== false || strpos($tipoClean, 'correa') !== false) {
            return 15; // Bandas
        }

        // Bobinas de ignición
        if (strpos($tipoClean, 'bobina') !== false) {
            return 16; // Bobinas de ignición
        }

        // Kit de clutch
        if (strpos($tipoClean, 'clutch') !== false || strpos($tipoClean, 'embrague') !== false) {
            return 27; // Kit de clutch
        }

        // Platinos
        if (strpos($tipoClean, 'platino') !== false || strpos($tipoClean, 'contacto') !== false) {
            return 30; // Platinos
        }

        // Condensadores
        if (strpos($tipoClean, 'condensador') !== false) {
            return 19; // Condensadores
        }

        // 5. CHEQUEO DE QUÍMICOS GENERAL POR PALABRAS CLAVE (BAJA PRIORIDAD)
        if (strpos($tipoClean, 'aerosol') !== false || 
            strpos($tipoClean, 'limpiador') !== false || 
            strpos($tipoClean, 'grasa') !== false || 
            strpos($tipoClean, 'sellador') !== false || 
            strpos($tipoClean, 'adhesivo') !== false || 
            strpos($tipoClean, 'silicon') !== false || 
            strpos($tipoClean, 'urea') !== false || 
            strpos($tipoClean, 'solvente') !== false || 
            strpos($tipoClean, 'liquido') !== false ||
            strpos($tipoClean, 'quimico') !== false ||
            strpos($tipoClean, 'aditivo') !== false ||
            strpos($tipoClean, 'cera') !== false) {
            return 32; // Químicos
        }

        // 6. MAPEO POR PESTAÑA DE EXCEL (FALLBACK)
        $sheetCategoryMap = [
            'bandas para motor' => 15,
            'bobinas de ignicion' => 16,
            'platinos' => 30,
            'condensadores' => 19,
            'filtros de aceite' => 21,
            'bujias' => 17,
            'mangueras' => 29,
            'balatas traseras' => 14,
            'rotores' => 36,
            'balatas delanteras' => 14,
            'liquido de frenos' => 28,
            'kit de clutch' => 27,
            'amortiguadore delantero' => 11,
            'amortiguadore trasero' => 11,
        ];

        foreach ($sheetCategoryMap as $key => $id) {
            if (strpos($hojaClean, $key) !== false) {
                return $id;
            }
        }

        return 3; // 'Motorcraft' general fallback
    }
}
