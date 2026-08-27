<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

class SincronizarStockReal extends Command
{
    protected $signature = 'stock:sincronizar';
    protected $description = 'Sincroniza el stock real de productos desde lista_fotos.xlsx, activa y categoriza existentes, crea nuevos y pausa ausentes';

    public function handle()
    {
        $this->info('🚀 Iniciando la Sincronización de Stock Real desde lista_fotos.xlsx...');

        $filePath = storage_path('app/lista_fotos.xlsx');

        if (!file_exists($filePath)) {
            $this->error("❌ El archivo no existe en la ruta: {$filePath}");
            return 1;
        }

        // 1. Abrir Excel como ZIP
        $zip = new \ZipArchive();
        if ($zip->open($filePath) !== TRUE) {
            $this->error("❌ No se pudo abrir el archivo Excel como archivo ZIP.");
            return 1;
        }

        // 2. Cargar cadenas de texto compartidas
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

        // 3. Obtener dinámicamente el ID de estilo con relleno rojo
        $redXfs = [];
        $stylesXml = $zip->getFromName('xl/styles.xml');
        if ($stylesXml) {
            $xml = simplexml_load_string($stylesXml);
            $namespaces = $xml->getDocNamespaces();
            $ns = isset($namespaces['']) ? $namespaces[''] : 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';

            // Buscar IDs de rellenos (fills) que usen rojo (color que contenga FF0000)
            $redFillIds = [];
            $idx = 0;
            if (isset($xml->fills->fill)) {
                foreach ($xml->fills->fill as $fill) {
                    $patternFill = $fill->children($ns)->patternFill;
                    if ($patternFill) {
                        $fgColor = $patternFill->children($ns)->fgColor;
                        if ($fgColor) {
                            $rgb = (string)$fgColor->attributes()['rgb'];
                            if (stripos($rgb, 'FF0000') !== false) {
                                $redFillIds[] = $idx;
                            }
                        }
                    }
                    $idx++;
                }
            }

            // Buscar IDs de estilos (cellXfs) que usen esos rellenos rojos
            $idx = 0;
            if (isset($xml->cellXfs->xf)) {
                foreach ($xml->cellXfs->xf as $xf) {
                    $fillId = isset($xf->attributes()['fillId']) ? (int)$xf->attributes()['fillId'] : -1;
                    if (in_array($fillId, $redFillIds)) {
                        $redXfs[] = $idx;
                    }
                    $idx++;
                }
            }
        }

        // Si por alguna razón no se detectaron estilos rojos, usar 2 como fallback por defecto
        if (empty($redXfs)) {
            $redXfs = [2];
        }

        $this->info("ℹ️ Índices de estilo identificados para categorías: " . implode(', ', $redXfs));

        // 4. Cargar la primera hoja
        $workbookXml = $zip->getFromName('xl/workbook.xml');
        if (!$workbookXml) {
            $this->error("❌ No se encontró workbook.xml.");
            $zip->close();
            return 1;
        }

        $workbook = simplexml_load_string($workbookXml);
        $sheetFile = '';
        foreach ($workbook->sheets->sheet as $sheet) {
            $nsRel = $sheet->attributes('http://schemas.openxmlformats.org/officeDocument/2006/relationships');
            $rId = (string)$nsRel['id'];
            
            $relsXml = $zip->getFromName('xl/_rels/workbook.xml.rels');
            if ($relsXml) {
                $rels = simplexml_load_string($relsXml);
                foreach ($rels->Relationship as $rel) {
                    if ((string)$rel->attributes()['Id'] === $rId) {
                        $sheetFile = 'xl/' . (string)$rel->attributes()['Target'];
                        break;
                    }
                }
            }
            break; // Solo procesamos la primera hoja
        }

        $sheetXmlData = $zip->getFromName($sheetFile);
        if (!$sheetXmlData) {
            $this->error("❌ No se pudo leer el archivo XML de la hoja: {$sheetFile}");
            $zip->close();
            return 1;
        }

        $sheetXml = simplexml_load_string($sheetXmlData);

        // 5. Mapear bloques de categoría
        $headerCategoryMap = [
            'anticongelantes' => 12,   // Anticongelante
            'balatas' => 14,           // Balatas
            'baterias' => 7,           // Baterías
            'bujias' => 17,            // Bujías
            'filtros de aceite' => 21, // Filtros de aceite
            'filtros de aire' => 22,   // Filtros de aire
            'quimicos' => 32,          // Químicos
            'aceite' => 4,             // Aceites
        ];

        $cleanString = function($str) {
            $str = strtolower($str);
            $str = str_replace(['á', 'é', 'í', 'ó', 'ú', 'ñ', 'ü'], ['a', 'e', 'i', 'o', 'u', 'n', 'u'], $str);
            return trim($str);
        };

        $excelSkus = [];
        $currentCategoryId = null;

        foreach ($sheetXml->sheetData->row as $row) {
            $colA = '';
            $styleIdx = -1;

            foreach ($row->c as $c) {
                $cellRef = (string)$c->attributes()['r'];
                // Solo nos interesa la columna A
                if (preg_match('/^A\d+$/', $cellRef)) {
                    $styleIdx = isset($c->attributes()['s']) ? (int)$c->attributes()['s'] : -1;
                    $type = (string)$c->attributes()['t'];
                    $val = isset($c->v) ? (string)$c->v : '';
                    if ($type === 's') {
                        $colA = isset($sharedStrings[$val]) ? $sharedStrings[$val] : '';
                    } else {
                        $colA = $val;
                    }
                    break;
                }
            }

            $colAClean = trim($colA);
            if (empty($colAClean)) continue;

            // Verificar si es un encabezado rojo (categoría)
            $isHeader = in_array($styleIdx, $redXfs);
            if ($isHeader) {
                $cleanHeader = $cleanString($colAClean);
                $currentCategoryId = $headerCategoryMap[$cleanHeader] ?? 3; // Fallback a Motorcraft general
                $this->line("📂 Bloque de categoría detectado: [{$colAClean}] -> ID: {$currentCategoryId}");
            } else {
                // Es un SKU
                if ($currentCategoryId !== null) {
                    $excelSkus[$colAClean] = $currentCategoryId;
                } else {
                    $this->warn("⚠️ SKU huérfano detectado sin categoría en fila {$row['r']}: {$colAClean}");
                }
            }
        }

        $zip->close();

        $totalExcel = count($excelSkus);
        $this->info("📦 Se leyeron {$totalExcel} SKUs únicos del archivo Excel.");

        // 6. Sincronización en la Base de Datos
        $activatedCount = 0;
        $createdCount = 0;
        $inactivatedCount = 0;

        DB::beginTransaction();
        try {
            // Sincronizar SKUs del Excel (Activar o Crear)
            foreach ($excelSkus as $sku => $catId) {
                $skuStr = (string)$sku;
                $product = DB::table('productos')->where('sku', $skuStr)->first();

                // Resolver categoría de acuerdo con patrones jerárquicos y prefijos
                $resolvedCatId = $this->resolveCategoriaId($skuStr, $catId, $product);

                if ($product) {
                    // Si ya existe, activarlo (a menos que no tenga foto, en cuyo caso debe ser 'paused') y actualizar la categoría
                    $hasPhoto = !empty($product->imagen_url) || (!empty($product->imagenes) && !empty(json_decode($product->imagenes)));
                    $status = $hasPhoto ? 'active' : 'paused';

                    DB::table('productos')->where('sku', $skuStr)->update([
                        'status' => $status,
                        'categoria_id' => $resolvedCatId,
                        'updated_at' => now(),
                    ]);
                    $activatedCount++;
                } else {
                    // Si no existe, crearlo con status = paused (porque no tiene foto)
                    $baseName = 'Producto';
                    switch ($resolvedCatId) {
                        case 12: $baseName = 'Anticongelante ' . $skuStr; break;
                        case 14: $baseName = 'Balatas ' . $skuStr; break;
                        case 7:  $baseName = 'Batería ' . $skuStr; break;
                        case 17: $baseName = 'Bujía ' . $skuStr; break;
                        case 21: $baseName = 'Filtro de Aceite ' . $skuStr; break;
                        case 22: $baseName = 'Filtro de Aire ' . $skuStr; break;
                        case 32: $baseName = 'Químicos ' . $skuStr; break;
                        case 4:  $baseName = 'Aceite ' . $skuStr; break;
                        default: $baseName = 'Refacción ' . $skuStr; break;
                    }

                    $marca = 'Motorcraft';
                    if (stripos($skuStr, 'ford') !== false) {
                        $marca = 'Ford';
                    }

                    DB::table('productos')->insert([
                        'sku' => $skuStr,
                        'nombre' => $baseName,
                        'marca_producto' => $marca,
                        'categoria_id' => $resolvedCatId,
                        'precio' => 0.00,
                        'status' => 'paused',
                        'stock' => 0,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ]);
                    $createdCount++;
                }
            }

            // Inactivar SKUs de la Base de Datos que NO estén en el Excel
            $allExcelSkus = array_map('strval', array_keys($excelSkus));
            
            // Contar cuántos se van a inactivar
            $inactivatedCount = DB::table('productos')
                ->whereNotIn('sku', $allExcelSkus)
                ->where('status', '!=', 'inactive')
                ->count();

            // Ejecutar la inactivación
            DB::table('productos')
                ->whereNotIn('sku', $allExcelSkus)
                ->update([
                    'status' => 'inactive',
                    'updated_at' => now(),
                ]);

            DB::commit();

            // 7. Reporte final
            $this->info("\n🎉 ¡Sincronización completada con éxito!");
            $this->line("=====================================");
            $this->info("📈 Resumen del Reporte:");
            $this->line("✔️ SKUs existentes activados: {$activatedCount}");
            $this->line("➕ SKUs nuevos creados: {$createdCount}");
            $this->line("❌ SKUs inactivados (fuera de Excel): {$inactivatedCount}");
            $this->line("=====================================");

        } catch (\Exception $e) {
            DB::rollBack();
            $this->error("❌ Ocurrió un error durante la sincronización: " . $e->getMessage());
            return 1;
        }

        return 0;
    }

    private function resolveCategoriaId($sku, $blockCategoryId, $product = null)
    {
        $skuStr = strtoupper((string)$sku);

        // 1. Patrones de SKU para Químicos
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

        // 2. Si el producto ya existe en la BD, revisar su nombre o tipo de componente por palabras clave
        $isChemical = false;
        if ($product) {
            $nombreClean = strtolower($product->nombre);
            
            $tipoClean = '';
            if (!empty($product->atributos)) {
                $attrs = json_decode($product->atributos, true);
                if (is_array($attrs)) {
                    $tipoClean = strtolower($attrs['tipo_de_componente'] ?? $attrs['nombre_tecnico'] ?? '');
                }
            }

            // Exclusiones prioritarias: frenos, anticongelante, filtros y mangueras
            $isBrake = strpos($nombreClean, 'freno') !== false || strpos($tipoClean, 'freno') !== false;
            $isCoolant = strpos($nombreClean, 'anticongelante') !== false || strpos($tipoClean, 'anticongelante') !== false;
            $isFilter = strpos($nombreClean, 'filtro') !== false || strpos($tipoClean, 'filtro') !== false;
            $isHose = strpos($nombreClean, 'manguera') !== false || strpos($nombreClean, 'tuberia') !== false || strpos($tipoClean, 'manguera') !== false || strpos($tipoClean, 'tuberia') !== false;

            if (!$isBrake && !$isCoolant && !$isFilter && !$isHose) {
                $chemicalKeywords = ['aerosol', 'limpiador', 'grasa', 'sellador', 'adhesivo', 'silicon', 'urea', 'solvente', 'liquido', 'quimico', 'aditivo', 'cera'];
                foreach ($chemicalKeywords as $kw) {
                    if (strpos($nombreClean, $kw) !== false || strpos($tipoClean, $kw) !== false) {
                        $isChemical = true;
                        break;
                    }
                }
            }
        }

        if ($isChemical) {
            return 32; // Químicos
        }

        // 3. Regla general para marca Ford (si no es químico)
        $isFord = false;
        if ($product && $product->marca_producto === 'Ford') {
            $isFord = true;
        } elseif (stripos($skuStr, 'ford') !== false) {
            $isFord = true;
        }

        if ($isFord) {
            return 2; // Ford general
        }

        // 4. Fallback a la categoría del bloque de Excel
        return $blockCategoryId;
    }
}
