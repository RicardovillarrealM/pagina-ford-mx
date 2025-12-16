import React, { useState } from 'react';
import BaseLayout from '@/Layouts/BaseLayout';
import { Head, Link } from '@inertiajs/react';
import { Package, Truck, CheckCircle, Clock } from 'lucide-react';

interface Order {
    pedido_id: number;
    total: string;
    estado: 'pendiente' | 'pagado' | 'enviado' | 'cancelado' | 'entregado';
    created_at: string;
    detalles: Array<{
        producto: {
            nombre: string;
        }
    }>;
}

interface Props {
    orders: Order[];
}

export default function Index({ orders }: Props) {
    // Map DB status to Tabs
    // Pendiente -> Pendiente
    // Pagado -> Activos
    // Enviado -> En Camino
    // Entregado -> Entregados
    
    type TabType = 'pendiente' | 'activo' | 'en_camino' | 'entregado';
    const [activeTab, setActiveTab] = useState<TabType>('pendiente');

    const getOrdersByTab = (tab: TabType) => {
        return orders.filter(o => {
            if (tab === 'pendiente') return o.estado === 'pendiente';
            if (tab === 'activo') return o.estado === 'pagado';
            if (tab === 'en_camino') return o.estado === 'enviado';
            if (tab === 'entregado') return o.estado === 'entregado';
            return false;
        });
    };

    const tabs: {id: TabType, label: string, icon: any}[] = [
        { id: 'pendiente', label: 'Pendientes', icon: Clock },
        { id: 'activo', label: 'Activos', icon: Package },
        { id: 'en_camino', label: 'En Camino', icon: Truck },
        { id: 'entregado', label: 'Entregados', icon: CheckCircle },
    ];

    const currentOrders = getOrdersByTab(activeTab);

    return (
        <BaseLayout>
            <Head title="Mis Compras - Manu Ford" />
            
            <div className="min-h-screen bg-gray-50 py-8 text-[#060357]">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <h1 className="text-3xl font-bold mb-8">Mis Compras</h1>

                    <div className="flex flex-wrap gap-2 mb-8 border-b border-gray-200">
                        {tabs.map((tab) => {
                            const Icon = tab.icon;
                            const isActive = activeTab === tab.id;
                            return (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`flex items-center gap-2 px-6 py-3 font-medium transition-all rounded-t-lg ${
                                        isActive 
                                            ? 'bg-white border-b-2 border-[#060357] text-[#060357]' 
                                            : 'text-gray-500 hover:text-[#060357] hover:bg-gray-100'
                                    }`}
                                >
                                    <Icon className="w-5 h-5" />
                                    <span>{tab.label}</span>
                                </button>
                            );
                        })}
                    </div>

                    <div className="space-y-4">
                        {currentOrders.length > 0 ? (
                            currentOrders.map(order => (
                                <div key={order.pedido_id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col md:flex-row justify-between items-center gap-4">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-4 mb-2">
                                            <span className="font-bold text-lg">Pedido #{order.pedido_id}</span>
                                            <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                                                order.estado === 'pendiente' ? 'bg-yellow-100 text-yellow-800' :
                                                order.estado === 'pagado' ? 'bg-blue-100 text-blue-800' :
                                                order.estado === 'enviado' ? 'bg-purple-100 text-purple-800' :
                                                order.estado === 'entregado' ? 'bg-green-100 text-green-800' :
                                                'bg-gray-100 text-gray-800'
                                            }`}>
                                                {/* Display Label Override */}
                                                {order.estado === 'pagado' ? 'ACTIVO' : 
                                                 order.estado === 'enviado' ? 'EN CAMINO' : 
                                                 order.estado}
                                            </span>
                                        </div>
                                        <div className="text-gray-600 text-sm mb-1">
                                            Fecha: {new Date(order.created_at).toLocaleDateString()}
                                        </div>
                                        <div className="text-gray-600 text-sm">
                                            {order.detalles.length} {order.detalles.length === 1 ? 'producto' : 'productos'}: {order.detalles.map(d => d.producto.nombre).join(', ').slice(0, 50)}{order.detalles.length > 1 ? '...' : ''}
                                        </div>
                                    </div>
                                    
                                    <div className="flex flex-col items-end gap-2">
                                        <span className="font-bold text-xl">${Number(order.total).toLocaleString('es-MX', { minimumFractionDigits: 2 })}</span>
                                        <Link 
                                            href={route('orders.show', order.pedido_id)} 
                                            className="px-6 py-2 bg-[#060357] text-white rounded-lg font-bold hover:bg-[#0a0449] transition-colors text-sm"
                                        >
                                            Ver Detalles
                                        </Link>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="text-center py-12 bg-white rounded-xl shadow-sm">
                                <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                                <h3 className="text-xl font-bold text-gray-400">No hay pedidos en esta sección</h3>
                                <p className="text-gray-400 mt-2">Tus compras {activeTab.replace('_', ' ')} aparecerán aquí.</p>
                                {activeTab === 'pendiente' && (
                                     <Link href="/categoria/todos" className="mt-6 inline-block text-[#060357] font-bold hover:underline">Ir a comprar</Link>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </BaseLayout>
    );
}
