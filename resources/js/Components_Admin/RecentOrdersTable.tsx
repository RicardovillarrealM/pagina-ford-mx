import React from 'react';
import { Edit, XCircle } from 'lucide-react';
import { router, usePage } from '@inertiajs/react';
import Swal from 'sweetalert2';

// Define la estructura de un Pedido (Order)
export interface Order {
    id: string;
    client: string;
    product: string;
    date: string;
    total: string;
    status: 'pagado' | 'pendiente' | 'cancelado' | 'enviado' | 'entregado' | string;
}

interface RecentOrdersTableProps {
    orders: Order[];
    onNewProduct?: () => void;  
    // Si la tabla se usa en la página completa de pedidos, habilita filtros y paginado
    isOrderPage?: boolean;
    showNewButton?: boolean;
    onView?: (order: Order) => void;
    onStatusChange?: (id: string, newStatus: string) => void;
}

// Función auxiliar para obtener el estilo del estado
const getStatusClasses = (status: Order['status'] | string) => {
    switch (status?.toLowerCase()) {
        case 'pagado':
        case 'entregado':
            return 'bg-green-100 text-green-800';
        case 'pendiente':
            return 'bg-yellow-100 text-yellow-800';
        case 'cancelado':
            return 'bg-red-100 text-red-800';
        case 'enviado':
        case 'en camino':
            return 'bg-purple-100 text-purple-800';
        default:
            return 'bg-gray-100 text-gray-800';
    }
};

export default function RecentOrdersTable({ orders, onNewProduct, isOrderPage = false, showNewButton, onView, onStatusChange }: RecentOrdersTableProps) {
    // Obtener los filtros actuales de la URL inyectados por el controlador
    const { filters } = usePage().props || {};
    const currentFilters = (filters as { status?: string, date?: string }) || {};

    const ordersToShow = isOrderPage ? orders : orders.slice(0, 5);

    const handleView = (order: Order) => {
        if (onView) onView(order);
    };

    const handleCancel = (id: string) => {
        Swal.fire({
            title: '¿Estás seguro?',
            text: "¿Deseas cancelar este pedido?",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Sí, cancelar',
            cancelButtonText: 'Cancelar'
        }).then((result) => {
            if (result.isConfirmed) {
                router.put(route('admin.orders.update', id), { // La ruta es correcta
                    estado: 'cancelado' // FIX: La clave debe ser 'estado' y el valor en minúsculas para coincidir con el backend
                }, {
                    preserveScroll: true,
                    onSuccess: () => {
                        Swal.fire(
                            '¡Cancelado!',
                            'El pedido ha sido cancelado.',
                            'success'
                        );
                    },
                    onError: (errors) => {
                        console.error('Error al cancelar el pedido:', errors);
                        const errorMessage = Object.values(errors)[0] || 'Por favor, inténtalo de nuevo.';
                        Swal.fire('Error', `No se pudo cancelar el pedido. ${errorMessage}`, 'error');
                    }
                });
            }
        });
    };

    // Manejar el cambio en los filtros y recargar la página con Inertia
    const handleFilterChange = (key: 'status' | 'date', value: string) => {
        router.get(
            route('admin.orders.index'),
            {
                ...currentFilters,
                [key]: value === '' ? undefined : value,
            },
            { preserveState: true, preserveScroll: true }
        );
    };

    return (
        <div className="bg-white rounded-lg shadow-sm p-4">
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold">{isOrderPage ? 'Historial de Pedidos' : 'Pedidos Recientes'}</h2>

                <div className="flex items-center gap-3">
                    {!isOrderPage ? (
                        <a href={route('admin.orders.index')} className="bg-indigo-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors">
                            Todos los pedidos
                        </a>
                    ) : (
                        <>
                            <select
                                onChange={(e) => handleFilterChange('status', e.target.value)}
                                value={currentFilters.status || ''}
                                className="border border-gray-300 rounded-lg p-200 text-sm text-gray-700"
                            >
                                <option value="">Todos los Estados</option>
                                <option value="pagado">Pagado</option>
                                <option value="pendiente">Pendiente</option>
                                <option value="cancelado">Cancelado</option>
                            </select>
                        </>
                    )}

                    {(!isOrderPage && (typeof showNewButton === 'undefined' || showNewButton) && onNewProduct) && (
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
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID Pedido</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Cliente</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Producto</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fecha</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estado</th>
                            {isOrderPage && (
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
                            )}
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
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{order.date}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-bold">{order.total}</td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusClasses(order.status)}`}>{order.status}</span>
                                    </td>
                                    {isOrderPage && (
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                            <div className="flex gap-2">
                                                <button onClick={() => handleView(order)} className="text-indigo-600 hover:text-indigo-900" title="Ver Detalles"><Edit className="w-4 h-4" /></button>
                                                <button onClick={() => handleCancel(order.id)} className="text-red-600 hover:text-red-900" title="Cancelar"><XCircle className="w-4 h-4" /></button>
                                            </div>
                                        </td>
                                    )}
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Paginación opcional cuando estamos en la página completa de pedidos */}
            {isOrderPage && orders.length > 5 && (
                <div className="mt-4 flex justify-between items-center text-sm text-gray-600 border-t pt-4">
                    <span>Mostrando 1 a 10 de {orders.length} pedidos</span>
                    <div>
                        <button className="px-3 py-1 border rounded-l-md hover:bg-gray-100 disabled:opacity-50" disabled>Anterior</button>
                        <button className="px-3 py-1 border rounded-r-md hover:bg-gray-100 ml-[-1px]">Siguiente</button>
                    </div>
                </div>
            )}
        </div>
    );
}
