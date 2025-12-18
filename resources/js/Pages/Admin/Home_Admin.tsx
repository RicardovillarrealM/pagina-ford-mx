import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { usePage, Head } from '@inertiajs/react';
import Sidebar from '@/Components_Admin/Sidebar';
import AdminHeader from '@/Components_Admin/AdminHeader';
import StatsCard from '@/Components_Admin/StatsCard';
import ProductCreateModal from './Products/Create';
import RecentOrdersTable, { Order } from '@/Components_Admin/RecentOrdersTable'; // Importar Order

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
    recentOrders?: any[];
}

export default function Home_Admin({ auth, categories, totalProducts = 0, unitsAddedThisWeek = 0 }: HomeAdminProps) {
    // Usar datos reales pasados desde el controlador (Inertia)
    const page = usePage();
    const props = page.props as any;
    const incomingStats = props.stats || ({} as any);
    const incomingRecentOrders = props.recentOrders || [];

    const orders: Order[] = incomingRecentOrders.map((o: any) => ({
        id: o.id,
        client: o.client,
        product: o.product,
        date: o.date,
        total: o.total,
        status: o.status,
    }));

    const [showCreate, setShowCreate] = useState(false);
    const [toastMessage, setToastMessage] = useState<string | null>(null);

    useEffect(() => {
        if (toastMessage) {
            const t = setTimeout(() => setToastMessage(null), 5000);
            return () => clearTimeout(t);
        }
    }, [toastMessage]);

    // Listener para actualizaciones emitidas desde el frontend (p.ej. Create.tsx)
    useEffect(() => {
        const handler = (ev: any) => {
            const detail = ev?.detail ?? {};
            // Actualizar el total de productos
            if (typeof detail.totalProducts === 'number') {
                setTotalProductsState(detail.totalProducts);
            }
            // Actualizar las unidades añadidas esta semana
            if (typeof detail.unitsAddedThisWeek === 'number') {
                setUnitsAddedThisWeekState(detail.unitsAddedThisWeek);
            }
        };

        window.addEventListener('admin:stats-updated', handler as EventListener);
        return () => window.removeEventListener('admin:stats-updated', handler as EventListener);
    }, []);

    // Bloquear scroll del body cuando el modal está abierto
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

    // State local que podemos actualizar dinámicamente cuando el frontend
    // reciba nuevos datos (p.ej. tras crear un producto y consultar /admin/stats)
    const [totalProductsState, setTotalProductsState] = React.useState<number>(totalProducts);
    const [unitsAddedThisWeekState, setUnitsAddedThisWeekState] = React.useState<number>(unitsAddedThisWeek);

    console.log('🎯 Estado actual:', { totalProductsState, unitsAddedThisWeekState });

    return (
        <div className="flex bg-gray-50 min-h-screen">
            <Head title="Menu Admin" />
            <Sidebar />

            <main className={`flex-1 p-8 ${showCreate ? 'blur-sm pointer-events-none select-none' : ''}`}>
                <AdminHeader />


                <section className="grid grid-cols-4 gap-4 mb-6">
                    <StatsCard title="Productos en Stock:" value={totalProductsState} alignCenter />
                    <StatsCard title="Pedidos Hoy:" value={incomingStats.ordersToday ?? 0} subtitle="Nuevos pedidos" />
                    <StatsCard title="Ingreso Mensual:" value={incomingStats.monthlyIncome ?? '$0.00'} subtitle="Ventas este mes" />
                    <StatsCard title="Ingresos Semanales:" value={incomingStats.weeklyIncome ?? '$0.00'} subtitle="Ventas esta semana" />
                </section>

                <section>
                    <RecentOrdersTable orders={orders} onNewProduct={() => setShowCreate(true)} showNewButton={false} />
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
