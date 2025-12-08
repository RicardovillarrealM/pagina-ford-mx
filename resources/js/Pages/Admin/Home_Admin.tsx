import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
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
}

export default function Home_Admin({ auth, categories }: HomeAdminProps) {
    const orders: Order[] = [
        { id: '#ORD-7842', client: 'Juan Pérez', product: 'Filtro de Aceite', date: '15 Nov 2023', total: '$599', status: 'Completado' },
        { id: '#ORD-7841', client: 'María García', product: 'Pastillas de Freno', date: '14 Nov 2023', total: '$1,299', status: 'Pendiente' },
        { id: '#ORD-7840', client: 'Carlos López', product: 'Batería', date: '14 Nov 2023', total: '$2,499', status: 'Completado' },
        { id: '#ORD-7839', client: 'Carlos López', product: 'Batería', date: '14 Nov 2023', total: '$2,499', status: 'Completado' },
    ];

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
            if (typeof detail.productsInStock === 'number') {
                setProductsInStockState(detail.productsInStock);
            }
            if (typeof detail.productsWithStockCount === 'number') {
                // si productsInStock es 0, fallback a productsWithStockCount
                if (!detail.productsInStock || detail.productsInStock === 0) {
                    setProductsInStockState(detail.productsWithStockCount);
                }
            }
            if (typeof detail.productsAddedThisWeek === 'number') {
                setProductsAddedThisWeekState(detail.productsAddedThisWeek);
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

    // Valores que pueden venir desde el servidor (Inertia props)
    const server = (window as any).page?.props ?? {};
    const initialProductsInStock = server.productsInStock ?? 0;
    const initialProductsWithStockCount = server.productsWithStockCount ?? 0;
    const initialProductsAddedThisWeek = server.productsAddedThisWeek ?? 0;

    // State local que podemos actualizar dinámicamente cuando el frontend
    // reciba nuevos datos (p.ej. tras crear un producto y consultar /admin/stats)
    const [productsInStockState, setProductsInStockState] = React.useState<number>(() => {
        return initialProductsInStock > 0 ? initialProductsInStock : initialProductsWithStockCount;
    });
    const [productsAddedThisWeekState, setProductsAddedThisWeekState] = React.useState<number>(initialProductsAddedThisWeek);

    return (
        <div className="flex bg-gray-50 min-h-screen">
            <Sidebar />

            <main className={`flex-1 p-8 ${showCreate ? 'blur-sm pointer-events-none select-none' : ''}`}>
                <AdminHeader />


                <section className="grid grid-cols-4 gap-4 mb-6">
                    <StatsCard title="Productos en Stock" value={productsInStockState} subtitle={`+${productsAddedThisWeekState} esta semana`} />
                    <StatsCard title="Pedidos Hoy" value={24} subtitle="+3 vs ayer" />
                    <StatsCard title="Ingreso Mensual" value="$42,580" subtitle="+8% vs mes anterior" />
                    <StatsCard title="Clientes Nuevos" value={48} subtitle="+15% este mes" />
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
