import React, { useState, useEffect } from 'react';
import { X, AlertTriangle, TrendingUp, Package } from 'lucide-react';
import { usePage, Head, Link } from '@inertiajs/react';
import Sidebar from '@/Components_Admin/Sidebar';
import Paginator from '@/Components/Paginator';
import AdminHeader from '@/Components_Admin/AdminHeader';
import StatsCard from '@/Components_Admin/StatsCard';
import ProductCreateModal from './Products/Create';
import RecentOrdersTable, { Order } from '@/Components_Admin/RecentOrdersTable';
import RevenueChart from '@/Components_Admin/RevenueChart';

interface HomeAdminProps {
    auth: {
        user: {
            name: string;
            email: string;
        }
    };
    categories: Array<{
        categoria_id: number;
        nombre: string;
    }>;
    totalProducts?: number;
    unitsAddedThisWeek?: number;
    stats?: {
        ordersToday?: number;
        monthlyIncome?: string;
        weeklyIncome?: string;
    };
    orders: {
        data: any[];
        links: any[];
    };
    revenueChartData?: any[];
    lowStockProducts?: any[];
}

export default function Home_Admin({ auth, categories, totalProducts = 0, unitsAddedThisWeek = 0 }: HomeAdminProps) {
    const page = usePage();
    const props = page.props as any;
    const incomingStats = props.stats || ({} as any);
    const recentOrders = props.recentOrders;
    const orders = (recentOrders && !Array.isArray(recentOrders))
        ? recentOrders
        : { data: Array.isArray(recentOrders) ? recentOrders : [], links: [] };
    const revenueChartData = props.revenueChartData || [];
    const lowStockProducts = props.lowStockProducts || [];

    const [showCreate, setShowCreate] = useState(false);
    const [toastMessage, setToastMessage] = useState<string | null>(null);

    // Chart state
    const [period, setPeriod] = useState('week');
    const [customRange, setCustomRange] = useState({ start: '', end: '' });

    useEffect(() => {
        if (toastMessage) {
            const t = setTimeout(() => setToastMessage(null), 5000);
            return () => clearTimeout(t);
        }
    }, [toastMessage]);

    useEffect(() => {
        const handler = (ev: any) => {
            const detail = ev?.detail ?? {};
            if (typeof detail.totalProducts === 'number') {
                setTotalProductsState(detail.totalProducts);
            }
            if (typeof detail.unitsAddedThisWeek === 'number') {
                setUnitsAddedThisWeekState(detail.unitsAddedThisWeek);
            }
        };

        window.addEventListener('admin:stats-updated', handler as EventListener);
        return () => window.removeEventListener('admin:stats-updated', handler as EventListener);
    }, []);

    useEffect(() => {
        const originalOverflow = document.body.style.overflow;
        if (showCreate) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = originalOverflow || '';
        }
        return () => {
            document.body.style.overflow = originalOverflow || '';
        };
    }, [showCreate]);

    const [totalProductsState, setTotalProductsState] = React.useState<number>(totalProducts);
    const [unitsAddedThisWeekState, setUnitsAddedThisWeekState] = React.useState<number>(unitsAddedThisWeek);

    return (
        <div className="flex bg-gray-50 dark:bg-gray-950 min-h-screen transition-colors duration-300">
            <Head title="Menu Admin" />
            <Sidebar />

            <main className={`flex-1 p-3 sm:p-6 lg:p-8 min-w-0 w-full overflow-x-hidden ${showCreate ? 'blur-sm pointer-events-none select-none' : ''}`}>
                <AdminHeader />

                {/* Top Section: Analytics & Alerts */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8 mb-6 sm:mb-8">

                    {/* Left Column: Revenue Chart */}
                    <div className="lg:col-span-2">
                        <RevenueChart
                            data={revenueChartData}
                            period={period}
                            onPeriodChange={setPeriod}
                            customRange={customRange}
                            onCustomChange={(k, v) => setCustomRange({ ...customRange, [k]: v })}
                        />
                    </div>

                    {/* Right Column: Alerts & Quick Actions */}
                    <div className="space-y-4 sm:space-y-6">
                        {/* Low Stock Alert */}
                        <div className="bg-white dark:bg-gray-800 p-4 sm:p-6 rounded-xl sm:rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm transition-colors">
                            <h3 className="font-bold text-gray-900 dark:text-gray-100 text-base sm:text-lg mb-4 flex items-center gap-2">
                                <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0" />
                                <span>Alerta de Stock Bajo</span>
                            </h3>
                            {lowStockProducts.length > 0 ? (
                                <div className="space-y-3">
                                    {lowStockProducts.map((prod: any) => (
                                        <div key={prod.producto_id} className="flex items-center gap-3 p-3 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-100 dark:border-amber-800">
                                            {prod.imagen_url ? (
                                                <img src={prod.imagen_url} alt="" className="w-10 h-10 rounded object-cover flex-shrink-0" />
                                            ) : (
                                                <div className="w-10 h-10 rounded bg-amber-200 dark:bg-amber-800 flex items-center justify-center text-amber-700 dark:text-amber-300 flex-shrink-0">
                                                    <Package className="w-5 h-5" />
                                                </div>
                                            )}
                                            <div className="flex-1 min-w-0">
                                                <p className="font-semibold text-gray-900 dark:text-gray-100 truncate text-sm">{prod.nombre}</p>
                                                <p className="text-xs text-amber-700 dark:text-amber-400 font-medium">Quedan: {prod.stock} unidades</p>
                                            </div>
                                        </div>
                                    ))}
                                    <Link href={route('admin.products.index')} className="block w-full mt-2 text-center text-sm text-indigo-600 dark:text-indigo-400 font-medium hover:underline">
                                        Ver todo el inventario
                                    </Link>
                                </div>
                            ) : (
                                <div className="text-center py-6 sm:py-8 text-gray-500 dark:text-gray-400 text-sm">
                                    <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-full flex items-center justify-center mx-auto mb-3">
                                        <Package className="w-6 h-6" />
                                    </div>
                                    <p className="font-medium text-gray-700 dark:text-gray-300">¡Todo en orden!</p>
                                    <p className="text-xs mt-1">No hay productos con stock crítico.</p>
                                    <Link href={route('admin.products.index')} className="block mt-2 text-xs text-indigo-600 dark:text-indigo-400 hover:underline font-medium">
                                        Ir al inventario
                                    </Link>
                                </div>
                            )}
                        </div>

                        {/* Quick Tips or Info */}
                        <div className="bg-gradient-to-br from-indigo-600 to-purple-700 p-4 sm:p-6 rounded-xl sm:rounded-2xl shadow-md text-white">
                            <h3 className="font-bold text-base sm:text-lg mb-2 flex items-center gap-2">
                                <TrendingUp className="w-5 h-5 flex-shrink-0" />
                                <span>Tip del Día</span>
                            </h3>
                            <p className="text-indigo-100 text-sm mb-4">
                                Mantener tu inventario actualizado ayuda a evitar cancelaciones. Revisa las alertas de stock regularmente.
                            </p>
                            <Link href={route('admin.products.index')} className="block w-full text-center bg-white/10 hover:bg-white/20 backdrop-blur-sm py-2 rounded-lg text-sm font-semibold transition-colors">
                                Ir al Inventario
                            </Link>
                        </div>
                    </div>
                </div>

                {/* Bottom Section: Recent Orders */}
                <section>
                    <RecentOrdersTable orders={orders.data} onNewProduct={() => setShowCreate(true)} showNewButton={false} />
                    {orders.links && orders.links.length > 3 && (
                        <div className="mt-4">
                            <Paginator links={orders.links} />
                        </div>
                    )}
                </section>

            </main>
            {showCreate && (
                <ProductCreateModal
                    categories={categories}
                    onClose={() => setShowCreate(false)}
                    onCreated={(name) => { setToastMessage(`Producto "${name}" creado correctamente`); setShowCreate(false); }}
                />
            )}
            {toastMessage && (
                <div className="fixed bottom-4 right-4 z-50">
                    <div className="bg-green-600 text-white px-4 py-3 rounded shadow-lg flex items-center gap-3">
                        <div className="flex-1">{toastMessage}</div>
                        <button onClick={() => setToastMessage(null)} className="p-1 rounded hover:bg-green-700/60" aria-label="Cerrar notificación">
                            <X className="w-4 h-4 text-white" />
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
