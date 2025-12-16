import React, { useState } from 'react';
import Sidebar from '@/Components_Admin/Sidebar';
import AdminHeader from '@/Components_Admin/AdminHeader';
import StatsCard from '@/Components_Admin/StatsCard';
import RecentOrdersTable, { Order } from '@/Components_Admin/RecentOrdersTable';
import { Head, usePage } from '@inertiajs/react';
import { X, Package, MapPin, Phone, User, Calendar } from 'lucide-react';

interface PaginatedOrders {
    data: any[];
    links: any[];
    current_page: number;
    last_page: number;
}

interface OrdersAdminProps {
    auth: any;
    stats: {
        stock: number;
        ordersToday: number;
        monthlyIncome: string;
        newClients: number;
    };
    filters: {
        status?: string;
        date?: string;
        total?: string;
    };
    orders: PaginatedOrders;
}

export default function Orders_Admin({ auth, stats, orders }: OrdersAdminProps) {
    // Map backend data to Table Order interface
    const mappedOrders: Order[] = orders.data.map((o: any) => ({
        id: o.display_id,
        // Keep raw ID for logic if needed, but table uses 'id' for display mostly. 
        // We pass the full object to onView, so we can access valid data there.
        client: o.client,
        product: o.product,
        date: o.date,
        total: o.total,
        status: o.status, // Ensure case matches what Table expects or Table handles it
        // Attach full details for modal
        ...o 
    }));

    const [selectedOrder, setSelectedOrder] = useState<any>(null);

    return (
        <div className="flex bg-gray-50 min-h-screen">
            <Head title="Administración de Pedidos" />
            <Sidebar />

            <main className="flex-1 p-8">
                <AdminHeader title="Pedidos" />

                <section className="grid grid-cols-4 gap-4 mb-6">
                    <StatsCard title="Productos en Stock" value={stats.stock} subtitle="Total inventario" />
                    <StatsCard title="Pedidos Hoy" value={stats.ordersToday} subtitle="Nuevos pedidos" />
                    <StatsCard title="Ingreso Mensual" value={stats.monthlyIncome} subtitle="Ventas este mes" />
                    <StatsCard title="Clientes Nuevos" value={stats.newClients} subtitle="Registrados este mes" />
                </section>

                <section>
                    <RecentOrdersTable 
                        orders={mappedOrders} 
                        isOrderPage={true} 
                        onView={(order) => setSelectedOrder(order)}
                    />
                </section>

                {/* Pagination Controls could go here accessing orders.links */}
            </main>

            {/* Order Details Modal */}
            {selectedOrder && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl animate-in fade-in zoom-in duration-200">
                        <div className="flex items-center justify-between p-6 border-b border-gray-100 sticky top-0 bg-white z-10">
                            <div>
                                <h2 className="text-xl font-bold text-gray-800">Detalles del Pedido</h2>
                                <p className="text-sm text-gray-500">{selectedOrder.id} • {selectedOrder.date}</p>
                            </div>
                            <button 
                                onClick={() => setSelectedOrder(null)}
                                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                            >
                                <X className="w-5 h-5 text-gray-500" />
                            </button>
                        </div>

                        <div className="p-6 space-y-6">
                            {/* Status Badge */}
                            <div className="flex justify-between items-center bg-gray-50 p-4 rounded-xl">
                                <span className="text-gray-600 font-medium">Estado del pedido</span>
                                <span className={`px-4 py-1.5 rounded-full text-sm font-bold tracking-wide uppercase ${
                                    selectedOrder.status === 'pagado' ? 'bg-green-100 text-green-700' :
                                    selectedOrder.status === 'pendiente' ? 'bg-yellow-100 text-yellow-700' :
                                    selectedOrder.status === 'cancelado' ? 'bg-red-100 text-red-700' :
                                    'bg-gray-100 text-gray-700'
                                }`}>
                                    {selectedOrder.status}
                                </span>
                            </div>

                            {/* Products */}
                            <div>
                                <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                                    <Package className="w-4 h-4" /> Productos
                                </h3>
                                <div className="border rounded-xl divide-y overflow-hidden">
                                    {selectedOrder.details?.map((item: any, idx: number) => (
                                        <div key={idx} className="p-4 hover:bg-gray-50 transition-colors flex justify-between items-center">
                                            <div>
                                                <p className="font-medium text-gray-800">{item.producto}</p>
                                                <p className="text-sm text-gray-500">Cantidad: {item.cantidad} x ${Number(item.precio).toLocaleString()}</p>
                                            </div>
                                            <span className="font-bold text-gray-900">${Number(item.total).toLocaleString()}</span>
                                        </div>
                                    ))}
                                    <div className="p-4 bg-gray-50 flex justify-between items-center font-bold text-lg">
                                        <span>Total</span>
                                        <span>{selectedOrder.total}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Customer Info */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                                        <User className="w-4 h-4" /> Cliente
                                    </h3>
                                    <div className="bg-gray-50 p-4 rounded-xl space-y-2 text-sm">
                                        <p className="font-medium text-gray-900">{selectedOrder.client}</p>
                                        <p className="text-gray-600">{selectedOrder.shipping_address?.telefono_contacto}</p>
                                    </div>
                                </div>
                                <div>
                                    <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                                        <MapPin className="w-4 h-4" /> Dirección de Envío
                                    </h3>
                                    <div className="bg-gray-50 p-4 rounded-xl space-y-1 text-sm text-gray-600">
                                        {selectedOrder.shipping_address ? (
                                            <>
                                                <p>{selectedOrder.shipping_address.calle} {selectedOrder.shipping_address.numero_interior}</p>
                                                <p>{selectedOrder.shipping_address.colonia}</p>
                                                <p>{selectedOrder.shipping_address.municipio}, {selectedOrder.shipping_address.estado}</p>
                                                <p>CP: {selectedOrder.shipping_address.codigo_postal}</p>
                                                {selectedOrder.shipping_address.referencias && (
                                                    <p className="italic mt-2">"{selectedOrder.shipping_address.referencias}"</p>
                                                )}
                                            </>
                                        ) : (
                                            <p className="italic text-gray-400">Sin dirección registrada</p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Actions Footer */}
                        <div className="p-6 border-t border-gray-100 bg-gray-50 rounded-b-2xl flex justify-end gap-3">
                            <button 
                                onClick={() => setSelectedOrder(null)}
                                className="px-4 py-2 text-gray-600 font-medium hover:bg-gray-200 rounded-lg transition-colors"
                            >
                                Cerrar
                            </button>
                            {/* Example Action Buttons */}
                            <button className="px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors shadow-sm">
                                Descargar PDF
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}