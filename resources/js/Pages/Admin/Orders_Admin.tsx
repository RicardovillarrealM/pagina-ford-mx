import React, { useState, useEffect } from 'react';
import { router, Head, usePage } from '@inertiajs/react';
import Sidebar from '@/Components_Admin/Sidebar';
import AdminHeader from '@/Components_Admin/AdminHeader';
import RecentOrdersTable, { Order } from '@/Components_Admin/RecentOrdersTable';
import MetricCard from '@/Components_Admin/MetricCard';
import RevenueChart from '@/Components_Admin/RevenueChart';
import CategoryPieChart from '@/Components_Admin/CategoryPieChart';
import { X, Package, MapPin, User, Truck, Wallet, ShoppingCart, ClipboardList, TrendingUp, Phone } from 'lucide-react';

interface OrdersAdminProps {
    auth: { user: any };
    stats: {
        income: { value: number; growth: number; label: string };
        orders: { value: number; growth: number; label: string };
        pending: { value: number; label: string };
        period?: string;
        chartData: any[];
        categoryData: any[];
    };
    orders: any; 
    filters: any;
    isShipping?: boolean;
}

export default function Orders_Admin({ auth, stats, orders, filters, isShipping = false }: OrdersAdminProps) {
    // Defensive Defaults
    const safeStats = stats || {
        income: { value: 0, growth: 0, label: 'N/A' },
        orders: { value: 0, growth: 0, label: 'N/A' },
        pending: { value: 0, label: 'N/A' },
        period: 'week',
        chartData: [],
        categoryData: []
    };

    const safeOrders = orders || { data: [], links: [], current_page: 1, last_page: 1 };
    const safeFilters = filters || {};

    // Polling de tiempo real
    useEffect(() => {
        const interval = setInterval(() => {
            router.reload({
                only: ['orders', 'stats'],
                preserveScroll: true,
                preserveState: true,
            });
        }, 10000);
        return () => clearInterval(interval);
    }, []);

    const [selectedOrder, setSelectedOrder] = useState<any>(null);
    const [chartPeriod, setChartPeriod] = useState(safeStats.period || 'week');

    const mappedOrders: Order[] = safeOrders.data.map((o: any) => ({
        ...o,
        id: o.display_id,
        client: o.client,
        product: o.product,
        date: o.date,
        total: o.total,
        status: o.status,
    }));

    const handleFilterChange = (key: string, value: string) => {
        router.get(route('admin.orders.index'), { 
            ...safeFilters,
            [key]: value 
        }, { preserveState: true, preserveScroll: true });
    };

    return (
        <div className="flex bg-gray-50 min-h-screen">
            <Head title={isShipping ? "Gestión de Envíos" : "Administración de Pedidos"} />
            <Sidebar />

            <main className="flex-1 p-8">
                <AdminHeader title={isShipping ? "Gestión de Envíos" : "Pedidos"} />

                {/* Shipping Tabs (Feat logic) */}
                {isShipping && (
                    <div className="flex space-x-4 mb-6 border-b border-gray-200">
                        <button
                            onClick={() => router.get(route('admin.orders.index', { section: 'shipping', status: 'pagado' }))}
                            className={`pb-2 px-4 font-medium border-b-2 transition-colors ${safeFilters.status === 'pagado' || !safeFilters.status ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500'}`}
                        >
                            Por Enviar
                        </button>
                        <button
                            onClick={() => router.get(route('admin.orders.index', { section: 'shipping', status: 'enviado' }))}
                            className={`pb-2 px-4 font-medium border-b-2 transition-colors ${safeFilters.status === 'enviado' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500'}`}
                        >
                            Mensajes Enviados
                        </button>
                    </div>
                )}

                {/* Stats Cards (Develop logic) */}
                <section className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                    <MetricCard title="Ingresos" value={`$${Number(safeStats.income.value).toLocaleString()}`} icon={Wallet} trend={safeStats.income.growth} />
                    <MetricCard title="Pedidos" value={safeStats.orders.value} icon={ShoppingCart} trend={safeStats.orders.growth} />
                    <MetricCard title="Pendientes" value={safeStats.pending.value} icon={ClipboardList} alert={safeStats.pending.value > 0} />
                    <MetricCard title="Crecimiento" value={`${safeStats.orders.growth}%`} icon={TrendingUp} trend={1.2} />
                </section>

                <section className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
                    <div className="lg:col-span-2">
                        <RevenueChart data={safeStats.chartData} period={chartPeriod} onPeriodChange={(p) => handleFilterChange('chart_period', p)} />
                    </div>
                    <CategoryPieChart data={safeStats.categoryData} />
                </section>

                {/* Filters Table */}
                <section className="mb-6 flex gap-4">
                    <select value={safeFilters.status || 'all'} onChange={(e) => handleFilterChange('status', e.target.value)} className="rounded-lg border-gray-200 text-sm">
                        <option value="all">Todos los Estados</option>
                        <option value="pendiente">Pendiente</option>
                        <option value="pagado">Pagado</option>
                        <option value="enviado">Enviado</option>
                    </select>
                </section>

                <RecentOrdersTable 
                    orders={mappedOrders} 
                    isOrderPage={true} 
                    onView={(order) => setSelectedOrder(order)} 
                    isShippingView={isShipping}
                />
            </main>

            {selectedOrder && (
                <OrderDetailsModal 
                    order={selectedOrder} 
                    isShipping={isShipping} 
                    onClose={() => setSelectedOrder(null)} 
                />
            )}
        </div>
    );
}

function OrderDetailsModal({ order, isShipping, onClose }: { order: any, isShipping: boolean, onClose: () => void }) {
    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(false);
    const { props } = usePage();
    const errors: any = props.errors;

    const [form, setForm] = useState({
        nombre_contacto: order.shipping_address?.nombre_contacto || '',
        telefono_contacto: order.shipping_address?.telefono_contacto || '',
        calle: order.shipping_address?.calle || '',
        numero_interior: order.shipping_address?.numero_interior || '',
        colonia: order.shipping_address?.colonia || '',
        municipio: order.shipping_address?.municipio || '',
        estado: order.shipping_address?.estado || '',
        codigo_postal: order.shipping_address?.codigo_postal || '',
        referencias: order.shipping_address?.referencias || ''
    });

    const handleSaveAddress = () => {
        setLoading(true);
        router.put(route('admin.orders.updateAddress', order.id), form, {
            onSuccess: () => { setIsEditing(false); setLoading(false); },
            onError: () => setLoading(false)
        });
    };

    const handleSendShipping = (e: React.FormEvent) => {
        e.preventDefault();
        const formData = new FormData(e.target as HTMLFormElement);
        formData.append('_method', 'put');
        formData.append('estado', 'enviado');
        
        router.post(route('admin.orders.update', order.id), formData, {
            forceFormData: true,
            onSuccess: () => onClose()
        });
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
                <div className="flex items-center justify-between p-6 border-b sticky top-0 bg-white z-10">
                    <div>
                        <h2 className="text-xl font-bold">Pedido {order.display_id}</h2>
                        <p className="text-sm text-gray-500">{order.date}</p>
                    </div>
                    <div className="flex gap-2">
                        {!isEditing && !isShipping && (
                            <button onClick={() => setIsEditing(true)} className="text-sm px-3 py-1 bg-indigo-50 text-indigo-600 rounded-lg">Editar Dirección</button>
                        )}
                        <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full"><X className="w-5 h-5" /></button>
                    </div>
                </div>

                <div className="p-6 space-y-6">
                    {/* Status Badge */}
                    <div className="bg-gray-50 p-4 rounded-xl flex justify-between items-center">
                        <span className="font-medium text-gray-600">Estado</span>
                        <span className="px-3 py-1 rounded-full text-xs font-bold uppercase bg-blue-100 text-blue-700">{order.status}</span>
                    </div>

                    {/* Products List */}
                    <div className="border rounded-xl divide-y">
                        {order.details?.map((item: any, i: number) => (
                            <div key={i} className="p-3 flex justify-between text-sm">
                                <span>{item.cantidad}x {item.producto}</span>
                                <span className="font-bold">${Number(item.total).toLocaleString()}</span>
                            </div>
                        ))}
                        <div className="p-3 bg-gray-50 font-bold flex justify-between">
                            <span>Total</span>
                            <span>{order.total}</span>
                        </div>
                    </div>

                    {/* Address Section (Develop Logic) */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="bg-gray-50 p-4 rounded-xl space-y-2 text-sm">
                            <h3 className="font-bold flex items-center gap-2"><User className="w-4 h-4"/> Contacto</h3>
                            {isEditing ? (
                                <input value={form.nombre_contacto} onChange={e => setForm({...form, nombre_contacto: e.target.value})} className="w-full border-gray-300 rounded" />
                            ) : (
                                <p>{order.shipping_address?.nombre_contacto}</p>
                            )}
                            <p className="text-gray-500"><Phone className="inline w-3 h-3 mr-1"/>{order.shipping_address?.telefono_contacto}</p>
                        </div>

                        <div className="bg-gray-50 p-4 rounded-xl space-y-2 text-sm">
                            <h3 className="font-bold flex items-center gap-2"><MapPin className="w-4 h-4"/> Dirección</h3>
                            {isEditing ? (
                                <textarea value={form.calle} onChange={e => setForm({...form, calle: e.target.value})} className="w-full border-gray-300 rounded" rows={2} />
                            ) : (
                                <p>{order.shipping_address?.calle} {order.shipping_address?.numero_interior}, {order.shipping_address?.colonia}</p>
                            )}
                        </div>
                    </div>

                    {/* Shipping Form (Feat Logic) */}
                    {isShipping && order.status !== 'enviado' && (
                        <form id="shipping-form" onSubmit={handleSendShipping} className="bg-blue-50 p-6 rounded-xl space-y-4 border border-blue-100">
                            <h3 className="font-bold text-blue-900 flex items-center gap-2"><Truck className="w-5 h-5"/> Notificar Envío</h3>
                            <div className="grid grid-cols-2 gap-4">
                                <input name="courier" placeholder="Paquetería" className="rounded-lg border-blue-200" required />
                                <input name="tracking_number" placeholder="No. Guía" className="rounded-lg border-blue-200" required />
                            </div>
                            <input type="file" name="guide_file" className="text-sm w-full" required />
                            <textarea name="message" defaultValue={`Tu pedido #${order.id} va en camino.`} className="w-full rounded-lg border-blue-200" rows={3} />
                        </form>
                    )}
                </div>

                <div className="p-6 border-t bg-gray-50 rounded-b-2xl flex justify-end gap-3">
                    {isEditing ? (
                        <button onClick={handleSaveAddress} disabled={loading} className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-bold">
                            {loading ? 'Guardando...' : 'Guardar Dirección'}
                        </button>
                    ) : isShipping && order.status !== 'enviado' ? (
                        <button type="submit" form="shipping-form" className="bg-blue-600 text-white px-6 py-2 rounded-lg font-bold flex items-center gap-2">
                            <Truck className="w-4 h-4"/> Enviar Guía al Cliente
                        </button>
                    ) : (
                        <a href={route('admin.orders.invoice', order.id)} target="_blank" className="bg-gray-800 text-white px-6 py-2 rounded-lg font-bold">Descargar Recibo</a>
                    )}
                </div>
            </div>
        </div>
    );
}