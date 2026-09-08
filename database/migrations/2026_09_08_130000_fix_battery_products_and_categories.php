<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // 1. Corregir producto 1605 (MCEST-10655-AA / MCE5T-10655-AA)
        $prod1605 = DB::table('productos')
            ->where('sku', 'like', '%10655%')
            ->orWhere('producto_id', 1605)
            ->first();

        if ($prod1605) {
            $atributos1605 = [
                'marca' => 'Motorcraft / Ford OEM',
                'voltaje' => '12V',
                'grupo_bci' => 'Grupo 67R',
                'tecnologia' => 'Plomo-Ácido Libre de Mantenimiento (36 Meses de Garantía)',
                'tipo_de_terminal' => 'Superior (Top Post)',
                'estandar_de_calidad' => 'Especificación de Equipo Original Ford (OE Spec)',
                'numero_de_parte_sku' => 'MCE5T-10655-AA (MCEST-10655-AA)',
                'capacidad_de_arranque_en_frio_cca' => '390 A',
                'capacidad_de_arranque_ca' => '487 A',
                'capacidad_amper_hora' => '43 Ah',
                'capacidad_reserva_rc' => '65 Minutos',
                'garantia' => '36 Meses',
            ];

            $desc1605 = 'La batería Motorcraft® BCI 67R (SKU: MCEST-10655-AA / MCE5T-10655-AA) es un acumulador de equipo original (OEM) diseñado para brindar un suministro eléctrico confiable y duradero en vehículos modernos, incluyendo Ford Escape Híbrida y Figo. Ofrece 390 Amperios de arranque en frío (CCA) y 487 Amperios de arranque (CA), con una capacidad de reserva de 65 minutos y 43 Ah. Con tecnología plomo-ácido libre de mantenimiento y 36 meses de garantía, resiste condiciones térmicas extremas y vibraciones del camino, asegurando un arranque óptimo y protegiendo el sistema de gestión de energía del automóvil.';

            DB::table('productos')
                ->where('producto_id', $prod1605->producto_id)
                ->update([
                    'nombre' => 'Batería Motorcraft BCI 67R (390 CCA) 36 Meses',
                    'categoria_id' => 7, // Baterías
                    'descripcion' => $desc1605,
                    'atributos' => json_encode($atributos1605, JSON_UNESCAPED_UNICODE),
                    'updated_at' => now(),
                ]);
        }

        // 2. Corregir nombres y categoría de las otras 8 baterías
        $batteries = [
            'AGM-H6' => [
                'id' => 1597,
                'nombre' => 'Batería Motorcraft AGM Grupo 48 / H6 (760 CCA)',
            ],
            'AGM-H7' => [
                'id' => 1598,
                'nombre' => 'Batería Motorcraft AGM Grupo 94R / H7 (800 CCA)',
            ],
            'BAGM-H4' => [
                'id' => 1599,
                'nombre' => 'Batería Motorcraft AGM Grupo H4 / 141 (520 CCA)',
            ],
            'MBAGM-65-A' => [
                'id' => 1600,
                'nombre' => 'Batería Motorcraft AGM Grupo 65 (750 CCA)',
            ],
            'MBTXM-120700' => [
                'id' => 1601,
                'nombre' => 'Batería Motorcraft Tested Tough MAX (700 CCA)',
            ],
            'MBXT-65-750' => [
                'id' => 1602,
                'nombre' => 'Batería Motorcraft Tested Tough MAX Grupo 65 (750 CCA)',
            ],
            'MBXT-96R-590' => [
                'id' => 1603,
                'nombre' => 'Batería Motorcraft Tested Tough MAX Grupo 96R (590 CCA)',
            ],
            'MBXTM-85550' => [
                'id' => 1604,
                'nombre' => 'Batería Motorcraft Tested Tough MAX Grupo 85 (550 CCA)',
            ],
        ];

        foreach ($batteries as $sku => $data) {
            DB::table('productos')
                ->where('sku', $sku)
                ->orWhere('producto_id', $data['id'])
                ->update([
                    'nombre' => $data['nombre'],
                    'categoria_id' => 7, // Baterías
                    'updated_at' => now(),
                ]);
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Revertir a genérico si es necesario
        $skus = ['AGM-H6', 'AGM-H7', 'BAGM-H4', 'MBAGM-65-A', 'MBTXM-120700', 'MBXT-65-750', 'MBXT-96R-590', 'MBXTM-85550'];
        DB::table('productos')->whereIn('sku', $skus)->update([
            'nombre' => 'Baterias',
            'categoria_id' => 3,
        ]);
    }
};
