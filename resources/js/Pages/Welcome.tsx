import { Head, Link } from '@inertiajs/react';
import BaseLayout from '@/Layouts/BaseLayout';
import HeroCarousel from '@/Components/HeroCarousel';
import CategoryGrid from '@/Components/CategoryGrid';
import { Truck, Shield, CreditCard, Headphones } from 'lucide-react';

export default function Welcome() {
    return (
        <BaseLayout>
            <Head title="Bienvenido" />

            <div className="min-h-screen bg-[#fafafa] dark:bg-gray-950 transition-colors duration-300">
                {/* Hero Section */}
                <div className="max-w-[1280px] mx-auto px-4 md:px-6 pt-8 pb-12">
                    <HeroCarousel />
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
                <div className="w-full bg-[#003478] dark:bg-[#002a5c] text-white py-12 md:py-16 relative overflow-hidden mb-12">
                    <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]"></div>
                    <div className="absolute right-0 top-0 h-full w-1/3 bg-gradient-to-l from-black/20 to-transparent"></div>
                    <div className="absolute -right-20 -top-40 w-96 h-96 bg-blue-500 rounded-full mix-blend-overlay filter blur-3xl opacity-20"></div>

                    <div className="max-w-[1280px] mx-auto px-4 md:px-6 relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
                        <div className="flex-1 text-center md:text-left">
                            <span className="inline-block bg-orange-600 text-white text-xs font-bold px-4 py-1.5 rounded-full mb-6 uppercase tracking-[0.2em] shadow-lg animate-pulse">
                                ¡Liquidación de Inventario!
                            </span>
                            <h2 className="text-4xl md:text-5xl lg:text-6xl font-black mb-6 leading-tight tracking-tight">
                                REMATE DE <br />
                                <span className="text-blue-300">REFACCIONES FORD</span>
                            </h2>
                            <p className="text-lg text-blue-100 mb-8 max-w-xl mx-auto md:mx-0 leading-relaxed">
                                Oportunidad única para adquirir recambios originales Ford a precios de liquidación. Ayúdanos a vaciar el almacén antes de que se agoten.
                            </p>
                            <Link
                                href="/categoria/ford"
                                className="inline-flex items-center gap-3 bg-white text-[#003478] px-8 py-4 rounded-xl font-bold text-lg hover:bg-gray-100 hover:scale-105 transition-all shadow-[0_0_20px_rgba(255,255,255,0.3)]"
                            >
                                Ver Liquidación Ahora <Truck size={24} />
                            </Link>
                        </div>

                        {/* Decorative Visual Side */}
                        <div className="flex-1 flex justify-center md:justify-end relative">
                            <div className="relative z-10 bg-white/10 backdrop-blur-sm border border-white/20 p-8 rounded-2xl max-w-md transform rotate-2 hover:rotate-0 transition-transform duration-500">
                                <div className="text-center">
                                    <p className="text-blue-200 text-sm uppercase tracking-widest mb-2">Descuentos de hasta</p>
                                    <p className="text-7xl font-black text-white mb-2">70%</p>
                                    <p className="text-white font-medium border-t border-white/20 pt-4 mt-2">En piezas seleccionadas</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Main Content */}
                <div className="max-w-[1280px] mx-auto px-4 md:px-6 mb-20">
                    <div className="mb-16">
                        <CategoryGrid />
                    </div>

                    {/* Promo Banners */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="relative h-[250px] rounded-2xl overflow-hidden group cursor-pointer bg-gradient-to-br from-gray-900 to-gray-800 dark:from-gray-800 dark:to-gray-900 p-8 flex flex-col justify-center items-start shadow-lg">
                            <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/diagmonds-light.png')]"></div>
                            <span className="relative z-10 bg-red-600 text-white text-xs font-bold px-3 py-1 rounded-full mb-4 uppercase tracking-widest">
                                Oferta Limitada
                            </span>
                            <h3 className="relative z-10 text-3xl font-bold text-white mb-2 leading-tight">
                                Kit de Afinación <br /> Completa
                            </h3>
                            <p className="relative z-10 text-gray-400 mb-6">Para Ford Figo y Fiesta 2018+</p>
                            <span className="relative z-10 text-white font-semibold flex items-center gap-2 group-hover:translate-x-2 transition-transform">
                                Ver Oferta <Truck size={18} />
                            </span>
                        </div>

                        <div className="relative h-[250px] rounded-2xl overflow-hidden group cursor-pointer bg-gradient-to-br from-[#060357] to-[#040238] dark:from-[#08056e] dark:to-[#05034a] p-8 flex flex-col justify-center items-start shadow-lg">
                            <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/diagmonds-light.png')]"></div>
                            <span className="relative z-10 bg-blue-400 text-[#060357] text-xs font-bold px-3 py-1 rounded-full mb-4 uppercase tracking-widest">
                                Novedad
                            </span>
                            <h3 className="relative z-10 text-3xl font-bold text-white mb-2 leading-tight">
                                Accesorios <br /> Off-Road
                            </h3>
                            <p className="relative z-10 text-blue-200 mb-6">Equipa tu Ranger o Raptor</p>
                            <span className="relative z-10 text-white font-semibold flex items-center gap-2 group-hover:translate-x-2 transition-transform">
                                Explorar <Shield size={18} />
                            </span>
                        </div>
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
            <div className="p-3 bg-blue-50 dark:bg-gray-700 text-[#060357] dark:text-blue-300 rounded-full">
                <Icon size={24} />
            </div>
            <div>
                <h4 className="font-bold text-gray-900 dark:text-gray-100">{title}</h4>
                <p className="text-sm text-gray-500 dark:text-gray-400">{desc}</p>
            </div>
        </div>
    );
}
