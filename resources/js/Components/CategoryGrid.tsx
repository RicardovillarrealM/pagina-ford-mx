import { Link } from '@inertiajs/react';
import { Droplet, Battery, Disc, Zap, Filter, Activity } from 'lucide-react';

const CATEGORIES = [
    { name: "Aceites", icon: Droplet, color: "bg-blue-50 text-blue-600", link: "/categoria/aceite-de-motor" },
    { name: "Baterías", icon: Battery, color: "bg-yellow-50 text-yellow-600", link: "/categoria/baterias" },
    { name: "Balatas", icon: Disc, color: "bg-red-50 text-red-600", link: "/categoria/balatas" },
    { name: "Bujías", icon: Zap, color: "bg-orange-50 text-orange-600", link: "/categoria/bujias" },
    { name: "Filtros", icon: Filter, color: "bg-green-50 text-green-600", link: "/categoria/filtros" },
    { name: "Amortiguadores", icon: Activity, color: "bg-indigo-50 text-indigo-600", link: "/categoria/amortiguadores" },
];

export default function CategoryGrid() {
    return (
        <section className="py-12">
            <h3 className="text-2xl font-bold text-[#060357] dark:text-blue-400 mb-8 flex items-center gap-2">
                <span className="w-1 h-8 bg-red-600 rounded-full inline-block"></span>
                Categorías Populares
            </h3>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
                {CATEGORIES.map((cat, idx) => (
                    <Link
                        href={cat.link}
                        key={idx}
                        className="group flex flex-col items-center p-6 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md hover:border-blue-100 dark:hover:border-blue-500/30 transition-all duration-300 transform hover:-translate-y-1"
                    >
                        <div className={`p-4 rounded-full mb-4 ${cat.color} group-hover:scale-110 transition-transform`}>
                            <cat.icon size={28} />
                        </div>
                        <span className="font-semibold text-gray-700 dark:text-gray-200 group-hover:text-[#060357] dark:group-hover:text-blue-400 transition-colors">
                            {cat.name}
                        </span>
                    </Link>
                ))}
            </div>
        </section>
    );
}
