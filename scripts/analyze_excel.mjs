import * as XLSX from 'xlsx';
import * as fs from 'fs';
import * as path from 'path';

// Define path - handling the trailing space in filename as seen in file listing
const filePath = path.join('database', 'database externas', 'Catalogo_de_Rendimientos_2026_11dic25 .xlsx');

try {
    if (!fs.existsSync(filePath)) {
        console.error(`File not found at: ${filePath}`);
        process.exit(1);
    }

    const workbook = XLSX.readFile(filePath);
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];

    // Get headers (first row)
    const jsonData = XLSX.utils.sheet_to_json(sheet, { header: 1 });

    if (jsonData.length === 0) {
        console.log("Empty file");
    } else {
        const headers = jsonData[0];
        console.log("HEADERS:", JSON.stringify(headers, null, 2));

        console.log("\nFIRST 5 ROWS:");
        // Print next 5 rows
        for (let i = 1; i < Math.min(6, jsonData.length); i++) {
            console.log(JSON.stringify(jsonData[i], null, 2));
        }
    }

} catch (e) {
    console.error("Error reading file:", e);
}
