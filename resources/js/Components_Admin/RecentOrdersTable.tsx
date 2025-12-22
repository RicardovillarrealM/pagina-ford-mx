import React from 'react';
import { Trash2, Edit, Truck, Eye, XCircle, RotateCcw } from 'lucide-react';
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
    deleted_at?: string;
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
    const currentFilters = (props.filters as { status?: string, date?: string }) || {};

    const ordersToShow = isOrderPage ? orders : orders.slice(0, 5);

    const handleView = (order: Order) => {
        if (onView) onView(order);
    };

    const handleRestore = (id: string) => {
        Swal.fire({
            title: '¿Restaurar Pedido?',
            text: "El pedido volverá a la lista activa.",
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#10b981',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'Sí, restaurar'
        }).then((result) => {
            if (result.isConfirmed) {
                router.post(route('admin.orders.restore', id), {}, {
                    preserveScroll: true,
                    onSuccess: () => Swal.fire('Restaurado', 'El pedido ha sido restaurado.', 'success')
                });
            }
        });
    };

    const handleReactivate = (id: string) => {
        Swal.fire({
            title: '¿Reactivar Pedido?',
            text: "El pedido volverá al estado 'pendiente'.",
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#10b981',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'Sí, reactivar'
        }).then((result) => {
            if (result.isConfirmed) {
                router.put(route('admin.orders.update', id), {
                    estado: 'pendiente'
                }, {
                    preserveScroll: true,
                    onSuccess: () => Swal.fire('Reactivado', 'El pedido está pendiente nuevamente.', 'success')
                });
            }
        });
    };

    const handleDelete = (order: Order) => {
        if (order.status === 'cancelado') {
            // Second click: Soft Delete
            Swal.fire({
                title: '¿Mover a Papelera?',
                text: "El pedido se moverá a la sección de eliminados.",
                icon: 'warning',
                showCancelButton: true,
                confirmButtonColor: '#d33',
                cancelButtonColor: '#3085d6',
                confirmButtonText: 'Sí, mover a papelera',
                cancelButtonText: 'Cancelar'
            }).then((result) => {
                if (result.isConfirmed) {
                    router.delete(route('admin.orders.destroy', order.id), {
                        preserveScroll: true,
                        onSuccess: () => Swal.fire('Eliminado', 'El pedido se movió a la papelera.', 'success')
                    });
                }
            });
        } else {
            // First click: Cancel
            Swal.fire({
                title: '¿Cancelar Pedido?',
                text: "El pedido cambiará a estado 'Cancelado'.",
                icon: 'warning',
                showCancelButton: true,
                confirmButtonColor: '#f97316',
                cancelButtonColor: '#3085d6',
                confirmButtonText: 'Sí, cancelar pedido',
                cancelButtonText: 'No, mantener'
            }).then((result) => {
                if (result.isConfirmed) {
                    router.put(route('admin.orders.update', order.id), {
                        estado: 'cancelado'
                    }, {
                        preserveScroll: true,
                        onSuccess: () => Swal.fire('Cancelado', 'El pedido ha sido cancelado.', 'success')
                    });
                }
            });
        }
    };

    // Manejar el cambio en los filtros y recargar la página con Inertia
    const handleFilterChange = (key: 'status' | 'date' | 'sort', value: string) => {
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
                <h2 className="text-lg font-semibold">
                    {isOrderPage ? 'Historial de Pedidos' : 'Pedidos Recientes'}
                </h2>

                <div className="flex items-center gap-3">
                    {!isOrderPage ? (
                        <a href={route('admin.orders.index')} className="bg-indigo-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors">
                            Todos los pedidos
                        </a>
                    ) : (
                        <>
                            {isShippingView ? (
                                <select
                                    onChange={(e) => handleFilterChange('sort', e.target.value)}
                                    // @ts-ignore
                                    value={currentFilters.sort || 'newest'}
                                    className="border border-blue-200 rounded-lg p-2 text-sm text-blue-800 font-medium focus:ring-blue-500 focus:border-blue-500 bg-blue-50"
                                >
                                    <option value="oldest">Prioridad Alta (Antiguos)</option>
                                    <option value="newest">Más Recientes</option>
                                </select>
                            ) : (
                                <select
                                    onChange={(e) => handleFilterChange('status', e.target.value)}
                                    value={currentFilters.status || ''}
                                    className="border border-gray-300 rounded-lg p-2 text-sm text-gray-700"
                                >
                                    <option value="">Todos los Estados</option>
                                    <option value="pagado">Pagado</option>
                                    <option value="pendiente">Pendiente</option>
                                    <option value="cancelado">Cancelado</option>
                                    <option value="eliminado">Eliminados</option>
                                </select>
                            )}
                        </>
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
                            {isOrderPage && (
                                <th className={`px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider w-[10%] ${isShippingView ? 'text-center' : 'text-left'}`}>Acciones</th>
                            )}
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {ordersToShow.length === 0 ? (
                            <tr>
                                <td colSpan={7} className="px-6 py-4 text-center text-sm text-gray-500">No hay pedidos recientes.</td>
                            </tr>
                        ) : (
                            ordersToShow.map((order) => {
                                const isDeleted = !!order.deleted_at;
                                return (
                                    <tr key={order.id} className={`${isDeleted ? 'bg-red-50 opacity-75' : 'hover:bg-gray-50'} transition-colors`}>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{order.id}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{order.client}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{order.product}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 text-center">{order.date}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-bold text-center">{order.total}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-center">
                                            {isDeleted ? (
                                                <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-800 text-white">
                                                    Eliminado
                                                </span>
                                            ) : (
                                                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusClasses(order.status)}`}>
                                                    {order.status === 'en_camino' ? 'En Camino' : order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                                                </span>
                                            )}
                                        </td>
                                        {isOrderPage && (
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                                <div className={`flex gap-2 ${isShippingView ? 'justify-center' : ''}`}>
                                                    {isDeleted ? (
                                                        <button onClick={() => handleRestore(order.id)} className="text-green-600 hover:text-green-900" title="Restaurar">
                                                            <RotateCcw className="w-4 h-4" />
                                                        </button>
                                                    ) : (
                                                        <>
                                                            {!isShippingView && (
                                                                <>
                                                                    <button onClick={() => handleView(order)} className="text-indigo-600 hover:text-indigo-900" title="Ver Detalles"><Edit className="w-4 h-4" /></button>

                                                                    {order.status === 'cancelado' && (
                                                                        <button onClick={() => handleReactivate(order.id)} className="text-green-600 hover:text-green-900" title="Reactivar / Rehacer">
                                                                            <RotateCcw className="w-4 h-4" />
                                                                        </button>
                                                                    )}

                                                                    <button onClick={() => handleDelete(order)} className="text-red-600 hover:text-red-900" title={order.status === 'cancelado' ? "Mover a Papelera" : "Cancelar Pedido"}>
                                                                        <Trash2 className="w-4 h-4" />
                                                                    </button>
                                                                </>
                                                            )}
                                                            {isShippingView && (
                                                                <button onClick={() => handleView(order)} className="text-indigo-600 hover:text-indigo-800 p-1 hover:bg-indigo-50 rounded-full transition-colors" title="Ver Detalles">
                                                                    <Truck className="w-6 h-6" />
                                                                </button>
                                                            )}
                                                        </>
                                                    )}
                                                </div>
                                            </td>
                                        )}
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
