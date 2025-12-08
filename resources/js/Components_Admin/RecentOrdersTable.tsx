import React from 'react';
import { ChevronDown, ListFilter, Trash2, Edit } from 'lucide-react';
import { router, usePage } from '@inertiajs/react';

// Define la estructura de un Pedido (Order)
export interface Order {
    id: string;
    client: string;
    product: string;
    date: string;
    total: string;
    status: 'Completado' | 'Pendiente' | 'Cancelado';
}

interface RecentOrdersTableProps {
    orders: Order[];
    // Esta prop es opcional y se puede usar para determinar si mostrar un botón de "Nuevo Producto"
    onNewProduct?: () => void;
    // Nueva prop para saber si estamos en la página principal de Pedidos (Orders_Admin)
    isOrderPage?: boolean;
}

// Función auxiliar para obtener el estilo del estado
const getStatusClasses = (status: Order['status']) => {
    switch (status) {
        case 'Completado':
            return 'bg-green-100 text-green-800';
        case 'Pendiente':
            return 'bg-yellow-100 text-yellow-800';
        case 'Cancelado':
            return 'bg-red-100 text-red-800';
        default:
            return 'bg-gray-100 text-gray-800';
    }
};

export default function RecentOrdersTable({ orders, onNewProduct, isOrderPage = false }: RecentOrdersTableProps) {
    
    // Obtener los filtros actuales de la URL inyectados por el controlador
    const { filters } = usePage().props;
    // Debemos tipar la prop 'filters' que Inertia nos inyecta
    const currentFilters = (filters as { status?: string, date?: string }) || {};

    // Filtramos la lista de pedidos si no estamos en la página de pedidos completa
    // Por ejemplo, solo mostrar los 5 más recientes en la Home.
    const ordersToShow = isOrderPage ? orders : orders.slice(0, 5); 

    const handleAction = (orderId: string, action: string) => {
        alert(`Acción '${action}' en el pedido ${orderId} (Pendiente de implementación)`);
    };

    // FUNCIÓN CLAVE: Manejar el cambio en los filtros y recargar la página
    const handleFilterChange = (key: 'status' | 'date', value: string) => {
        // Usa Inertia.get para recargar la página con los nuevos parámetros de consulta
        router.get(
            route('admin.orders.index'), // URL de la página de pedidos
            { // Nuevos parámetros de consulta
                ...currentFilters, // Mantener los filtros existentes
                [key]: value === '' ? undefined : value, // Establecer el nuevo filtro (eliminar si está vacío)
            },
            {
                // Configuración opcional: preserveScroll mantiene la posición de desplazamiento
                preserveState: true,
                preserveScroll: true,
            }
        );
    };

    return (
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold text-gray-800">{isOrderPage ? 'Historial de Pedidos' : 'Pedidos Recientes'}</h2>
                {/* 🚨 Zona de Filtros 🚨 */}
                <div className="flex items-center gap-3">
                    
                    {/* Botón "Todos" en la Home, o un botón/select de filtro en la página principal */}
                    {!isOrderPage ? (
                         <a href={route('admin.orders.index')} className="bg-indigo-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors">
                            Todos los pedidos
                        </a>
                    ) : (
                         <>
                            {/* Select de Estado */}
                            <select 
                                onChange={(e) => handleFilterChange('status', e.target.value)}
                                value={currentFilters.status || ''}
                                className="border border-gray-300 rounded-lg p- text-sm text-gray-700"
                            >
                                <option value="">Todos los Estados</option>
                                <option value="completado">Completado</option>
                                <option value="pendiente">Pendiente</option>
                                <option value="cancelado">Cancelado</option>
                            </select>

                            {/* Select de Fecha */}
                            {/* <select 
                                onChange={(e) => handleFilterChange('date', e.target.value)}
                                value={currentFilters.date || ''}
                                className="border border-gray-300 rounded-lg p-2 text-sm text-gray-700"
                            >
                                <option value="">Todas las Fechas</option>
                                <option value="hoy">Hoy</option>
                                <option value="semana">Últimos 7 días</option>
                                <option value="mes">Últimos 30 días</option>
                            </select> */}
                        </>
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
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {ordersToShow.length === 0 ? (
                            <tr>
                                <td colSpan={7} className="px-6 py-4 text-center text-sm text-gray-500">
                                    No hay pedidos recientes.
                                </td>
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
                                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusClasses(order.status)}`}>
                                            {order.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                        {/* Botones de acción */}
                                        <div className="flex gap-2">
                                            <button 
                                                onClick={() => handleAction(order.id, 'Ver')}
                                                className="text-indigo-600 hover:text-indigo-900"
                                                title="Ver Detalles"
                                            >
                                                <Edit className="w-4 h-4" />
                                            </button>
                                            <button 
                                                onClick={() => handleAction(order.id, 'Cancelar')}
                                                className="text-red-600 hover:text-red-900"
                                                title="Cancelar Pedido"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Opcional: Paginación si estamos en la página de pedidos completa */}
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