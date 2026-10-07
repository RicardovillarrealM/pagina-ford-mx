import React, { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import BaseLayout from '@/Layouts/BaseLayout';
import HeroCarousel from '@/Components/HeroCarousel';
import CategoryGrid from '@/Components/CategoryGrid';
import { Truck, Shield, CreditCard, Headphones } from 'lucide-react';

interface WelcomeProps {
    heroSlides?: any[];
    liquidationBanner?: any;
    promoCards?: any[];
}

export default function Welcome({ heroSlides, liquidationBanner, promoCards }: WelcomeProps) {
    const [liqImageFailed, setLiqImageFailed] = useState(false);
    const card1 = promoCards?.[0] || {
        badge: 'Oferta Limitada',
        title: 'Kit de Afinación \n Completa',
        subtitle: 'Para Ford Figo y Fiesta 2018+',
        button_text: 'Ver Oferta',
        button_link: '/categoria/todos',
        bg_color: 'bg-gradient-to-br from-gray-900 to-gray-800 dark:from-gray-800 dark:to-gray-900',
    };

    const card2 = promoCards?.[1] || {
        badge: 'Novedad',
        title: 'Accesorios \n Off-Road',
        subtitle: 'Equipa tu Ranger o Raptor',
        button_text: 'Explorar',
        button_link: '/categoria/todos',
        bg_color: 'bg-gradient-to-br from-[#DF0A22] to-[#800512] dark:from-[#990717] dark:to-[#50030c]',
    };

    return (
        <BaseLayout>
            <Head title="Bienvenido" />

            <div className="min-h-screen bg-[#fafafa] dark:bg-gray-950 transition-colors duration-300">
                {/* Hero Section */}
                <div className="max-w-[1280px] mx-auto px-4 md:px-6 pt-8 pb-12">
                    <HeroCarousel slides={heroSlides} />
                </div>

                {/* Trust Indicators */}
                <div className="bg-white dark:bg-gray-900 border-y border-gray-100 dark:border-gray-800 shadow-sm transition-colors duration-300">
                    <div className="max-w-[1280px] mx-auto px-4 md:px-6 py-10">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                            <FeatureCard
                                icon={Truck}
                                title="Envío Rápido"
                                desc="A todo México en 24-48 hrs"
                            />
                            <FeatureCard
                                icon={Shield}
                                title="Garantía Ford"
                                desc="Piezas 100% originales"
                            />
                            <FeatureCard
                                icon={CreditCard}
                                title="Pago Seguro"
                                desc="Tarjetas, PayPal y más"
                            />
                            <FeatureCard
                                icon={Headphones}
                                title="Soporte Experto"
                                desc="Asesoría técnica personalizada"
                            />
                        </div>
                    </div>
                </div>

                {/* Liquidation Section - Full Width High Impact */}
                {liquidationBanner !== null && (
                    (() => {
                        const isCustomCssBg = liquidationBanner?.bg_color && (
                            liquidationBanner.bg_color.startsWith('#') || 
                            liquidationBanner.bg_color.startsWith('linear-gradient') || 
                            liquidationBanner.bg_color.startsWith('rgb')
                        );
                        const showDiscount = liquidationBanner?.extra_data?.show_discount !== false && 
                                             liquidationBanner?.extra_data?.show_discount !== '0' && 
                                             liquidationBanner?.extra_data?.show_discount !== 0;
                        const showLiqButton = liquidationBanner?.extra_data?.show_button !== false && 
                                              liquidationBanner?.extra_data?.show_button !== '0' && 
                                              liquidationBanner?.extra_data?.show_button !== 0 && 
                                              Boolean(liquidationBanner?.button_text);
                        const liqImageUrl = liqImageFailed ? null : liquidationBanner?.image_url;
                        const isGraphic = Boolean(
                            liqImageUrl && (
                                liquidationBanner?.extra_data?.is_graphic_banner === true ||
                                liquidationBanner?.extra_data?.is_graphic_banner === '1' ||
                                liquidationBanner?.extra_data?.banner_mode === 'graphic'
                            )
                        );
                        const imageFit = liquidationBanner?.extra_data?.image_fit || (isGraphic ? 'contain' : 'cover');
                        const bannerLink = liquidationBanner?.button_link || '/categoria/todos';

                        /* MODO ARTE GRÁFICO: La imagen ya viene con su propio diseño y texto publicitario */
                        if (isGraphic && liqImageUrl) {
                            return (
                                <div className="w-full mb-12">
                                    <Link
                                        href={bannerLink}
                                        className={`block group w-full relative overflow-hidden transition-all duration-300 shadow-md hover:shadow-xl cursor-pointer ${!isCustomCssBg ? (liquidationBanner?.bg_color || 'bg-gray-900') : ''}`}
                                        style={isCustomCssBg ? { background: liquidationBanner?.bg_color } : undefined}
                                    >
                                        {imageFit === 'contain' ? (
                                            <div className="relative w-full min-h-[220px] sm:min-h-[300px] md:min-h-[380px] lg:min-h-[440px] flex items-center justify-center overflow-hidden">
                                                {/* Fondo difuminado que rellena elegantes laterales sin deformar la imagen original */}
                                                <img
                                                    src={liqImageUrl}
                                                    alt=""
                                                    aria-hidden="true"
                                                    onError={() => setLiqImageFailed(true)}
                                                    className="absolute inset-0 w-full h-full object-cover blur-2xl opacity-40 scale-110 pointer-events-none"
                                                />
                                                <div className="absolute inset-0 bg-black/25"></div>
                                                {/* Imagen completa, 100% nítida y sin ningún corte */}
                                                <img
                                                    src={liqImageUrl}
                                                    alt={liquidationBanner?.title || 'Promoción Ford'}
                                                    onError={() => setLiqImageFailed(true)}
                                                    className="relative z-10 w-full h-auto max-h-[520px] object-contain mx-auto transition-transform duration-500 group-hover:scale-[1.01]"
                                                />
                                            </div>
                                        ) : (
                                            /* Modo Ancho Completo Estilo Nissan (Edge-to-Edge 100% Pantalla Proporcional) */
                                            <div className="relative w-full overflow-hidden flex items-center justify-center">
                                                <img
                                                    src={liqImageUrl}
                                                    alt={liquidationBanner?.title || 'Promoción Ford'}
                                                    onError={() => setLiqImageFailed(true)}
                                                    className="w-full h-auto block object-cover transition-transform duration-500 group-hover:scale-[1.008]"
                                                />
                                            </div>
                                        )}
                                    </Link>
                                </div>
                            );
                        }

                        /* MODO MODULAR: Fondo + Textos editables en HTML (o Fallback si la imagen no carga) */
                        return (
                            <div 
                                className={`w-full text-white py-12 md:py-16 relative overflow-hidden mb-12 ${!isCustomCssBg ? (liquidationBanner?.bg_color || 'bg-[#003478] dark:bg-[#002a5c]') : ''}`}
                                style={isCustomCssBg ? { background: liquidationBanner?.bg_color } : undefined}
                            >
                                {liqImageUrl && (
                                    <>
                                        {imageFit === 'contain' ? (
                                            <div className="absolute inset-0 flex items-center justify-end overflow-hidden pointer-events-none">
                                                <img
                                                    src={liqImageUrl}
                                                    alt=""
                                                    aria-hidden="true"
                                                    onError={() => setLiqImageFailed(true)}
                                                    className="absolute inset-0 w-full h-full object-cover blur-2xl opacity-35 scale-110"
                                                />
                                                <img
                                                    src={liqImageUrl}
                                                    alt={liquidationBanner.title || 'Fondo Liquidación'}
                                                    onError={() => setLiqImageFailed(true)}
                                                    className="relative z-0 max-h-full max-w-[65%] object-contain object-right ml-auto"
                                                />
                                                <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/40 to-transparent"></div>
                                            </div>
                                        ) : (
                                            <>
                                                <img
                                                    src={liqImageUrl}
                                                    alt="Fondo Liquidación"
                                                    onError={() => setLiqImageFailed(true)}
                                                    className="absolute inset-0 w-full h-full object-cover"
                                                />
                                                {/* Sombra sutil de izquierda a derecha para legibilidad de textos sin opacar la imagen */}
                                                <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/40 to-transparent"></div>
                                            </>
                                        )}
                                    </>
                                )}
                                <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]"></div>
                                <div className="absolute right-0 top-0 h-full w-1/3 bg-gradient-to-l from-black/20 to-transparent"></div>
                                <div className="absolute -right-20 -top-40 w-96 h-96 bg-blue-500 rounded-full mix-blend-overlay filter blur-3xl opacity-20"></div>

                                <div className={`max-w-[1280px] mx-auto px-4 md:px-6 relative z-10 flex flex-col md:flex-row items-center ${showDiscount ? 'justify-between gap-8' : 'justify-start gap-6'}`}>
                                    <div className={`${showDiscount ? 'flex-1' : 'max-w-3xl'} text-center md:text-left`}>
                                        {/* Badge naranja (OPCIONAL: solo se muestra si tiene texto) */}
                                        {liquidationBanner?.badge && (
                                            <span className="inline-block bg-orange-600 text-white text-xs font-bold px-4 py-1.5 rounded-full mb-6 uppercase tracking-[0.2em] shadow-lg animate-pulse">
                                                {liquidationBanner.badge}
                                            </span>
                                        )}
                                        <h2 className="text-4xl md:text-5xl lg:text-6xl font-black mb-6 leading-tight tracking-tight drop-shadow-md">
                                            {liquidationBanner?.title || 'REMATE DE REFACCIONES FORD'}
                                        </h2>
                                        {liquidationBanner?.subtitle && (
                                            <p className="text-lg text-blue-100 mb-8 max-w-2xl mx-auto md:mx-0 leading-relaxed drop-shadow">
                                                {liquidationBanner.subtitle}
                                            </p>
                                        )}
                                        {showLiqButton && liquidationBanner?.button_text && (
                                            <Link
                                                href={liquidationBanner?.button_link || '/categoria/todos'}
                                                className="inline-flex items-center gap-3 bg-white text-[#003478] px-8 py-4 rounded-xl font-bold text-lg hover:bg-gray-100 hover:scale-105 transition-all shadow-[0_0_20px_rgba(255,255,255,0.3)]"
                                            >
                                                {liquidationBanner.button_text} <Truck size={24} />
                                            </Link>
                                        )}
                                    </div>

                                    {/* Tarjeta de Descuento (OPCIONAL: solo si está activada) */}
                                    {showDiscount && (
                                        <div className="flex-1 flex justify-center md:justify-end relative">
                                            <div className="relative z-10 bg-white/10 backdrop-blur-md border border-white/25 p-8 rounded-2xl max-w-md shadow-2xl transform rotate-2 hover:rotate-0 transition-transform duration-500">
                                                <div className="text-center">
                                                    <p className="text-blue-100 text-sm uppercase tracking-widest mb-2 font-semibold">
                                                        {liquidationBanner?.extra_data?.discount_title || 'Descuentos de hasta'}
                                                    </p>
                                                    <p className="text-7xl font-black text-white mb-2 tracking-tight">
                                                        {liquidationBanner?.extra_data?.discount_percent || '70%'}
                                                    </p>
                                                    <p className="text-white font-medium border-t border-white/20 pt-4 mt-2 text-sm">
                                                        {liquidationBanner?.extra_data?.discount_caption || 'En piezas seleccionadas'}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })()
                )}

                {/* Main Content */}
                <div className="max-w-[1280px] mx-auto px-4 md:px-6 mb-20">
                    <div className="mb-16">
                        <CategoryGrid />
                    </div>

                    {/* Promo Banners */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {/* Tarjeta 1 (Dinámica) */}
                        {(() => {
                            const showBtn1 = card1?.extra_data?.show_button !== false && 
                                             card1?.extra_data?.show_button !== '0' && 
                                             card1?.extra_data?.show_button !== 0 && 
                                             Boolean(card1?.button_text);

                            return (
                                <Link
                                    href={card1.button_link || '/categoria/todos'}
                                    className={`relative h-[250px] rounded-2xl overflow-hidden group cursor-pointer ${card1.bg_color || 'bg-gradient-to-br from-gray-900 to-gray-800'} p-8 flex flex-col justify-center items-start shadow-lg`}
                                >
                                    {card1.image_url && (
                                        <>
                                            <img src={card1.image_url} alt={card1.title} className="absolute inset-0 w-full h-full object-cover" />
                                            <div className="absolute inset-0 bg-black/60"></div>
                                        </>
                                    )}
                                    <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/diagmonds-light.png')]"></div>
                                    {card1.badge && (
                                        <span className="relative z-10 bg-red-600 text-white text-xs font-bold px-3 py-1 rounded-full mb-4 uppercase tracking-widest">
                                            {card1.badge}
                                        </span>
                                    )}
                                    <h3 className="relative z-10 text-3xl font-bold text-white mb-2 leading-tight whitespace-pre-line">
                                        {card1.title}
                                    </h3>
                                    {card1.subtitle && (
                                        <p className="relative z-10 text-gray-400 mb-6">{card1.subtitle}</p>
                                    )}
                                    {showBtn1 && card1.button_text && (
                                        <span className="relative z-10 text-white font-semibold flex items-center gap-2 group-hover:translate-x-2 transition-transform">
                                            {card1.button_text} <Truck size={18} />
                                        </span>
                                    )}
                                </Link>
                            );
                        })()}

                        {/* Tarjeta 2 (Dinámica) */}
                        {(() => {
                            const showBtn2 = card2?.extra_data?.show_button !== false && 
                                             card2?.extra_data?.show_button !== '0' && 
                                             card2?.extra_data?.show_button !== 0 && 
                                             Boolean(card2?.button_text);

                            return (
                                <Link
                                    href={card2.button_link || '/categoria/todos'}
                                    className={`relative h-[250px] rounded-2xl overflow-hidden group cursor-pointer ${card2.bg_color || 'bg-gradient-to-br from-[#DF0A22] to-[#800512]'} p-8 flex flex-col justify-center items-start shadow-lg`}
                                >
                                    {card2.image_url && (
                                        <>
                                            <img src={card2.image_url} alt={card2.title} className="absolute inset-0 w-full h-full object-cover" />
                                            <div className="absolute inset-0 bg-black/60"></div>
                                        </>
                                    )}
                                    <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/diagmonds-light.png')]"></div>
                                    {card2.badge && (
                                        <span className="relative z-10 bg-white/20 text-white text-xs font-bold px-3 py-1 rounded-full mb-4 uppercase tracking-widest backdrop-blur-xs">
                                            {card2.badge}
                                        </span>
                                    )}
                                    <h3 className="relative z-10 text-3xl font-bold text-white mb-2 leading-tight whitespace-pre-line">
                                        {card2.title}
                                    </h3>
                                    {card2.subtitle && (
                                        <p className="relative z-10 text-white/90 mb-6">{card2.subtitle}</p>
                                    )}
                                    {showBtn2 && card2.button_text && (
                                        <span className="relative z-10 text-white font-semibold flex items-center gap-2 group-hover:translate-x-2 transition-transform">
                                            {card2.button_text} <Shield size={18} />
                                        </span>
                                    )}
                                </Link>
                            );
                        })()}

                        {/* Tarjeta 3 (FIJA INSTITUCIONAL - TikTok Ford Zapata) */}
                        <a
                            href="https://www.tiktok.com/@ford_zapata_pachuca"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="relative h-[250px] rounded-2xl overflow-hidden group cursor-pointer bg-gradient-to-br from-black via-[#0d0d0d] to-gray-900 p-8 flex flex-col justify-center items-start shadow-lg border border-white/5 transition-all duration-300 hover:scale-[1.02] hover:shadow-[0_0_20px_rgba(0,242,234,0.15),_0_0_20px_rgba(254,44,85,0.15)]"
                        >
                            <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]"></div>
                            <div className="absolute -right-10 -bottom-10 w-24 h-24 bg-[#00f2ea]/20 rounded-full filter blur-xl group-hover:bg-[#00f2ea]/30 transition-colors"></div>
                            <div className="absolute -left-10 -top-10 w-24 h-24 bg-[#fe2c55]/20 rounded-full filter blur-xl group-hover:bg-[#fe2c55]/30 transition-colors"></div>

                            <span className="relative z-10 bg-white/10 text-white text-[10px] font-bold px-3 py-1 rounded-full mb-4 uppercase tracking-[0.2em] flex items-center gap-1.5 border border-white/10">
                                <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-[#fe2c55]" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.02 1.59 4.23.83.99 1.97 1.69 3.22 2.01.02 1.34-.01 2.68-.02 4.02-1.22-.09-2.42-.58-3.41-1.31-.86-.61-1.54-1.46-1.99-2.42V14.1c0 1.25-.26 2.5-.77 3.66-.75 1.63-2.14 2.92-3.83 3.53-1.63.6-3.45.6-5.08-.01-1.68-.61-3.07-1.89-3.83-3.52-.76-1.63-1-3.48-.68-5.26.47-2.39 2.04-4.52 4.23-5.49 1.48-.64 3.12-.76 4.67-.35v4.11c-.81-.29-1.7-.27-2.5.06-1.07.43-1.89 1.33-2.22 2.45-.33 1.13-.13 2.37.53 3.32.65.94 1.7 1.52 2.84 1.56 1.19.06 2.39-.49 3.02-1.52.41-.65.62-1.42.61-2.19V.02z" />
                                </svg>
                                @ford_zapata_pachuca
                            </span>
                            <h3 className="relative z-10 text-3xl font-black text-white mb-2 leading-tight group-hover:text-[#00f2ea] transition-colors">
                                Síguenos en <br />
                                <span className="text-[#fe2c55]">TikTok</span>
                            </h3>
                            <p className="relative z-10 text-gray-400 text-xs mb-6 leading-relaxed">
                                Consejos de mantenimiento, reviews y detrás de cámaras.
                            </p>
                            <span className="relative z-10 text-white font-bold text-xs flex items-center gap-2 group-hover:translate-x-2 transition-transform">
                                Ver videos <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2.5" stroke="currentColor" className="w-4 h-4 text-[#00f2ea]"><path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" /></svg>
                            </span>
                        </a>
                    </div>
                </div>
            </div>
        </BaseLayout>
    );
}

// Simple internal helper component
function FeatureCard({ icon: Icon, title, desc }: { icon: any, title: string, desc: string }) {
    return (
        <div className="flex items-center gap-4 p-4 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
            <div className="p-3 bg-blue-50 dark:bg-gray-700 text-[#DF0A22] dark:text-blue-300 rounded-full">
                <Icon size={24} />
            </div>
            <div>
                <h4 className="font-bold text-gray-900 dark:text-gray-100">{title}</h4>
                <p className="text-sm text-gray-500 dark:text-gray-400">{desc}</p>
            </div>
        </div>
    );
}
