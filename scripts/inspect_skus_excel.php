<?php
// Usar el método robusto con ZipArchive que ya funciona en el proyecto
$filePath = __DIR__ . '/../storage/app/skus_sin_ficha.xlsx';

if (!file_exists($filePath)) {
    echo "❌ El archivo no existe en: $filePath\n";
    exit(1);
}

$zip = new \ZipArchive();
if ($zip->open($filePath) !== TRUE) {
    echo "❌ No se pudo abrir el archivo Excel como archivo ZIP.\n";
    exit(1);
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
    echo "❌ No se encontró la estructura de workbook.xml.\n";
    $zip->close();
    exit(1);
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
if ($relsXml) {
    $rels = simplexml_load_string($relsXml);
    foreach ($rels->Relationship as $rel) {
        $attributes = $rel->attributes();
        $id = (string)$attributes['Id'];
        $target = (string)$attributes['Target'];
        if (isset($sheets[$id])) {
            $sheets[$id]['file'] = 'xl/' . $target;
        }
    }
}

echo "📄 Pestañas encontradas en el archivo (" . count($sheets) . "):\n";
$firstSheetKey = null;
foreach ($sheets as $rId => $sheetInfo) {
    echo "  - " . $sheetInfo['name'] . "\n";
    if ($firstSheetKey === null) {
        $firstSheetKey = $rId;
    }
}

if ($firstSheetKey !== null && isset($sheets[$firstSheetKey]['file'])) {
    $firstSheet = $sheets[$firstSheetKey];
    $sheetFile = $firstSheet['file'];
    echo "\n🔍 Mostrando las primeras 10 filas de la primera pestaña: '" . $firstSheet['name'] . "'\n";
    
    $sheetXmlData = $zip->getFromName($sheetFile);
    if ($sheetXmlData) {
        $sheetXml = simplexml_load_string($sheetXmlData);
        $rowCount = 0;
        
        foreach ($sheetXml->sheetData->row as $row) {
            $rowCount++;
            if ($rowCount > 10) break;
            
            $rowData = [];
            foreach ($row->c as $c) {
                $rAttr = $c->attributes();
                $cellRef = (string)$rAttr['r'];
                $type = (string)$rAttr['t'];
                $val = isset($c->v) ? (string)$c->v : '';
                
                if ($type === 's') {
                    $val = isset($sharedStrings[$val]) ? $sharedStrings[$val] : '';
                }
                
                $rowData[] = "$cellRef: " . trim($val);
            }
            
            if (!empty($rowData)) {
                echo "  Fila $rowCount: " . implode(" | ", $rowData) . "\n";
            } else {
                echo "  Fila $rowCount: [Vacía]\n";
            }
        }
    } else {
        echo "❌ No se pudo leer el archivo XML de la hoja.\n";
    }
}

$zip->close();
