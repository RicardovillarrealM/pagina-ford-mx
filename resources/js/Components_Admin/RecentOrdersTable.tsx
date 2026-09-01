import React from 'react';
import { Trash2, Edit, Truck, Eye, XCircle, RotateCcw } from 'lucide-react';
import { router, usePage } from '@inertiajs/react';
import { showAlert, showToast } from '@/Utils/Alert';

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
            return 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-800 dark:text-emerald-300';
        case 'entregado':
            return 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300';
        case 'en_camino':
        case 'en camino':
            return 'bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-300';
        case 'procesando':
            return 'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300';
        case 'pendiente':
            return 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300';
        case 'cancelado':
            return 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300';
        default:
            return 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-300';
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

    const ordersToShow = isOrderPage ? (orders || []) : (orders || []).slice(0, 5);

    const handleView = (order: Order) => {
        if (onView) onView(order);
    };

    const handleRestore = (id: string) => {
        showAlert({
            title: '¿Restaurar Pedido?',
            text: "El pedido volverá a la lista activa.",
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: 'Sí, restaurar'
        }).then((result) => {
            if (result.isConfirmed) {
                router.post(route('admin.orders.restore', id), {}, {
                    preserveScroll: true,
                    onSuccess: () => showToast('Pedido restaurado', 'success')
                });
            }
        });
    };

    const handleReactivate = (id: string) => {
        showAlert({
            title: '¿Reactivar Pedido?',
            text: "El pedido volverá al estado 'pendiente'.",
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: 'Sí, reactivar'
        }).then((result) => {
            if (result.isConfirmed) {
                router.put(route('admin.orders.update', id), {
                    estado: 'pendiente'
                }, {
                    preserveScroll: true,
                    onSuccess: () => showToast('Pedido reactivado', 'success')
                });
            }
        });
    };

    const handleDelete = (order: Order) => {
        if (order.status === 'cancelado') {
            // Second click: Soft Delete
            showAlert({
                title: '¿Mover a Papelera?',
                text: "El pedido se moverá a la sección de eliminados.",
                icon: 'warning',
                showCancelButton: true,
                confirmButtonColor: '#d33',
                confirmButtonText: 'Sí, mover a papelera',
                cancelButtonText: 'Cancelar'
            }).then((result) => {
                if (result.isConfirmed) {
                    router.delete(route('admin.orders.destroy', order.id), {
                        preserveScroll: true,
                        onSuccess: () => showToast('Pedido movido a la papelera', 'success')
                    });
                }
            });
        } else {
            // First click: Cancel
            showAlert({
                title: '¿Cancelar Pedido?',
                text: "El pedido cambiará a estado 'Cancelado'.",
                icon: 'warning',
                showCancelButton: true,
                confirmButtonColor: '#f97316',
                confirmButtonText: 'Sí, cancelar pedido',
                cancelButtonText: 'No, mantener'
            }).then((result) => {
                if (result.isConfirmed) {
                    router.put(route('admin.orders.update', order.id), {
                        estado: 'cancelado'
                    }, {
                        preserveScroll: true,
                        onSuccess: () => showToast('Pedido cancelado', 'success')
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
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-4 sm:p-6 transition-colors border border-gray-100 dark:border-gray-700">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                <h2 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white">
                    {isOrderPage ? 'Historial de Pedidos' : 'Pedidos Recientes'}
                </h2>

                <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                    {!isOrderPage ? (
                        <a href={route('admin.orders.index')} className="bg-indigo-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors font-medium">
                            Todos los pedidos
                        </a>
                    ) : (
                        <>
                            {isShippingView ? (
                                <select
                                    onChange={(e) => handleFilterChange('sort', e.target.value)}
                                    // @ts-ignore
                                    value={currentFilters.sort || 'newest'}
                                    className="border border-blue-200 dark:border-blue-800 rounded-lg p-2 text-sm text-blue-800 dark:text-blue-200 font-medium focus:ring-blue-500 focus:border-blue-500 bg-blue-50 dark:bg-blue-900/20"
                                >
                                    <option value="oldest">Prioridad Alta (Antiguos)</option>
                                    <option value="newest">Más Recientes</option>
                                </select>
                            ) : (
                                <select
                                    onChange={(e) => handleFilterChange('status', e.target.value)}
                                    value={currentFilters.status || ''}
                                    className="border border-gray-300 dark:border-gray-600 rounded-lg p-2 text-sm text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700"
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
                            className="bg-blue-700 text-white px-4 py-2 rounded-lg hover:bg-blue-800 transition-colors font-medium text-sm"
                        >
                            + Nuevo Producto
                        </button>
                    )}
                </div>
            </div>

            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                    <thead className="bg-gray-50 dark:bg-gray-700/50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider w-[10%]">ID Pedido</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider w-[25%]">Cliente</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider w-[20%]">Producto</th>
                            <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider w-[15%]">Fecha</th>
                            <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider w-[10%]">Total</th>
                            <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider w-[10%]">Estado</th>
                            {isOrderPage && (
                                <th className={`px-6 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider w-[10%] ${isShippingView ? 'text-center' : 'text-left'}`}>Acciones</th>
                            )}
                        </tr>
                    </thead>
                    <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                        {ordersToShow.length === 0 ? (
                            <tr>
                                <td colSpan={7} className="px-6 py-4 text-center text-sm text-gray-500 dark:text-gray-400">No hay pedidos recientes.</td>
                            </tr>
                        ) : (
                            ordersToShow.map((order) => {
                                const isDeleted = !!order.deleted_at;
                                return (
                                    <tr key={order.id} className={`${isDeleted ? 'bg-red-50 dark:bg-red-900/10 opacity-75' : 'hover:bg-gray-50 dark:hover:bg-gray-700/50'} transition-colors`}>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100">{order.id}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">{order.client}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">{order.product}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300 text-center">{order.date}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white font-bold text-center">{order.total}</td>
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
