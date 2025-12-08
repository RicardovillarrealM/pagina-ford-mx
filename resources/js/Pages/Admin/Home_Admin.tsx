import React, { useState, useEffect } from 'react';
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
            const t = setTimeout(() => setToastMessage(null), 4000);
            return () => clearTimeout(t);
        }
    }, [toastMessage]);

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

    return (
        <div className="flex bg-gray-50 min-h-screen">
            <Sidebar />

            <main className={`flex-1 p-8 ${showCreate ? 'blur-sm pointer-events-none select-none' : ''}`}>
                <AdminHeader />

                <section className="grid grid-cols-4 gap-4 mb-6">
                    <StatsCard title="Productos en Stock" value={1247} subtitle="+12 esta semana" />
                    <StatsCard title="Pedidos Hoy" value={24} subtitle="+3 vs ayer" />
                    <StatsCard title="Ingreso Mensual" value="$42,580" subtitle="+8% vs mes anterior" />
                    <StatsCard title="Clientes Nuevos" value={48} subtitle="+15% este mes" />
                </section>

                <section>
                    <RecentOrdersTable orders={orders}onNewProduct={() => setShowCreate(true)} /> 
                </section>
            </main>
            {showCreate && (
                <ProductCreateModal
                    categories={categories}
                    onClose={() => setShowCreate(false)}
                    onCreated={(name) => setToastMessage(`Producto "${name}" creado correctamente`)}
                />
            )}
            {toastMessage && (
                <div className="fixed bottom-4 right-4 z-50 bg-green-600 text-white px-4 py-3 rounded shadow-lg">
                    {toastMessage}
                </div>
            )}
        </div>
    );
}
