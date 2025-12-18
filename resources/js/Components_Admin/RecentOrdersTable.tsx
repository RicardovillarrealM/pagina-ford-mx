import React from 'react';
import { Trash2, Edit, Car, Eye } from 'lucide-react';
import { router, usePage } from '@inertiajs/react';

// Define la estructura de un Pedido (Order)
export interface Order {
    id: string;
    client: string;
    product: string;
    date: string;
    total: string;
    status: 'pendiente' | 'pagado' | 'procesando' | 'en_camino' | 'entregado' | 'cancelado' | string;
}

interface RecentOrdersTableProps {
    orders: Order[];
    onNewProduct?: () => void;
    isOrderPage?: boolean;
    showNewButton?: boolean;
    onView?: (order: Order) => void;
    onStatusChange?: (id: string, newStatus: string) => void;
    isShippingView?: boolean;
}

const getStatusClasses = (status: Order['status'] | string) => {
    switch (status?.toLowerCase()) {
        case 'completado':
        case 'pagado':
            return 'bg-emerald-100 text-emerald-800';
        case 'entregado':
            return 'bg-green-100 text-green-800';
        case 'en_camino':
        case 'en camino':
            return 'bg-purple-100 text-purple-800';
        case 'procesando':
            return 'bg-blue-100 text-blue-800';
        case 'pendiente':
            return 'bg-yellow-100 text-yellow-800';
        case 'cancelado':
            return 'bg-red-100 text-red-800';
        default:
            return 'bg-gray-100 text-gray-800';
    }
};

export default function RecentOrdersTable({ 
    orders, 
    onNewProduct, 
    isOrderPage = false, 
    showNewButton, 
    onView, 
    isShippingView = false 
}: RecentOrdersTableProps) {
    
    const { props } = usePage();
    const filters = (props.filters as { status?: string, date?: string }) || {};

    const ordersToShow = isOrderPage ? orders : orders.slice(0, 5);

    const handleView = (order: Order) => {
        if (onView) onView(order);
    };

    return (
        <div className="bg-white rounded-lg shadow-sm p-4">
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold">
                    {isOrderPage ? 'Historial de Pedidos' : 'Pedidos Recientes'}
                </h2>

                <div className="flex items-center gap-3">
                    {!isOrderPage && (
                        <a href={route('admin.orders.index')} className="bg-indigo-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors">
                            Todos los pedidos
                        </a>
                    )}

                    {(!isOrderPage && (showNewButton !== false) && onNewProduct) && (
                        <button
                            type="button"
                            onClick={onNewProduct}
                            className="bg-blue-700 text-white px-4 py-2 rounded hover:bg-blue-800 transition-colors"
                        >
                            + Nuevo Producto
                        </button>
                    )}
                </div>
            </div>

            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-[10%]">ID Pedido</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-[25%]">Cliente</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-[20%]">Producto</th>
                            <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider w-[15%]">Fecha</th>
                            <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider w-[10%]">Total</th>
                            <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider w-[10%]">Estado</th>
                            <th className={`px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider w-[10%] ${isShippingView ? 'text-center' : 'text-left'}`}>Acciones</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {ordersToShow.length === 0 ? (
                            <tr>
                                <td colSpan={7} className="px-6 py-4 text-center text-sm text-gray-500">No hay pedidos recientes.</td>
                            </tr>
                        ) : (
                            ordersToShow.map((order) => (
                                <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{order.id}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{order.client}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{order.product}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 text-center">{order.date}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-bold text-center">{order.total}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-center">
                                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusClasses(order.status)}`}>
                                            {order.status === 'en_camino' ? 'En Camino' : order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                        <div className={`flex gap-2 ${isShippingView ? 'justify-center w-full' : ''}`}>
                                            <button 
                                                onClick={() => handleView(order)} 
                                                className="text-indigo-600 hover:text-indigo-900" 
                                                title={isShippingView ? "Gestionar Envío" : "Ver Detalles"}
                                            >
                                                {isShippingView ? (
                                                    <Car className="w-6 h-6" />
                                                ) : (
                                                    <Eye className="w-5 h-5" />
                                                )}
                                            </button>
                                            
                                            {!isShippingView && (
                                                <>
                                                    <button className="text-blue-600 hover:text-blue-900" title="Editar Pedido">
                                                        <Edit className="w-4 h-4" />
                                                    </button>
                                                    <button className="text-red-600 hover:text-red-900" title="Cancelar Pedido">
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}