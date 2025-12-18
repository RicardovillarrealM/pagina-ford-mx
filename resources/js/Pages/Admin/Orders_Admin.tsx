import React, { useState, useEffect } from 'react';
import { router, Head, usePage } from '@inertiajs/react';
import Sidebar from '@/Components_Admin/Sidebar';
import AdminHeader from '@/Components_Admin/AdminHeader';
import RecentOrdersTable, { Order } from '@/Components_Admin/RecentOrdersTable';
import MetricCard from '@/Components_Admin/MetricCard';
import RevenueChart from '@/Components_Admin/RevenueChart';
import CategoryPieChart from '@/Components_Admin/CategoryPieChart';
import { Truck, Wallet, ShoppingCart, ClipboardList, TrendingUp, X, MapPin, Phone, User, Package } from 'lucide-react';

interface OrdersAdminProps {
    auth: { user: any };
    stats: {
        income: { value: number; growth: number; label: string };
        orders: { value: number; growth: number; label: string };
        pending: { value: number; label: string };
        chartData: any[];
        categoryData: any[];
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
                        canvas = await html2canvas(root, { scale: 2 });
                    } finally {
                        // restore visibility
                        actionEls.forEach((el, idx) => (el.style.display = prevDisplays[idx] || ''));
                    }

                    const imgData = canvas.toDataURL('image/png');

                    const pdf = new jsPDF('p', 'mm', 'a4');
                    const imgProps = pdf.getImageProperties(imgData);
                    const pageWidth = pdf.internal.pageSize.getWidth();
                    // const pageHeight = pdf.internal.pageSize.getHeight();
                    const margin = 10; // mm
                    const usableWidth = pageWidth - margin * 2;
                    const imgHeight = (imgProps.height * usableWidth) / imgProps.width;

                    // Draw image with margins on first page (basic single-page support)
                    pdf.addImage(imgData, 'PNG', margin, margin, usableWidth, imgHeight);
                    const filename = (root.getAttribute('data-order-id') || 'pedido') + '.pdf';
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
                            <td style="padding:8px;border-bottom:1px solid #eee">${safeText(it.producto)}</td>
                            <td style="padding:8px;border-bottom:1px solid #eee;text-align:center">${safeText(it.cantidad)}</td>
                            <td style="padding:8px;border-bottom:1px solid #eee;text-align:right">$${Number(it.precio).toLocaleString()}</td>
                            <td style="padding:8px;border-bottom:1px solid #eee;text-align:right">$${Number(it.total).toLocaleString()}</td>
                    </tr>
            `).join('');

            const html = `
                    <!doctype html>
                    <html>
                    <head>
                        <meta charset="utf-8" />
                        <meta name="viewport" content="width=device-width,initial-scale=1" />
                        <title>Pedido ${safeText(order.id)}</title>
                        <style>
                            :root{--muted:#6b7280;--border:#e6e6e6;--accent:#2563eb}
                            body{font-family:Inter,system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial;line-height:1.5;color:#111;background:#f7fafc;padding:28px}
                            .container{max-width:820px;margin:0 auto;background:#fff;border:1px solid var(--border);border-radius:10px;overflow:hidden;box-shadow:0 6px 22px rgba(15,23,42,0.06)}
                            .header{display:flex;justify-content:space-between;align-items:center;padding:20px 24px;border-bottom:1px solid var(--border);background:linear-gradient(90deg,#ffffff, #fbfbff)}
                            .brand{display:flex;align-items:center;gap:14px}
                            .logo{width:56px;height:56px;background:#eef2ff;border-radius:8px;display:inline-flex;align-items:center;justify-content:center;color:var(--accent);font-weight:700}
                            h1{font-size:18px;margin:0}
                            .meta{font-size:13px;color:var(--muted)}
                            .body{padding:20px 24px}
                            .summary{display:flex;gap:18px;flex-wrap:wrap;margin-bottom:18px}
                            .box{flex:1;min-width:180px;padding:12px;border:1px solid var(--border);border-radius:8px;background:#fafafa}
                            .box h4{margin:0 0 6px;font-size:12px;color:#374151}
                            table{width:100%;border-collapse:collapse;margin-top:8px}
                            thead th{padding:10px 8px;border-bottom:2px solid #f1f5f9;text-align:left;color:#374151;font-size:13px}
                            tbody td{padding:12px 8px;border-bottom:1px solid #f1f5f9;font-size:13px}
                            .totals{display:flex;justify-content:flex-end;margin-top:10px;gap:12px;align-items:center}
                            .muted{color:var(--muted);font-size:13px}
                            .actions{display:flex;gap:8px;justify-content:flex-end;padding:16px 24px;border-top:1px solid var(--border);background:#fff}
                            .btn{background:var(--accent);color:#fff;padding:10px 14px;border-radius:8px;border:0;cursor:pointer}
                            .btn.secondary{background:#6b7280}
                            footer{padding:14px 24px;font-size:12px;color:var(--muted);background:#fbfbff;border-top:1px solid var(--border)}
                        </style>
                    </head>
                    <body>
                        <div class="container" id="printable-root" data-order-id="${safeText(order.id)}">
                            <header class="header">
                                <div class="brand">
                                    <div class="logo">F</div>
                                    <div>
                                        <h1>Ford MX — Pedido ${safeText(order.id)}</h1>
                                        <div class="meta">Fecha: ${safeText(order.date)} • Estado: ${safeText(order.status)}</div>
                                    </div>
                                </div>
                                <div class="meta">Orden: <strong>${safeText(order.id)}</strong></div>
                            </header>

                            <div class="body">
                                <div class="summary">
                                    <div class="box">
                                        <h4>Cliente</h4>
                                        <div>${safeText(order.client)}</div>
                                        ${order.shipping_address ? `
                                            <div style="margin-top:8px">${safeText(order.shipping_address.calle || '')} ${safeText(order.shipping_address.numero_interior || '')}<br/>${safeText(order.shipping_address.colonia || '')}<br/>${safeText(order.shipping_address.municipio || '')}, ${safeText(order.shipping_address.estado || '')}<br/>CP ${safeText(order.shipping_address.codigo_postal || '')}</div>
                                        ` : '<div class="muted">Sin dirección registrada</div>'}
                                    </div>

                                    <div class="box">
                                        <h4>Contacto</h4>
                                        <div>${safeText(order.shipping_address?.telefono_contacto || '')}</div>
                                        <h4 style="margin-top:10px">Método</h4>
                                        <div class="muted">${safeText(order.shipping_method || 'N/A')}</div>
                                    </div>

                                    <div class="box">
                                        <h4>Resumen</h4>
                                        <div class="muted">Items: ${Array.isArray(order.details) ? order.details.length : 0}</div>
                                        <div style="margin-top:6px;font-weight:700">Total: ${safeText(order.total)}</div>
                                    </div>
                                </div>

                                <section>
                                    <table>
                                        <thead>
                                            <tr>
                                                <th>Producto</th>
                                                <th style="text-align:center">Cantidad</th>
                                                <th style="text-align:right">Precio</th>
                                                <th style="text-align:right">Total</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            ${itemsHtml}
                                        </tbody>
                                    </table>

                                    <div class="totals">
                                        <div style="text-align:right">
                                            <div class="muted">Subtotal</div>
                                            <div style="font-weight:700">${safeText(order.subtotal || order.total)}</div>
                                        </div>
                                    </div>
                                </section>
                            </div>

                            <div class="actions">
                                <button class="btn secondary" onclick="window.close()">Cerrar</button>
                                <button class="btn" onclick="window.opener.generatePdfFromChild(window)">Descargar PDF</button>
                            </div>

                            <footer>
                                Ford Motor Company México — Documento generado desde el panel de administración
                            </footer>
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
            <Head title={isShipping ? "Gestión de Envíos" : "Administración de Pedidos"} />
            <Sidebar />

            <main className="flex-1 p-8">
                <AdminHeader title={isShipping ? "Gestión de Envíos" : "Pedidos"} />

                {/* Shipping Tabs */}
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

                {/* Stats Cards */}
                <section className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                    <MetricCard title="Ingresos" value={`$${Number(safeStats.income.value).toLocaleString()}`} icon={Wallet} trend={safeStats.income.growth} />
                    <MetricCard title="Pedidos" value={safeStats.orders.value} icon={ShoppingCart} trend={safeStats.orders.growth} />
                    <MetricCard title="Pendientes" value={safeStats.pending.value} icon={ClipboardList} alert={safeStats.pending.value > 0} />
                    <MetricCard title="Crecimiento" value={`${safeStats.orders.growth}%`} icon={TrendingUp} trend={1.2} />
                </section>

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

                {/* Filters Table */}
                <section className="mb-6 flex gap-4">
                    <select value={safeFilters.status || 'all'} onChange={(e) => handleFilterChange('status', e.target.value)} className="rounded-lg border-gray-200 text-sm">
                        <option value="all">Todos los Estados</option>
                        <option value="pendiente">Pendiente</option>
                        <option value="pagado">Pagado</option>
                        <option value="enviado">Enviado</option>
                        <option value="entregado">Entregado</option>
                        <option value="cancelado">Cancelado</option>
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
        formData.append('_method', 'put');
        formData.append('estado', 'enviado');
        
        router.post(route('admin.orders.update', order.id), formData, {
            onSuccess: () => onClose(),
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
                        <div className="flex gap-2">
                            <span className={`px-4 py-1.5 rounded-full text-sm font-bold tracking-wide uppercase ${
                                order.status === 'pagado' ? 'bg-green-100 text-green-700' :
                                order.status === 'pendiente' ? 'bg-yellow-100 text-yellow-700' :
                                order.status === 'cancelado' ? 'bg-red-100 text-red-700' :
                                'bg-gray-100 text-gray-700'
                            }`}>
                                {order.status}
                            </span>
                            <button onClick={onOpenPrint} className="px-4 py-1.5 bg-gray-800 text-white rounded-lg text-sm font-bold hover:bg-gray-900">
                                Imprimir / PDF
                            </button>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* Shipping Info */}
                        <div className="space-y-4">
                            <div className="flex justify-between items-center">
                                <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2"><MapPin className="w-5 h-5 text-gray-400"/> Dirección de Envío</h3>
                                <button onClick={() => setIsEditing(!isEditing)} className="text-sm text-indigo-600 font-medium hover:underline">
                                    {isEditing ? 'Cancelar Edición' : 'Editar Dirección'}
                                </button>
                            </div>

                            {isEditing ? (
                                <div className="grid grid-cols-2 gap-4 bg-gray-50 p-4 rounded-xl border border-indigo-100">
                                    <input value={form.nombre_contacto} onChange={e => setForm({...form, nombre_contacto: e.target.value})} placeholder="Nombre Contacto" className="col-span-2 p-2 border rounded text-sm"/>
                                    <input value={form.telefono_contacto} onChange={e => setForm({...form, telefono_contacto: e.target.value})} placeholder="Teléfono" className="col-span-2 p-2 border rounded text-sm"/>
                                    <input value={form.calle} onChange={e => setForm({...form, calle: e.target.value})} placeholder="Calle" className="col-span-2 p-2 border rounded text-sm"/>
                                    <input value={form.numero_interior} onChange={e => setForm({...form, numero_interior: e.target.value})} placeholder="Num Int" className="p-2 border rounded text-sm"/>
                                    <input value={form.codigo_postal} onChange={e => setForm({...form, codigo_postal: e.target.value})} placeholder="CP" className="p-2 border rounded text-sm"/>
                                    <input value={form.colonia} onChange={e => setForm({...form, colonia: e.target.value})} placeholder="Colonia" className="col-span-2 p-2 border rounded text-sm"/>
                                    <input value={form.municipio} onChange={e => setForm({...form, municipio: e.target.value})} placeholder="Municipio" className="p-2 border rounded text-sm"/>
                                    <input value={form.estado} onChange={e => setForm({...form, estado: e.target.value})} placeholder="Estado" className="p-2 border rounded text-sm"/>
                                </div>
                            ) : (
                                <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 text-sm text-gray-600 space-y-1">
                                    <p className="font-semibold text-gray-900">{order.shipping_address?.nombre_contacto || 'Sin nombre'}</p>
                                    <p>{order.shipping_address?.calle} {order.shipping_address?.numero_interior}</p>
                                    <p>{order.shipping_address?.colonia}, {order.shipping_address?.codigo_postal}</p>
                                    <p>{order.shipping_address?.municipio}, {order.shipping_address?.estado}</p>
                                    <p className="text-indigo-600 mt-2 flex items-center gap-1"><Phone className="w-3 h-3"/> {order.shipping_address?.telefono_contacto}</p>
                                </div>
                            )}
                        </div>

                        {/* Order Info */}
                        <div className="space-y-4">
                             <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2"><User className="w-5 h-5 text-gray-400"/> Datos del Cliente</h3>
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
                        <h3 className="text-lg font-bold text-gray-800 mb-3 flex items-center gap-2"><Package className="w-5 h-5 text-gray-400"/> Productos</h3>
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

                    {/* Shipping Action Area */}
                    {isShipping && order.status !== 'enviado' && (
                        <div className="bg-blue-50 border border-blue-100 p-4 rounded-xl">
                            <h3 className="text-blue-900 font-bold mb-2 flex items-center gap-2"><Truck className="w-4 h-4"/> Gestión de Envío</h3>
                            <form id="shipping-form" onSubmit={handleSendShipping} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold text-blue-800 uppercase mb-1">Paquetería</label>
                                    <input name="courier" placeholder="DHL, FedEx, Estafeta..." className="w-full text-sm rounded-lg border-blue-200 focus:ring-blue-500"/>
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-blue-800 uppercase mb-1">Número de Guía / Tracking</label>
                                    <input name="tracking_number" placeholder="1234567890" className="w-full text-sm rounded-lg border-blue-200 focus:ring-blue-500"/>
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
                                    <textarea name="message" rows={2} placeholder="Tu pedido ha sido enviado..." className="w-full text-sm rounded-lg border-blue-200 focus:ring-blue-500"></textarea>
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
                    ) : isShipping && order.status !== 'enviado' ? (
                        <button type="submit" form="shipping-form" className="bg-blue-600 text-white px-6 py-2 rounded-lg font-bold flex items-center gap-2 hover:bg-blue-700 transition-colors">
                            <Truck className="w-4 h-4"/> Enviar Guía al Cliente
                        </button>
                    ) : (
                        <a href={route('admin.orders.invoice', order.id)} target="_blank" className="bg-gray-800 text-white px-6 py-2 rounded-lg font-bold hover:bg-gray-900 transition-colors">Descargar Recibo</a>
                    )}
                </div>
            </div>
        </div>
    );
}