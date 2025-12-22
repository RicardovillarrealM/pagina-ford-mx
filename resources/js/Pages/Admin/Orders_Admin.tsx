import React, { useState, useEffect } from 'react';
import { router, Head, usePage } from '@inertiajs/react';
import Sidebar from '@/Components_Admin/Sidebar';
import AdminHeader from '@/Components_Admin/AdminHeader';
import Paginator from '@/Components/Paginator';
import RecentOrdersTable, { Order } from '@/Components_Admin/RecentOrdersTable';
import MetricCard from '@/Components_Admin/MetricCard';
import RevenueChart from '@/Components_Admin/RevenueChart';
import CategoryPieChart from '@/Components_Admin/CategoryPieChart';
import { Truck, Wallet, ShoppingCart, ClipboardList, TrendingUp, X, MapPin, Phone, User, Package } from 'lucide-react';
import Swal from 'sweetalert2';

interface OrdersAdminProps {
    auth: { user: any };
    stats: {
        income: { value: number; growth: number; label: string };
        orders: { value: number; growth: number; label: string };
        pending: { value: number; label: string };
        chartData: any[];
        categoryData: any[];
        ready_to_ship?: number;
        shipped_count?: number;
        shipping_efficiency?: number;
    };
    filters: {
        status?: string;
        date?: string;
        sort?: string;
        section?: string;
        chart_period?: string;
    };
    orders: any;
    isShipping?: boolean;
}

export default function Orders_Admin({ auth, stats, orders, filters, isShipping = false }: OrdersAdminProps) {
    // Defensive Defaults
    const safeStats = stats || {
        income: { value: 0, growth: 0, label: 'N/A' },
        orders: { value: 0, growth: 0, label: 'N/A' },
        pending: { value: 0, label: 'N/A' },
        chartData: [],
        categoryData: []
    };

    const safeOrders = orders || { data: [], links: [], current_page: 1, last_page: 1 };
    const safeFilters = filters || {};
    const mappedOrders = safeOrders.data || [];

    // State
    const [chartPeriod, setChartPeriod] = useState(safeFilters.chart_period || 'week');
    const [customRange, setCustomRange] = useState({ start: '', end: '' });
    const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

    // Polling de tiempo real
    useEffect(() => {
        const interval = setInterval(() => {
            router.reload({
                only: ['orders', 'stats'],
            });
        }, 10000);
        return () => clearInterval(interval);
    }, []);

    // Flash Message Listener
    const { flash } = usePage<any>().props;
    useEffect(() => {
        if (flash?.success) {
            Swal.fire({
                icon: 'success',
                title: '¡Éxito!',
                text: flash.success,
                timer: 3000,
                showConfirmButton: false
            });
        }
        if (flash?.error) {
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: flash.error,
            });
        }
    }, [flash]);

    const handleFilterChange = (key: string, value: string) => {
        if (key === 'chart_period') setChartPeriod(value);

        router.get(
            route('admin.orders.index'),
            { ...safeFilters, [key]: value },
            { preserveState: true, preserveScroll: true }
        );
    };

    const handleCustomRangeChange = (key: 'start' | 'end', val: string) => {
        setCustomRange(prev => ({ ...prev, [key]: val }));
    };

    // Opens a new window with structured order HTML and exposes a download button
    const openPrintableWindow = (order: any) => {
        try {
            // Expose a helper on the parent window so the child can call it to generate PDF
            (window as any).generatePdfFromChild = async (childWin: Window) => {
                try {
                    const root = childWin.document.getElementById('printable-root');
                    if (!root) return;
                    const html2canvas = (await import('html2canvas')).default;
                    const { jsPDF } = await import('jspdf');
                    // Temporarily hide action buttons in the child window so they are not captured
                    const actionEls = Array.from(childWin.document.querySelectorAll('.actions')) as HTMLElement[];
                    const prevDisplays = actionEls.map((el) => el.style.display || '');
                    actionEls.forEach((el) => (el.style.display = 'none'));

                    let canvas;
                    try {
                        canvas = await html2canvas(root, { scale: 2, useCORS: true });
                    } finally {
                        // restore visibility
                        actionEls.forEach((el, idx) => (el.style.display = prevDisplays[idx] || ''));
                    }

                    const imgData = canvas.toDataURL('image/png');

                    const pdf = new jsPDF('p', 'mm', 'a4');
                    const imgProps = pdf.getImageProperties(imgData);
                    const pageWidth = pdf.internal.pageSize.getWidth();
                    const margin = 10; // mm
                    const usableWidth = pageWidth - margin * 2;
                    const imgHeight = (imgProps.height * usableWidth) / imgProps.width;

                    pdf.addImage(imgData, 'PNG', margin, margin, usableWidth, imgHeight);
                    const filename = 'Recibo_Pedido_' + (order.id || 'N') + '.pdf';
                    pdf.save(filename);
                } catch (err) {
                    console.error('Error generating PDF from child window', err);
                }
            };

            const printWindow = window.open('', '_blank', 'width=900,height=1100');
            if (!printWindow) return;

            const safeText = (v: any) => (v === null || v === undefined) ? '' : String(v);

            const itemsHtml = (order.details || []).map((it: any) => `
                    <tr>
                            <td class="py-2 pl-2 border-b border-gray-200 text-left">${safeText(it.producto)}</td>
                            <td class="py-2 border-b border-gray-200 text-center">${safeText(it.cantidad)}</td>
                            <td class="py-2 border-b border-gray-200 text-right">$${Number(it.precio).toLocaleString()}</td>
                            <td class="py-2 pr-2 border-b border-gray-200 text-right font-medium">$${Number(it.total).toLocaleString()}</td>
                    </tr>
            `).join('');

            const html = `
                    <!doctype html>
                    <html>
                    <head>
                        <meta charset="utf-8" />
                        <meta name="viewport" content="width=device-width,initial-scale=1" />
                        <title>Recibo de Compra #${safeText(order.id)}</title>
                        <script src="https://cdn.tailwindcss.com"></script>
                        <style>
                            @import url('https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;700&display=swap');
                            body { font-family: 'Roboto', sans-serif; -webkit-print-color-adjust: exact; }
                            .ford-blue { color: #003478; }
                            .bg-ford-blue { background-color: #003478; }
                            .section-header { background-color: #f3f4f6; padding: 0.5rem; font-weight: 700; color: #374151; font-size: 0.9rem; }
                        </style>
                    </head>
                    <body class="bg-gray-100 p-8">
                        <div id="printable-root" class="max-w-[850px] mx-auto bg-white p-8 min-h-[1000px] shadow-lg relative">
                            
                            <!-- Header -->
                            <div class="flex justify-between items-start border-b-2 border-blue-800 pb-4 mb-6">
                                <div>
                                    <div class="flex items-center gap-4">
                                        <!-- Logo simulation -->
                                        <div class="w-24 h-12 bg-ford-blue rounded-full flex items-center justify-center text-white italic font-serif font-bold text-xl border-2 border-white ring-2 ring-blue-900">
                                            Ford
                                        </div>
                                        <div class="h-12 w-0.5 bg-gray-800"></div>
                                        <div class="text-4xl font-black tracking-tighter italic uppercase text-black">ZAPATA III</div>
                                    </div>
                                    <div class="text-red-600 font-bold mt-1 text-lg">AutoZone</div>
                                </div>
                                <div class="text-right">
                                    <h1 class="text-blue-700 font-bold text-xl text-right w-40 leading-tight">Recibo de<br>Compra</h1>
                                </div>
                            </div>

                            <!-- Info Grid -->
                            <div class="grid grid-cols-2 gap-8 mb-6">
                                <!-- Client Info -->
                                <div>
                                    <div class="section-header mb-3">Información del Cliente</div>
                                    <div class="text-sm space-y-1 text-gray-800">
                                        <div><span class="font-bold">Nombre:</span> ${safeText(order.shipping_address?.nombre_contacto || order.client)}</div>
                                        <div><span class="font-bold">Email:</span> ${safeText(order.user?.email || 'N/A')}</div>
                                        <div><span class="font-bold">Teléfono:</span> ${safeText(order.shipping_address?.telefono_contacto || 'N/A')}</div>
                                    </div>
                                </div>

                                <!-- Order Details -->
                                <div>
                                    <div class="section-header mb-3">Detalles del Pedido</div>
                                    <div class="text-sm space-y-1 text-gray-800">
                                        <div><span class="font-bold">ID Pedido:</span> #${safeText(order.id)}</div>
                                        <div><span class="font-bold">Fecha:</span> ${safeText(order.date)}</div>
                                        <div><span class="font-bold">Estado:</span> ${safeText(order.status)}</div>
                                    </div>
                                </div>
                            </div>

                            <!-- Shipping Address -->
                            <div class="mb-6">
                                <div class="section-header mb-3">Dirección de Envío</div>
                                <div class="text-sm text-gray-800">
                                    ${order.shipping_address ? `
                                        <div>${safeText(order.shipping_address.calle)} ${safeText(order.shipping_address.numero_interior || '')}</div>
                                        <div>${safeText(order.shipping_address.colonia)}</div>
                                        <div>${safeText(order.shipping_address.municipio)}, ${safeText(order.shipping_address.estado)}</div>
                                        <div>CP: ${safeText(order.shipping_address.codigo_postal)}</div>
                                    ` : '<div>Sin dirección registrada</div>'}
                                </div>
                            </div>

                            <!-- Products -->
                            <div class="mb-8">
                                <div class="section-header mb-0">Productos</div>
                                <table class="w-full text-sm">
                                    <thead class="bg-ford-blue text-white">
                                        <tr>
                                            <th class="py-2 pl-2 text-left">Producto</th>
                                            <th class="py-2 text-center">Cant.</th>
                                            <th class="py-2 text-right">Precio Unit.</th>
                                            <th class="py-2 pr-2 text-right">Total</th>
                                        </tr>
                                    </thead>
                                    <tbody class="text-gray-700">
                                        ${itemsHtml}
                                    </tbody>
                                    <tfoot>
                                        <tr>
                                            <td colspan="3" class="pt-4 text-right font-bold text-gray-800 text-lg">Total:</td>
                                            <td class="pt-4 pr-2 text-right font-bold text-gray-900 text-lg">$${safeText(order.total)}</td>
                                        </tr>
                                    </tfoot>
                                </table>
                                <div class="border-b-2 border-blue-800 mt-2"></div>
                            </div>

                            <!-- Footer/Actions in DOM (hidden in PDF) -->
                            <div class="actions absolute bottom-6 right-8 flex gap-3">
                                <button onclick="window.close()" class="px-4 py-2 bg-gray-200 text-gray-800 rounded font-bold hover:bg-gray-300">Cerrar</button>
                                <button onclick="window.opener.generatePdfFromChild(window)" class="px-6 py-2 bg-ford-blue text-white rounded font-bold hover:bg-blue-900">Descargar PDF</button>
                            </div>
                        </div>
                    </body>
                    </html>
                `;

            printWindow.document.open();
            printWindow.document.write(html);
            printWindow.document.close();
        } catch (err) {
            console.error('Error opening printable window', err);
        }
    };



    return (
        <div className="flex bg-gray-50 min-h-screen">
            <Head title={isShipping ? "Guías de rastreo" : "Administración de Pedidos"} />
            <Sidebar />

            <main className="flex-1 p-8">
                <AdminHeader title={isShipping ? "Guías de rastreo" : "Pedidos"} />

                {/* Shipping Dashboard */}
                {isShipping && (
                    <div className="mb-8 space-y-6">
                        {/* Hero Section */}
                        <div className="bg-gradient-to-r from-blue-900 to-indigo-800 rounded-2xl p-8 text-white shadow-xl relative overflow-hidden">
                            <div className="absolute top-0 right-0 opacity-10 transform translate-x-10 -translate-y-10">
                                <Truck className="w-64 h-64" />
                            </div>
                            <div className="relative z-10">
                                <h2 className="text-3xl font-bold mb-2">
                                    {Number(safeStats.ready_to_ship) > 0
                                        ? `¡Tienes ${safeStats.ready_to_ship} paquetes listos para enviar!`
                                        : "¡Todo al día! No hay envíos pendientes."}
                                </h2>
                                <p className="text-blue-100 text-lg opacity-90">
                                    Gestiona tus guías y notifica a tus clientes rápidamente.
                                </p>
                            </div>
                        </div>

                        {/* Shipping Stats Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">Por Enviar</p>
                                    <p className="text-3xl font-bold text-orange-600 mt-1">{safeStats.ready_to_ship || 0}</p>
                                </div>
                                <div className="p-3 bg-orange-100 rounded-lg">
                                    <Package className="w-8 h-8 text-orange-600" />
                                </div>
                            </div>
                            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">Enviados (Total)</p>
                                    <p className="text-3xl font-bold text-green-600 mt-1">{safeStats.shipped_count || 0}</p>
                                </div>
                                <div className="p-3 bg-green-100 rounded-lg">
                                    <Truck className="w-8 h-8 text-green-600" />
                                </div>
                            </div>
                            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">Eficiencia</p>
                                    <p className="text-3xl font-bold text-blue-600 mt-1">{safeStats.shipping_efficiency || 0}%</p>
                                </div>
                                <div className="p-3 bg-blue-100 rounded-lg">
                                    <TrendingUp className="w-8 h-8 text-blue-600" />
                                </div>
                            </div>
                        </div>

                        {/* Visual Tabs */}
                        <div className="flex space-x-1 bg-gray-100 p-1 rounded-xl w-fit">
                            <button
                                onClick={() => router.get(route('admin.orders.index', { section: 'shipping', status: 'pagado' }))}
                                className={`px-6 py-2 rounded-lg text-sm font-bold transition-all shadow-sm ${safeFilters.status === 'pagado' || !safeFilters.status
                                    ? 'bg-white text-blue-800'
                                    : 'text-gray-500 hover:bg-gray-200'
                                    }`}
                            >
                                Por Enviar
                            </button>
                            <button
                                onClick={() => router.get(route('admin.orders.index', { section: 'shipping', status: 'enviado' }))}
                                className={`px-6 py-2 rounded-lg text-sm font-bold transition-all shadow-sm ${safeFilters.status === 'enviado'
                                    ? 'bg-white text-green-700'
                                    : 'text-gray-500 hover:bg-gray-200'
                                    }`}
                            >
                                Enviados
                            </button>
                        </div>
                    </div>
                )}

                {/* Stats Cards */}
                {!isShipping && (
                    <section className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                        <MetricCard title="Ingresos" value={`$${Number(safeStats.income.value).toLocaleString()}`} icon={Wallet} trend={safeStats.income.growth} />
                        <MetricCard title="Pedidos" value={safeStats.orders.value} icon={ShoppingCart} trend={safeStats.orders.growth} />
                        <MetricCard title="Pendientes" value={safeStats.pending.value} icon={ClipboardList} alert={safeStats.pending.value > 0} />
                        <MetricCard title="Crecimiento" value={`${safeStats.orders.growth}%`} icon={TrendingUp} trend={1.2} />
                    </section>
                )}

                {!isShipping && (
                    <section className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
                        <div className="lg:col-span-2">
                            <RevenueChart
                                data={safeStats.chartData}
                                period={chartPeriod}
                                onPeriodChange={(p) => handleFilterChange('chart_period', p)}
                                customRange={customRange}
                                onCustomChange={handleCustomRangeChange}
                            />
                        </div>
                        <CategoryPieChart data={safeStats.categoryData} />
                    </section>
                )}

                {/* Filters Table */}
                {/* Filters Table */}
                {!isShipping && (
                    <section className="mb-6 flex gap-4">
                        <select value={safeFilters.status || 'all'} onChange={(e) => handleFilterChange('status', e.target.value)} className="rounded-lg border-gray-200 text-sm">
                            <option value="all">Todos los Estados</option>
                            <option value="pendiente">Pendiente</option>
                            <option value="pagado">Pagado</option>
                            <option value="enviado">Enviado</option>
                            <option value="entregado">Entregado</option>
                            <option value="cancelado">Cancelado</option>
                            <option value="eliminado">Eliminados</option>
                        </select>
                    </section>
                )}

                <RecentOrdersTable
                    orders={mappedOrders}
                    isOrderPage={true}
                    onView={(order) => setSelectedOrder(order)}
                    isShippingView={isShipping}
                />

                {/* Paginación */}
                {safeOrders.links && safeOrders.links.length > 3 && (
                    <div className="mt-6">
                        <Paginator links={safeOrders.links} />
                    </div>
                )}
            </main>

            {selectedOrder && (
                <OrderDetailsModal
                    order={selectedOrder}
                    isShipping={isShipping}
                    onClose={() => setSelectedOrder(null)}
                    onOpenPrint={() => openPrintableWindow(selectedOrder)}
                />
            )}
        </div>
    );
}

function OrderDetailsModal({ order, isShipping, onClose, onOpenPrint }: { order: any, isShipping: boolean, onClose: () => void, onOpenPrint: () => void }) {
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

        const courier = formData.get('courier')?.toString().trim();
        const tracking = formData.get('tracking_number')?.toString().trim();
        const message = formData.get('message')?.toString().trim();

        if (!courier || !tracking || !message) {
            Swal.fire({
                icon: 'error',
                title: 'Faltan Datos',
                text: 'Por favor completa Paquetería, Número de Guía y Mensaje. Todos son obligatorios.',
                confirmButtonColor: '#3085d6',
            });
            return;
        }

        formData.append('_method', 'put');
        formData.append('estado', 'enviado');

        router.post(route('admin.orders.update', order.id), formData, {
            onSuccess: () => {
                onClose();
                Swal.fire({
                    icon: 'success',
                    title: '¡Enviado!',
                    text: 'La guía se ha enviado al cliente correctamente.',
                    timer: 2000,
                    showConfirmButton: false
                });
            },
            onError: () => {
                Swal.fire({
                    icon: 'error',
                    title: 'Error',
                    text: 'Ocurrió un error al procesar el envío.',
                });
            }
        });
    };

    const [pickupToken, setPickupToken] = useState('');
    const handleVerifyPickup = () => {
        if (!pickupToken) {
            Swal.fire('Error', 'Ingresa el código de recolección', 'error');
            return;
        }
        router.put(route('admin.orders.verifyPickup', order.id), { pickup_token: pickupToken }, {
            onSuccess: () => {
                onClose();
                Swal.fire('Verificado', 'Pedido entregado correctamente', 'success');
                router.reload({ only: ['orders', 'stats'] });
            },
            onError: (err) => {
                Swal.fire('Error', 'Código incorrecto', 'error');
            }
        });
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={onClose}>
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
                <div className="flex justify-between items-center p-6 border-b sticky top-0 bg-white z-10">
                    <h2 className="text-xl font-bold text-gray-800">Detalles del Pedido #{order.id}</h2>
                    <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors"><X className="w-5 h-5 text-gray-500" /></button>
                </div>

                <div className="p-6 space-y-6">
                    {/* Status Badge */}
                    <div className="flex justify-between items-center bg-gray-50 p-4 rounded-xl">
                        <span className="text-gray-600 font-medium">Estado del pedido</span>
                        <div className="flex gap-2 items-center">
                            <span className={`px-4 py-1.5 rounded-full text-sm font-bold tracking-wide uppercase ${order.status === 'pagado' ? 'bg-green-100 text-green-700' :
                                order.status === 'pendiente' ? 'bg-yellow-100 text-yellow-700' :
                                    order.status === 'cancelado' ? 'bg-red-100 text-red-700' :
                                        'bg-gray-100 text-gray-700'
                                }`}>
                                {order.status}
                            </span>
                            {order.delivery_type === 'pickup' && (
                                <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-xs font-bold uppercase flex items-center gap-1">
                                    <MapPin className="w-3 h-3" /> Pickup
                                </span>
                            )}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* Shipping/Pickup Info */}
                        <div className="space-y-4">
                            <div className="flex justify-between items-center">
                                <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                                    <MapPin className="w-5 h-5 text-gray-400" />
                                    {order.delivery_type === 'pickup' ? 'Datos de Recolección' : 'Dirección de Envío'}
                                </h3>
                                {order.delivery_type !== 'pickup' && (
                                    <button onClick={() => setIsEditing(!isEditing)} className="text-sm text-indigo-600 font-medium hover:underline">
                                        {isEditing ? 'Cancelar Edición' : 'Editar Dirección'}
                                    </button>
                                )}
                            </div>

                            {order.delivery_type === 'pickup' ? (
                                <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 text-sm text-blue-900 space-y-2">
                                    <p className="font-bold">Recogerá:</p>
                                    <p className="text-lg">{order.pickup_data?.nombre_contacto || 'N/A'}</p>
                                    <p className="flex items-center gap-2"><Phone className="w-4 h-4" /> {order.pickup_data?.telefono_contacto || 'N/A'}</p>
                                    <div className="mt-2 text-xs text-blue-700 bg-blue-100 p-2 rounded">
                                        El cliente debe presentar su código de recolección y una identificación oficial.
                                    </div>
                                </div>
                            ) : isEditing ? (
                                <div className="grid grid-cols-2 gap-4 bg-gray-50 p-4 rounded-xl border border-indigo-100">
                                    <input value={form.nombre_contacto} onChange={e => setForm({ ...form, nombre_contacto: e.target.value })} placeholder="Nombre Contacto" className="col-span-2 p-2 border rounded text-sm" />
                                    <input value={form.telefono_contacto} onChange={e => setForm({ ...form, telefono_contacto: e.target.value })} placeholder="Teléfono" className="col-span-2 p-2 border rounded text-sm" />
                                    <input value={form.calle} onChange={e => setForm({ ...form, calle: e.target.value })} placeholder="Calle" className="col-span-2 p-2 border rounded text-sm" />
                                    <input value={form.numero_interior} onChange={e => setForm({ ...form, numero_interior: e.target.value })} placeholder="Num Int" className="p-2 border rounded text-sm" />
                                    <input value={form.codigo_postal} onChange={e => setForm({ ...form, codigo_postal: e.target.value })} placeholder="CP" className="p-2 border rounded text-sm" />
                                    <input value={form.colonia} onChange={e => setForm({ ...form, colonia: e.target.value })} placeholder="Colonia" className="col-span-2 p-2 border rounded text-sm" />
                                    <input value={form.municipio} onChange={e => setForm({ ...form, municipio: e.target.value })} placeholder="Municipio" className="p-2 border rounded text-sm" />
                                    <input value={form.estado} onChange={e => setForm({ ...form, estado: e.target.value })} placeholder="Estado" className="p-2 border rounded text-sm" />
                                </div>
                            ) : (
                                <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 text-sm text-gray-600 space-y-1">
                                    <p className="font-semibold text-gray-900">{order.shipping_address?.nombre_contacto || 'Sin nombre'}</p>
                                    <p>{order.shipping_address?.calle} {order.shipping_address?.numero_interior}</p>
                                    <p>{order.shipping_address?.colonia}, {order.shipping_address?.codigo_postal}</p>
                                    <p>{order.shipping_address?.municipio}, {order.shipping_address?.estado}</p>
                                    <p className="text-indigo-600 mt-2 flex items-center gap-1"><Phone className="w-3 h-3" /> {order.shipping_address?.telefono_contacto}</p>
                                </div>
                            )}
                        </div>

                        {/* Order Info */}
                        <div className="space-y-4">
                            <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2"><User className="w-5 h-5 text-gray-400" /> Datos del Cliente</h3>
                            <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 text-sm text-gray-600 space-y-2">
                                <div className="flex justify-between">
                                    <span>Cliente ID:</span>
                                    <span className="font-medium text-gray-900">#{order.user?.id || 'Invitado'}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Email:</span>
                                    <span className="font-medium text-gray-900">{order.user?.email || 'N/A'}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Fecha:</span>
                                    <span className="font-medium text-gray-900">{order.date}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Products Table */}
                    <div>
                        <h3 className="text-lg font-bold text-gray-800 mb-3 flex items-center gap-2"><Package className="w-5 h-5 text-gray-400" /> Productos</h3>
                        <div className="border rounded-xl overflow-hidden">
                            <table className="w-full text-sm text-left">
                                <thead className="bg-gray-50 text-gray-500 font-medium border-b">
                                    <tr>
                                        <th className="p-3">Producto</th>
                                        <th className="p-3 text-center">Cant.</th>
                                        <th className="p-3 text-right">Precio</th>
                                        <th className="p-3 text-right">Total</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {(order.details || []).map((detail: any, idx: number) => (
                                        <tr key={idx}>
                                            <td className="p-3 text-gray-900">{detail.producto}</td>
                                            <td className="p-3 text-center text-gray-600">{detail.cantidad}</td>
                                            <td className="p-3 text-right text-gray-600">${Number(detail.precio || 0).toLocaleString()}</td>
                                            <td className="p-3 text-right font-medium text-gray-900">${Number(detail.total || 0).toLocaleString()}</td>
                                        </tr>
                                    ))}
                                </tbody>
                                <tfoot className="bg-gray-50 font-bold text-gray-900">
                                    <tr>
                                        <td colSpan={3} className="p-3 text-right">Total del Pedido</td>
                                        <td className="p-3 text-right">{order.total}</td>
                                    </tr>
                                </tfoot>
                            </table>
                        </div>
                    </div>

                    {/* Verification Area for Pickup */}
                    {order.delivery_type === 'pickup' && order.status === 'pagado' && (
                        <div className="bg-blue-50 border border-blue-200 p-6 rounded-xl flex flex-col md:flex-row items-center gap-4 justify-between">
                            <div>
                                <h3 className="text-blue-900 font-bold text-lg mb-1">Verificación de Entrega</h3>
                                <p className="text-blue-700 text-sm">Ingresa el código proporcionado por el cliente para completar la entrega.</p>
                            </div>
                            <div className="flex gap-2 w-full md:w-auto">
                                <input
                                    type="text"
                                    placeholder="CÓDIGO (6 caracteres)"
                                    className="uppercase font-mono text-center tracking-widest rounded-lg border-blue-300 focus:ring-blue-500 w-40"
                                    value={pickupToken}
                                    onChange={e => setPickupToken(e.target.value.toUpperCase())}
                                    maxLength={6}
                                />
                                <button
                                    onClick={handleVerifyPickup}
                                    className="bg-blue-600 text-white px-4 py-2 rounded-lg font-bold hover:bg-blue-700 whitespace-nowrap"
                                >
                                    Verificar y Entregar
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Shipping Action Area */}
                    {isShipping && order.status !== 'enviado' && order.delivery_type !== 'pickup' && (
                        <div className="bg-blue-50 border border-blue-100 p-4 rounded-xl">
                            <h3 className="text-blue-900 font-bold mb-2 flex items-center gap-2"><Truck className="w-4 h-4" /> Gestión de Envío</h3>
                            <form id="shipping-form" onSubmit={handleSendShipping} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold text-blue-800 uppercase mb-1">Paquetería</label>
                                    <input name="courier" placeholder="DHL, FedEx, Estafeta..." className="w-full text-sm rounded-lg border-blue-200 focus:ring-blue-500" />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-blue-800 uppercase mb-1">Número de Guía / Tracking</label>
                                    <input name="tracking_number" placeholder="1234567890" className="w-full text-sm rounded-lg border-blue-200 focus:ring-blue-500" />
                                </div>
                                <div className="md:col-span-2">
                                    <label className="block text-xs font-semibold text-blue-800 uppercase mb-1">Subir Guía PDF (Opcional)</label>
                                    <input type="file" name="guide_file" accept=".pdf,image/*" className="block w-full text-sm text-blue-700
                                    file:mr-4 file:py-2 file:px-4
                                    file:rounded-full file:border-0
                                    file:text-xs file:font-semibold
                                    file:bg-blue-100 file:text-blue-700
                                    hover:file:bg-blue-200"/>
                                </div>
                                <div className="md:col-span-2">
                                    <label className="block text-xs font-semibold text-blue-800 uppercase mb-1">Mensaje para el Cliente</label>
                                    <textarea name="message" rows={2} defaultValue="Hola, tu pedido ha sido enviado. Puedes rastrear tu paquete con el número de guía proporcionado. ¡Gracias por tu compra!" placeholder="Tu pedido ha sido enviado..." className="w-full text-sm rounded-lg border-blue-200 focus:ring-blue-500"></textarea>
                                </div>
                            </form>
                        </div>
                    )}
                </div>

                <div className="p-6 border-t bg-gray-50 rounded-b-2xl flex justify-end gap-3">
                    {isEditing ? (
                        <button onClick={handleSaveAddress} disabled={loading} className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-indigo-700 transition-colors">
                            {loading ? 'Guardando...' : 'Guardar Dirección'}
                        </button>
                    ) : isShipping && order.status !== 'enviado' && order.delivery_type !== 'pickup' ? (
                        <button type="submit" form="shipping-form" className="bg-blue-600 text-white px-6 py-2 rounded-lg font-bold flex items-center gap-2 hover:bg-blue-700 transition-colors">
                            <Truck className="w-4 h-4" /> Enviar Guía al Cliente
                        </button>
                    ) : (
                        <button onClick={onOpenPrint} className="bg-gray-800 text-white px-6 py-2 rounded-lg font-bold hover:bg-gray-900 transition-colors">
                            Descargar Recibo
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}