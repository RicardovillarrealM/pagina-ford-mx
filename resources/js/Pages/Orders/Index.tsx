import React, { useState } from 'react';
import BaseLayout from '@/Layouts/BaseLayout';
import { Head, Link } from '@inertiajs/react';
import { Package } from 'lucide-react';

interface Order {
    pedido_id: number;
    total: string;
    estado: 'pendiente' | 'pagado' | 'procesando' | 'en_camino' | 'entregado' | 'cancelado';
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

    type FilterType = 'todos' | 'pendiente' | 'pagado' | 'procesando' | 'en_camino' | 'entregado' | 'cancelado';
    const [filterStatus, setFilterStatus] = useState<FilterType>('todos');

    const getOrdersByFilter = (status: FilterType) => {
        if (status === 'todos') return orders;
        return orders.filter(o => o.estado === status);
    };

    const currentOrders = getOrdersByFilter(filterStatus);

    return (
        <BaseLayout>
            <Head title="Mis Compras" />

            <div className="min-h-screen bg-gray-50 py-8 text-gray-900">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
                        <h1 className="text-3xl font-bold">Mis Compras</h1>

                        <div className="flex items-center gap-2">
                            <label htmlFor="order-filter" className="font-medium text-gray-700">Filtrar por:</label>
                            <select
                                id="order-filter"
                                value={filterStatus}
                                onChange={(e) => setFilterStatus(e.target.value as FilterType)}
                                className="border-gray-300 focus:border-[#DF0A22] focus:ring-[#DF0A22] rounded-md shadow-sm text-sm"
                            >
                                <option value="todos">Todos los pedidos</option>
                                <option value="pendiente">Pendientes</option>
                                <option value="pagado">Activos (Pagados)</option>
                                <option value="procesando">Procesando</option>
                                <option value="en_camino">En Camino</option>
                                <option value="entregado">Entregados</option>
                                <option value="cancelado">Cancelados</option>
                            </select>
                        </div>
                    </div>

                    {/* Removed Tabs Section */}

                    <div className="space-y-4">
                        {currentOrders.length > 0 ? (
                            currentOrders.map(order => (
                                <div key={order.pedido_id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col md:flex-row justify-between items-center gap-4">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-4 mb-2">
                                            <span className="font-bold text-lg">Pedido #{order.pedido_id}</span>
                                            <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${order.estado === 'pendiente' ? 'bg-yellow-100 text-yellow-800' :
                                                order.estado === 'pagado' ? 'bg-blue-100 text-blue-800' :
                                                    order.estado === 'procesando' ? 'bg-indigo-100 text-indigo-800' :
                                                        order.estado === 'en_camino' ? 'bg-purple-100 text-purple-800' :
                                                            order.estado === 'entregado' ? 'bg-green-100 text-green-800' :
                                                                order.estado === 'cancelado' ? 'bg-red-100 text-red-800' :
                                                                    'bg-gray-100 text-gray-800'
                                                }`}>
                                                {/* Display Label Override */}
                                                {order.estado === 'pagado' ? 'ACTIVO' :
                                                    order.estado === 'en_camino' ? 'EN CAMINO' :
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
                                        <span className="font-bold text-xl text-[#DF0A22]">${Number(order.total).toLocaleString('es-MX', { minimumFractionDigits: 2 })}</span>
                                        <Link
                                            href={route('orders.show', order.pedido_id)}
                                            className="px-6 py-2 bg-[#DF0A22] text-white rounded-lg font-bold hover:bg-[#C0091D] transition-colors text-sm"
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
                                <p className="text-gray-400 mt-2">
                                    {filterStatus === 'todos'
                                        ? 'Tus compras aparecerán aquí.'
                                        : `Tus compras ${filterStatus.replace('_', ' ')} aparecerán aquí.`}
                                </p>
                                {(filterStatus === 'pendiente' || filterStatus === 'todos') && (
                                    <Link href="/categoria/todos" className="mt-6 inline-block text-[#DF0A22] font-bold hover:underline">Ir a comprar</Link>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </BaseLayout>
    );
}
