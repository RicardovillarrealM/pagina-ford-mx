<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\SiteBanner;

class SiteBannerSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // 1. Carrusel Principal (Hero Slides)
        if (SiteBanner::where('section', 'hero')->count() === 0) {
            SiteBanner::create([
                'section' => 'hero',
                'title' => 'Repuestos Genuinos Ford',
                'subtitle' => 'Mantén tu vehículo como nuevo con piezas originales.',
                'button_text' => 'Ver Catálogo',
                'button_link' => '/categoria/todos',
                'bg_color' => 'bg-gradient-to-r from-[#DF0A22] to-[#800512]',
                'order' => 1,
                'is_active' => true,
            ]);

            SiteBanner::create([
                'section' => 'hero',
                'title' => 'Envío Gratis a Todo México',
                'subtitle' => 'En compras superiores a $2,999. Recibe en la puerta de tu casa.',
                'button_text' => 'Comprar Ahora',
                'button_link' => '/categoria/todos',
                'bg_color' => 'bg-gradient-to-r from-[#101010] to-[#2d2d2d]',
                'order' => 2,
                'is_active' => true,
            ]);

            SiteBanner::create([
                'section' => 'hero',
                'title' => 'Accesorios Motorcraft',
                'subtitle' => 'Calidad profesional garantizada por los expertos.',
                'button_text' => 'Ver Accesorios',
                'button_link' => '/categoria/todos',
                'bg_color' => 'bg-gradient-to-r from-[#d90000] to-[#b30000]',
                'order' => 3,
                'is_active' => true,
            ]);
        }

        // 2. Banner de Liquidación
        if (SiteBanner::where('section', 'liquidation')->count() === 0) {
            SiteBanner::create([
                'section' => 'liquidation',
                'badge' => '¡Liquidación de Inventario!',
                'title' => 'REMATE DE REFACCIONES FORD',
                'subtitle' => 'Oportunidad única para adquirir recambios originales Ford a precios de liquidación. Ayúdanos a vaciar el almacén antes de que se agoten.',
                'button_text' => 'Ver Liquidación Ahora',
                'button_link' => '/categoria/ford',
                'bg_color' => 'bg-[#003478]',
                'extra_data' => [
                    'discount_title' => 'Descuentos de hasta',
                    'discount_percent' => '70%',
                    'discount_caption' => 'En piezas seleccionadas',
                ],
                'order' => 1,
                'is_active' => true,
            ]);
        }

        // 3. Tarjetas Promocionales (Cards 1 y 2)
        if (SiteBanner::where('section', 'promo_card')->count() === 0) {
            SiteBanner::create([
                'section' => 'promo_card',
                'badge' => 'Oferta Limitada',
                'title' => 'Kit de Afinación Completa',
                'subtitle' => 'Para Ford Figo y Fiesta 2018+',
                'button_text' => 'Ver Oferta',
                'button_link' => '/categoria/todos',
                'bg_color' => 'bg-gradient-to-br from-gray-900 to-gray-800',
                'order' => 1,
                'is_active' => true,
            ]);

            SiteBanner::create([
                'section' => 'promo_card',
                'badge' => 'Novedad',
                'title' => 'Accesorios Off-Road',
                'subtitle' => 'Equipa tu Ranger o Raptor',
                'button_text' => 'Explorar',
                'button_link' => '/categoria/todos',
                'bg_color' => 'bg-gradient-to-br from-[#DF0A22] to-[#800512]',
                'order' => 2,
                'is_active' => true,
            ]);
        }
    }
}
