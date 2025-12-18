import React, { useState } from 'react';
import Sidebar from '@/Components_Admin/Sidebar';
import AdminHeader from '@/Components_Admin/AdminHeader';
import StatsCard from '@/Components_Admin/StatsCard';
import RecentOrdersTable, { Order } from '@/Components_Admin/RecentOrdersTable';
import { Head, usePage, router } from '@inertiajs/react';
import { X, Package, MapPin, Phone, User, Calendar, Truck } from 'lucide-react';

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
        section?: string;
    };
    orders: PaginatedOrders;
    isShipping?: boolean;
}

export default function Orders_Admin({ auth, stats, orders, isShipping = false }: OrdersAdminProps) {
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
    const { url, props } = usePage();
    const { errors } = props as any;

    return (
        <div className="flex bg-gray-50 min-h-screen">
            <Head title={isShipping ? "Gestión de Envíos" : "Administración de Pedidos"} />
            <Sidebar />

            <main className="flex-1 p-8">
                <AdminHeader title={isShipping ? "Gestión de Envíos" : "Pedidos"} />

                {isShipping && (
                    <div className="flex space-x-4 mb-6 border-b border-gray-200">
                        <button
                            onClick={() => router.get(route('admin.orders.index', { section: 'shipping', status: 'pagado' }))}
                            className={`pb-2 px-4 font-medium transition-colors border-b-2 ${window.location.search.includes('status=pagado') || !window.location.search.includes('status=')
                                ? 'border-blue-600 text-blue-600'
                                : 'border-transparent text-gray-500 hover:text-gray-700'
                                }`}
                        >
                            Por Enviar
                        </button>
                        <button
                            onClick={() => router.get(route('admin.orders.index', { section: 'shipping', status: 'enviado' }))}
                            className={`pb-2 px-4 font-medium transition-colors border-b-2 ${window.location.search.includes('status=enviado')
                                ? 'border-blue-600 text-blue-600'
                                : 'border-transparent text-gray-500 hover:text-gray-700'
                                }`}
                        >
                            Mensajes Enviados
                        </button>
                    </div>
                )}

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
                        isShippingView={isShipping}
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
                                <span className={`px-4 py-1.5 rounded-full text-sm font-bold tracking-wide uppercase ${selectedOrder.status === 'pagado' ? 'bg-green-100 text-green-700' :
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

                        {/* Actions View (General) or Shipping View */}
                        {isShipping || selectedOrder.status === 'enviado' ? (
                            /* Shipping Form (Only in Shipping View or if already sent) */
                            <div className="bg-blue-50 border border-blue-100 p-6 rounded-xl">
                                <h3 className="font-bold text-blue-900 mb-4 flex items-center gap-2">
                                    <Truck className="w-5 h-5" /> Gestión de Envío
                                </h3>

                                {selectedOrder.status === 'enviado' ? (
                                    <div className="grid grid-cols-2 gap-4">
                                        {selectedOrder.courier && (
                                            <div>
                                                <p className="text-xs font-semibold text-blue-600 uppercase">Paquetería</p>
                                                <p className="text-lg font-bold text-gray-900">{selectedOrder.courier}</p>
                                            </div>
                                        )}
                                        {selectedOrder.tracking_number && (
                                            <div>
                                                <p className="text-xs font-semibold text-blue-600 uppercase">Número de Guía</p>
                                                <p className="text-lg font-bold text-gray-900 font-mono tracking-wider">{selectedOrder.tracking_number}</p>
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    <form
                                        id="shipping-notification-form"
                                        onSubmit={(e) => {
                                            e.preventDefault();
                                            const formData = new FormData(e.target as HTMLFormElement);
                                            formData.append('_method', 'put');
                                            // Fix: Controller requires 'estado'. We explicitly set it or preserve it.
                                            // Since this is the shipping flow, we intend to move it to 'enviado'.
                                            formData.append('estado', 'enviado');

                                            router.post(route('admin.orders.update', selectedOrder.id), formData, {
                                                forceFormData: true,
                                                onSuccess: () => setSelectedOrder(null)
                                            });
                                        }}
                                        className="space-y-4"
                                    >
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-sm font-medium text-blue-800 mb-1">Paquetería (Opcional)</label>
                                                <select name="courier" className="w-full border-blue-200 rounded-lg focus:ring-blue-500 focus:border-blue-500">
                                                    <option value="">Seleccionar...</option>
                                                    <option value="DHL">DHL</option>
                                                    <option value="FedEx">FedEx</option>
                                                    <option value="Estafeta">Estafeta</option>
                                                    <option value="RedPack">RedPack</option>
                                                    <option value="Paquetexpress">Paquetexpress</option>
                                                    <option value="Otro">Otro</option>
                                                </select>
                                                {errors.courier && <div className="text-red-500 text-xs mt-1">{errors.courier}</div>}
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-blue-800 mb-1">Número de Guía (Opcional)</label>
                                                <input
                                                    type="text"
                                                    name="tracking_number"
                                                    placeholder="Ej: 1234567890"
                                                    className="w-full border-blue-200 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                                                />
                                                {errors.tracking_number && <div className="text-red-500 text-xs mt-1">{errors.tracking_number}</div>}
                                            </div>
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-blue-800 mb-1">Subir Guía (PDF/Escaneado) *</label>
                                            <input
                                                type="file"
                                                name="guide_file"
                                                accept="application/pdf,image/*"
                                                required
                                                className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                                            />
                                            <p className="text-xs text-gray-500 mt-1">Sube la guía en PDF o imagen escaneada.</p>
                                            {errors.guide_file && <div className="text-red-500 text-xs mt-1">{errors.guide_file}</div>}
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-blue-800 mb-1">Mensaje para el Cliente</label>
                                            <textarea
                                                name="message"
                                                rows={4}
                                                defaultValue={`Hola ${selectedOrder.client},\n\nTu pedido #${selectedOrder.id} ha sido enviado. \n\nSi tienes alguna duda, contáctanos.\n\n¡Gracias por tu compra!`}
                                                className="w-full border-blue-200 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                                            ></textarea>
                                            {errors.message && <div className="text-red-500 text-xs mt-1">{errors.message}</div>}
                                        </div>
                                    </form>
                                )}
                            </div>
                        ) : (
                            /* General View: Download PDF */
                            <div className="bg-gray-50 border border-gray-200 p-6 rounded-xl flex flex-col items-center justify-center text-center">
                                <h3 className="font-bold text-gray-900 mb-2">Comprobante de Compra</h3>
                                <p className="text-gray-500 text-sm mb-4">Descarga el recibo detallado con la información del pedido.</p>
                                <a
                                    href={route('admin.orders.invoice', selectedOrder.id)}
                                    target="_blank"
                                    className="bg-indigo-600 text-white font-bold py-2.5 px-6 rounded-lg hover:bg-indigo-700 transition shadow-sm flex items-center gap-2"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                                    </svg>
                                    Descargar PDF
                                </a>
                            </div>
                        )}


                        {/* Actions Footer */}
                        <div className="p-6 border-t border-gray-100 bg-gray-50 rounded-b-2xl flex justify-between items-center">
                            <button
                                onClick={() => setSelectedOrder(null)}
                                className="px-4 py-2 text-gray-600 font-medium hover:bg-gray-200 rounded-lg transition-colors"
                            >
                                Cerrar
                            </button>

                            {(isShipping && selectedOrder.status !== 'enviado') && (
                                <button
                                    type="submit"
                                    form="shipping-notification-form"
                                    className="bg-blue-600 text-white font-bold py-2.5 px-6 rounded-lg hover:bg-blue-700 transition shadow-sm flex items-center gap-2"
                                >
                                    <Truck className="w-4 h-4" /> Generar Notificación
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )
            }
        </div >
    );
}