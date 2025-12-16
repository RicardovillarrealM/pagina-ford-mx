<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;

class PostalCodesLoadDataSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $csvPath = 'C:/laragon/www/pagina-ford-mx/database/seeders/postal_codes_mx.csv';
        $tableName = 'postal_codes_mx';

        // 1. Verificar si el archivo CSV existe
        if (!File::exists($csvPath)) {
            $this->command->error("El archivo CSV de códigos postales no se encuentra en: {$csvPath}");
            $this->command->info("Asegúrate de copiar el archivo 'postal_codes_mx.csv' en la carpeta 'database/seeders'.");
            return;
        }

        // 2. Truncar la tabla antes de la carga
        DB::table($tableName)->truncate();
        $this->command->info("Tabla '{$tableName}' truncada.");

        // 3. Construir el comando LOAD DATA INFILE
        // Nota: El archivo CSV debe estar en un lugar accesible por el servidor de MySQL.
        // En entornos de desarrollo local (como Laragon/XAMPP), esto suele funcionar.
        // En producción, podrías necesitar usar LOAD DATA LOCAL INFILE (si está habilitado)
        // o un método de carga diferente.
        $loadDataSql = "
            LOAD DATA LOCAL INFILE '{$csvPath}'
            INTO TABLE {$tableName}
            FIELDS TERMINATED BY ','
            ENCLOSED BY '\"'
            LINES TERMINATED BY '\\n'
            (d_codigo, d_asenta, d_tipo_asenta, d_mnpio, d_estado, d_ciudad, d_CP, c_estado, c_oficina, @dummy, c_tipo_asenta, c_mnpio, id_asenta_cpcons, d_zona, c_cve_ciudad)
        ";

        try {
            // 4. Ejecutar el comando
            DB::connection()->getpdo()->exec($loadDataSql);
            $this->command->info('Datos de códigos postales de México cargados exitosamente usando LOAD DATA INFILE.');
        } catch (\Exception $e) {
            $this->command->error("Error al ejecutar LOAD DATA INFILE: " . $e->getMessage());
            $this->command->info("Si el error es 'The used command is not allowed with this MySQL version', intenta usar 'LOAD DATA INFILE' en lugar de 'LOAD DATA LOCAL INFILE' o verifica que 'local_infile' esté habilitado en tu configuración de MySQL.");
        }
    }
}
