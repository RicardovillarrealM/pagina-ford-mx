import { Link } from '@inertiajs/react';
import { Droplet, Battery, Disc, Zap, Filter, Activity, BookOpen, ArrowRight } from 'lucide-react';

const CATEGORIES = [
    { 
        name: "Aceites", 
        badge: "Viscosidad y Motor", 
        icon: Droplet, 
        color: "bg-blue-50 text-blue-600 border-blue-100", 
        link: "/guias/aceites" 
    },
    { 
        name: "Baterías", 
        badge: "Sistema Eléctrico", 
        icon: Battery, 
        color: "bg-yellow-50 text-yellow-600 border-yellow-100", 
        link: "/guias/baterias" 
    },
    { 
        name: "Balatas", 
        badge: "Frenado y Seguridad", 
        icon: Disc, 
        color: "bg-red-50 text-red-600 border-red-100", 
        link: "/guias/balatas" 
    },
    { 
        name: "Bujías", 
        badge: "Encendido y Afinación", 
        icon: Zap, 
        color: "bg-orange-50 text-orange-600 border-orange-100", 
        link: "/guias/bujias" 
    },
    { 
        name: "Filtros", 
        badge: "Aire, Aceite y Gasolina", 
        icon: Filter, 
        color: "bg-emerald-50 text-emerald-600 border-emerald-100", 
        link: "/guias/filtros" 
    },
    { 
        name: "Amortiguadores", 
        badge: "Suspensión y Rebote", 
        icon: Activity, 
        color: "bg-indigo-50 text-indigo-600 border-indigo-100", 
        link: "/guias/amortiguadores" 
    },
];

export default function CategoryGrid() {
    return (
        <section className="py-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-6 gap-2">
                <div>
                    <h3 className="text-2xl font-bold text-[#DF0A22] dark:text-blue-400 flex items-center gap-2">
                        <span className="w-1 h-7 bg-red-600 rounded-full inline-block"></span>
                        Categorías Informativas
                    </h3>
                    <p className="text-xs sm:text-sm text-gray-500 mt-1">
                        Aprende a diagnosticar, cuidar y saber cuándo reemplazar cada refacción de tu vehículo.
                    </p>
                </div>

                <Link
                    href="/categoria/todos"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#DF0A22] hover:text-blue-700 transition-colors group self-start sm:self-auto"
                >
                    <span>Ver catálogo completo</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </Link>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-5">
                {CATEGORIES.map((cat, idx) => (
                    <Link
                        href={cat.link}
                        key={idx}
                        className="group flex flex-col items-center text-center p-5 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-lg hover:border-blue-200 dark:hover:border-blue-500/30 transition-all duration-300 transform hover:-translate-y-1 relative overflow-hidden"
                    >
                        <div className={`p-3.5 rounded-2xl mb-3 ${cat.color} border group-hover:scale-110 transition-transform shadow-xs`}>
                            <cat.icon size={26} />
                        </div>
                        
                        <span className="font-bold text-gray-800 dark:text-gray-100 text-sm group-hover:text-[#DF0A22] dark:group-hover:text-blue-400 transition-colors">
                            {cat.name}
                        </span>

                        <span className="text-[10px] font-medium text-gray-600 dark:text-gray-400 mt-1 line-clamp-1">
                            {cat.badge}
                        </span>

                        <span className="mt-3 text-[11px] font-semibold text-blue-600 dark:text-blue-400 opacity-0 group-hover:opacity-100 transition-opacity inline-flex items-center gap-0.5">
                            Ver guía técnica →
                        </span>
                    </Link>
                ))}
            </div>
        </section>
    );
}
