import React, { useState, useEffect } from 'react';
import { router } from '@inertiajs/react';
import Sidebar from '@/Components_Admin/Sidebar';
import AdminHeader from '@/Components_Admin/AdminHeader';
import StatsCard from '@/Components_Admin/StatsCard';
import RecentOrdersTable, { Order } from '@/Components_Admin/RecentOrdersTable';
import { Head, usePage } from '@inertiajs/react';
import { X, Package, MapPin, Phone, User, Calendar, Wallet, ShoppingCart, ClipboardList, TrendingUp } from 'lucide-react';
import MetricCard from '@/Components_Admin/MetricCard';
import RevenueChart from '@/Components_Admin/RevenueChart';
import CategoryPieChart from '@/Components_Admin/CategoryPieChart';

interface PaginatedOrders {
    data: any[];
    links: any[];
    current_page: number;
    last_page: number;
}

interface OrdersAdminProps {
    auth: { user: any };
    stats: {
        income: { value: number; growth: number; label: string };
        orders: { value: number; growth: number; label: string };
        pending: { value: number; label: string };
        period?: string; // Added optional period
        chartData: any[];
        categoryData: any[];
    };
    orders: any; // Paginator structure
    filters: any;
}

export default function Orders_Admin({ auth, stats, orders, filters }: OrdersAdminProps) {
    console.log('Orders_Admin Init:', { auth, stats, orders, filters });

    // Defensive Defaults
    const safeStats = stats || {
        income: { value: 0, growth: 0, label: 'N/A' },
        orders: { value: 0, growth: 0, label: 'N/A' },
        pending: { value: 0, label: 'N/A' },
        period: 'week',
        chartData: [],
        categoryData: []
    };

    // Polling for Real-time Updates (every 10 seconds)
    useEffect(() => {
        const interval = setInterval(() => {
            router.reload({
                only: ['orders', 'stats'],
                preserveScroll: true,
                preserveState: true,
            });
        }, 10000); // 10 seconds to avoid too much load

        return () => clearInterval(interval);
    }, []);

    const safeOrders = orders || { data: [], links: [], current_page: 1, last_page: 1 };
    
    // Filters: Handle Array/Object weirdness + undefined
    const safeFilters = (typeof filters === 'object' && filters !== null && !Array.isArray(filters)) 
        ? filters 
        : {};

    // Map backend data to Table Order interface
    const mappedOrders: Order[] = safeOrders.data.map((o: any) => ({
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

    // Filters Table
    const [statusFilter, setStatusFilter] = useState(safeFilters.status || 'all');
    const [sortFilter, setSortFilter] = useState(safeFilters.sort || 'newest');

    // Filters Chart
    const [chartPeriod, setChartPeriod] = useState(safeStats.period || 'week');
    const [customRange, setCustomRange] = useState({ start: '', end: '' });

    // Handle Chart Filter Switch
    const handleChartPeriodChange = (val: string) => {
        setChartPeriod(val);
        // If not custom, trigger reload immediately. If custom, wait for dates.
        if (val !== 'custom') {
            router.get(route('admin.orders.index'), {
                ...safeFilters,
                chart_period: val
            }, {
                preserveState: true,
                preserveScroll: true,
                only: ['stats', 'filters']
            });
        }
    };

    const handleCustomDateChange = (key: 'start' | 'end', val: string) => {
        const newRange = { ...customRange, [key]: val };
        setCustomRange(newRange);
        
        // Trigger if both present
        if (chartPeriod === 'custom' && newRange.start && newRange.end) {
             router.get(route('admin.orders.index'), {
                ...safeFilters,
                chart_period: 'custom',
                chart_start: newRange.start,
                chart_end: newRange.end
            }, {
                preserveState: true,
                preserveScroll: true,
                only: ['stats', 'filters']
            });
        }
    };

    // Apply Table filters
    const handleFilterChange = (key: string, value: string) => {
        router.get(
            route('admin.orders.index'),
            { 
                // Merge current filters
                status: key === 'status' ? value : statusFilter,
                sort: key === 'sort' ? value : sortFilter,
            },
            { 
                preserveState: true, 
                preserveScroll: true,
                only: ['orders', 'filters'] // Partial reload
            }
        );
        if (key === 'status') setStatusFilter(value);
        if (key === 'sort') setSortFilter(value);
    };

    return (
        <div className="flex bg-gray-50 min-h-screen">
            <Head title="Administración de Pedidos" />
            <Sidebar />

            <main className="flex-1 p-8">
                <AdminHeader title="Pedidos" />

                <section className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                    <MetricCard 
                        title="Ingresos Totales" 
                        value={`$${Number(safeStats.income.value).toLocaleString()}`} 
                        icon={Wallet} 
                        trend={safeStats.income.growth}
                        trendLabel="vs mes anterior"
                    />
                    <MetricCard 
                        title="Total de Pedidos" 
                        value={safeStats.orders.value} 
                        icon={ShoppingCart} 
                        trend={safeStats.orders.growth}
                        trendLabel="vs mes anterior"
                    />
                    <MetricCard 
                        title="Pedidos Pendientes" 
                        value={safeStats.pending.value} 
                        icon={ClipboardList} 
                        alert={safeStats.pending.value > 0}
                    />
                     <MetricCard 
                        title="Tasa de Crecimiento" 
                        value={`${safeStats.orders.growth}%`} 
                        icon={TrendingUp} 
                        trend={1.2} // Dummy trend for visuals based on design
                        trendLabel="vs mes anterior"
                    />
                </section>

                <section className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
                    <div className="lg:col-span-2">
                        <RevenueChart 
                            data={safeStats.chartData} 
                            period={chartPeriod}
                            onPeriodChange={handleChartPeriodChange}
                            customRange={customRange}
                            onCustomChange={handleCustomDateChange}
                        />
                    </div>
                    <div>
                        <CategoryPieChart data={safeStats.categoryData} />
                    </div>
                </section>

                <section className="mb-6 flex justify-between items-center bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                    <div className="flex gap-4">
                        <div className="relative">
                            <select
                                value={statusFilter}
                                onChange={(e) => handleFilterChange('status', e.target.value)}
                                className="appearance-none bg-white border border-gray-200 text-gray-700 text-sm font-medium rounded-lg px-4 py-2.5 pr-8 focus:ring-2 focus:ring-indigo-500 focus:border-transparent cursor-pointer shadow-sm hover:border-gray-300 transition-all"
                            >
                                <option value="all">Todos los Estados</option>
                                <option value="pendiente">Pendiente</option>
                                <option value="pagado">Pagado</option>
                                <option value="procesando">Procesando</option>
                                <option value="en_camino">En Camino</option>
                                <option value="entregado">Entregado</option>
                                <option value="cancelado">Cancelado</option>
                            </select>
                            <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none">
                                <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                            </div>
                        </div>

                        {/* Sort Filter */}
                        <div className="relative">
                            <select
                                value={sortFilter}
                                onChange={(e) => handleFilterChange('sort', e.target.value)}
                                className="appearance-none bg-white border border-gray-200 text-gray-700 text-sm font-medium rounded-lg px-4 py-2.5 pr-8 focus:ring-2 focus:ring-indigo-500 focus:border-transparent cursor-pointer shadow-sm hover:border-gray-300 transition-all"
                            >
                                <option value="newest">Más Recientes</option>
                                <option value="oldest">Más Antiguos</option>
                            </select>
                             <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none">
                                <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                            </div>
                        </div>
                    </div>
                </section>

                <section>
                    <RecentOrdersTable 
                        orders={mappedOrders} 
                        isOrderPage={true} 
                        onView={(order) => setSelectedOrder(order)}
                    />
                </section>

                {/* Dynamic Pagination */}
                <div className="mt-6 flex flex-col sm:flex-row justify-between items-center gap-4">
                    <p className="text-sm text-gray-600">
                        Mostrando <span className="font-medium">{safeOrders.from || 0}</span> a <span className="font-medium">{safeOrders.to || 0}</span> de <span className="font-medium">{safeOrders.total}</span> pedidos
                    </p>
                    
                    <div className="flex rounded-md shadow-sm">
                        {safeOrders.links.map((link: any, index: number) => {
                            // Render simplified previous/next + numbered links
                            // Or just map all links provided by Laravel Paginator
                            const isLabel = link.label.includes('Previous') || link.label.includes('Next');
                            const label = link.label.replace('&laquo; Previous', 'Anterior').replace('Next &raquo;', 'Siguiente');
                            
                            return (link.url ? (
                                <button
                                    key={index}
                                    onClick={() => router.get(link.url, {}, { preserveState: true, preserveScroll: true, only: ['orders'] })}
                                    className={`px-4 py-2 border text-sm font-medium transition-colors ${
                                        link.active 
                                            ? 'bg-indigo-600 text-white border-indigo-600 z-10' 
                                            : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                                    } ${index === 0 ? 'rounded-l-md' : ''} ${index === safeOrders.links.length - 1 ? 'rounded-r-md' : ''} ${index !== 0 ? '-ml-px' : ''}`}
                                    dangerouslySetInnerHTML={{ __html: label }}
                                />
                            ) : (
                                <span
                                    key={index}
                                    className={`px-4 py-2 border border-gray-300 bg-gray-100 text-gray-500 text-sm font-medium ${index === 0 ? 'rounded-l-md' : ''} ${index === safeOrders.links.length - 1 ? 'rounded-r-md' : ''} ${index !== 0 ? '-ml-px' : ''}`}
                                    dangerouslySetInnerHTML={{ __html: label }}
                                />
                            ));
                        })}
                    </div>
                </div>
            </main>

            {/* Order Details Modal */}
            {selectedOrder && (
                <OrderDetailsModal 
                    order={selectedOrder} 
                    onClose={() => setSelectedOrder(null)} 
                />
            )}
        </div>
    );
}

// Sub-component for the Modal Content to handle its own 'Editing' state cleanly
function OrderDetailsModal({ order, onClose }: { order: any, onClose: () => void }) {
    const [isEditing, setIsEditing] = useState(false);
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

    const [loading, setLoading] = useState(false);

    // Sync form if order changes (shouldn't happen while open but good practice)
    useEffect(() => {
        setForm({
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
    }, [order]);

    const handleSave = () => {
        setLoading(true);
        router.put(route('admin.orders.updateAddress', order.id), form, {
            onSuccess: () => {
                setIsEditing(false);
                setLoading(false);
                // The polling or page props update should reflect changes, 
                // but we might want to close or just show success state.
            },
            onError: () => setLoading(false)
        });
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl animate-in fade-in zoom-in duration-200">
                <div className="flex items-center justify-between p-6 border-b border-gray-100 sticky top-0 bg-white z-10">
                    <div>
                        <h2 className="text-xl font-bold text-gray-800">Detalles del Pedido</h2>
                        <p className="text-sm text-gray-500">{order.id} • {order.date}</p>
                    </div>
                    <div className="flex items-center gap-2">
                         {!isEditing && (
                            <button 
                                onClick={() => setIsEditing(true)}
                                className="text-indigo-600 hover:text-indigo-800 text-sm font-medium px-3 py-1 bg-indigo-50 rounded-lg transition-colors"
                            >
                                Editar Info
                            </button>
                        )}
                        <button 
                            onClick={onClose}
                            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                        >
                            <X className="w-5 h-5 text-gray-500" />
                        </button>
                    </div>
                </div>

                <div className="p-6 space-y-6">
                    {/* Status Badge */}
                    <div className="flex justify-between items-center bg-gray-50 p-4 rounded-xl">
                        <span className="text-gray-600 font-medium">Estado del pedido</span>
                        <span className={`px-4 py-1.5 rounded-full text-sm font-bold tracking-wide uppercase ${
                            order.status === 'entregado' ? 'bg-green-100 text-green-700' :
                            order.status === 'pagado' ? 'bg-emerald-100 text-emerald-700' :
                            order.status === 'en_camino' ? 'bg-purple-100 text-purple-700' :
                            order.status === 'procesando' ? 'bg-blue-100 text-blue-700' :
                            order.status === 'pendiente' ? 'bg-yellow-100 text-yellow-700' :
                            order.status === 'cancelado' ? 'bg-red-100 text-red-700' :
                            'bg-gray-100 text-gray-700'
                        }`}>
                            {order.status === 'en_camino' ? 'En Camino' : order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                        </span>
                    </div>

                    {/* Products */}
                    <div>
                        <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                            <Package className="w-4 h-4" /> Productos
                        </h3>
                        <div className="border rounded-xl divide-y overflow-hidden">
                            {order.details?.map((item: any, idx: number) => (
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
                                <span>{order.total}</span>
                            </div>
                        </div>
                    </div>

                    {/* Customer Info */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                                <User className="w-4 h-4" /> Cliente / Contacto
                            </h3>
                            <div className="bg-gray-50 p-4 rounded-xl space-y-3 text-sm">
                                <div>
                                    <label className="block text-xs uppercase tracking-wider text-gray-400 font-bold mb-1">Cuenta de Usuario</label>
                                    <p className="font-medium text-gray-900">{order.client}</p>
                                </div>
                                <hr className="border-gray-200" />
                                {isEditing ? (
                                    <>
                                        <div>
                                            <label className="block text-xs text-gray-500 mb-1">Nombre Contacto</label>
                                            <input 
                                                type="text" 
                                                value={form.nombre_contacto} 
                                                onChange={e => setForm({...form, nombre_contacto: e.target.value})}
                                                className="w-full text-sm border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs text-gray-500 mb-1">Teléfono</label>
                                            <input 
                                                type="text" 
                                                value={form.telefono_contacto} 
                                                onChange={e => setForm({...form, telefono_contacto: e.target.value})}
                                                className="w-full text-sm border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                                            />
                                        </div>
                                    </>
                                ) : (
                                    <>
                                         <div>
                                            <label className="block text-xs uppercase tracking-wider text-gray-400 font-bold mb-1">Nombre Contacto</label>
                                            <p className="font-medium text-gray-900">{order.shipping_address?.nombre_contacto}</p>
                                        </div>
                                        <div>
                                            <label className="block text-xs uppercase tracking-wider text-gray-400 font-bold mb-1">Teléfono</label>
                                            <p className="text-gray-600">{order.shipping_address?.telefono_contacto}</p>
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>
                        <div>
                            <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                                <MapPin className="w-4 h-4" /> Dirección de Envío
                            </h3>
                            <div className="bg-gray-50 p-4 rounded-xl space-y-1 text-sm text-gray-600">
                                {order.shipping_address ? (
                                    isEditing ? (
                                        <div className="space-y-3">
                                            <div className="grid grid-cols-2 gap-2">
                                                 <div>
                                                    <label className="block text-xs text-gray-500 mb-1">Calle</label>
                                                    <input 
                                                        type="text" 
                                                        value={form.calle} 
                                                        onChange={e => setForm({...form, calle: e.target.value})}
                                                        className="w-full text-sm border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-xs text-gray-500 mb-1">Num Int/Ext</label>
                                                    <input 
                                                        type="text" 
                                                        value={form.numero_interior} 
                                                        onChange={e => setForm({...form, numero_interior: e.target.value})}
                                                        className="w-full text-sm border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                                                    />
                                                </div>
                                            </div>
                                            <div>
                                                <label className="block text-xs text-gray-500 mb-1">Colonia</label>
                                                <input 
                                                    type="text" 
                                                    value={form.colonia} 
                                                    onChange={e => setForm({...form, colonia: e.target.value})}
                                                    className="w-full text-sm border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                                                />
                                            </div>
                                            <div className="grid grid-cols-2 gap-2">
                                                <div>
                                                    <label className="block text-xs text-gray-500 mb-1">Municipio</label>
                                                    <input 
                                                        type="text" 
                                                        value={form.municipio} 
                                                        onChange={e => setForm({...form, municipio: e.target.value})}
                                                        className="w-full text-sm border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                                                    />
                                                </div>
                                                 <div>
                                                    <label className="block text-xs text-gray-500 mb-1">Estado</label>
                                                    <input 
                                                        type="text" 
                                                        value={form.estado} 
                                                        onChange={e => setForm({...form, estado: e.target.value})}
                                                        className="w-full text-sm border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                                                    />
                                                </div>
                                            </div>
                                            <div>
                                                <label className="block text-xs text-gray-500 mb-1">CP</label>
                                                <input 
                                                    type="text" 
                                                    value={form.codigo_postal} 
                                                    onChange={e => setForm({...form, codigo_postal: e.target.value})}
                                                    className="w-full text-sm border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                                                />
                                            </div>
                                             <div>
                                                <label className="block text-xs text-gray-500 mb-1">Referencias</label>
                                                <textarea 
                                                    value={form.referencias} 
                                                    onChange={e => setForm({...form, referencias: e.target.value})}
                                                    className="w-full text-sm border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                                                    rows={2}
                                                />
                                            </div>
                                        </div>
                                    ) : (
                                        <>
                                            <p className="font-semibold text-gray-900 mb-1">{order.shipping_address.nombre_contacto}</p>
                                            <p>{order.shipping_address.calle} {order.shipping_address.numero_interior}</p>
                                            <p>{order.shipping_address.colonia}</p>
                                            <p>{order.shipping_address.municipio}, {order.shipping_address.estado}</p>
                                            <p>CP: {order.shipping_address.codigo_postal}</p>
                                            {order.shipping_address.referencias && (
                                                <p className="italic mt-2">"{order.shipping_address.referencias}"</p>
                                            )}
                                        </>
                                    )
                                ) : (
                                    <p className="italic text-gray-400">Sin dirección registrada</p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Actions Footer */}
                <div className="p-6 border-t border-gray-100 bg-gray-50 rounded-b-2xl flex justify-end gap-3">
                    {isEditing ? (
                        <>
                             <button 
                                onClick={() => setIsEditing(false)}
                                disabled={loading}
                                className="px-4 py-2 text-gray-700 font-medium hover:bg-gray-200 rounded-lg transition-colors"
                            >
                                Cancelar
                            </button>
                            <button 
                                onClick={handleSave}
                                disabled={loading}
                                className="px-4 py-2 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition-colors shadow-sm disabled:opacity-50"
                            >
                                {loading ? 'Guardando...' : 'Guardar Cambios'}
                            </button>
                        </>
                    ) : (
                        <>
                             <button 
                                onClick={onClose}
                                className="px-4 py-2 text-gray-600 font-medium hover:bg-gray-200 rounded-lg transition-colors"
                            >
                                Cerrar
                            </button>
                            <button className="px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors shadow-sm">
                                Descargar PDF
                            </button>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}