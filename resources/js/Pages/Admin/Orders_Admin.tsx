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
        weeklyIncome: string;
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
                                const pageHeight = pdf.internal.pageSize.getHeight();
                                const margin = 10; // mm
                                const usableWidth = pageWidth - margin * 2;
                                const imgHeight = (imgProps.height * usableWidth) / imgProps.width;

                                // If content height exceeds a single page, scale to width and add pages as needed
                                let remainingHeightPx = imgProps.height;
                                const pxPerMm = imgProps.height / (imgHeight * (72 / 25.4) /* not exact but we will use simple single-page for now */) ;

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
            <Head title="Administración de Pedidos" />
            <Sidebar />

            <main className="flex-1 p-8">
                <AdminHeader title="Pedidos" />

                <section className="grid grid-cols-4 gap-4 mb-6">
                    <StatsCard title="Productos en Stock" value={stats.stock} subtitle="Total inventario" />
                    <StatsCard title="Pedidos Hoy" value={stats.ordersToday} subtitle="Nuevos pedidos" />
                    <StatsCard title="Ingreso Mensual" value={stats.monthlyIncome} subtitle="Ventas este mes" />
                    <StatsCard title="Ingresos Semanales" value={stats.weeklyIncome} subtitle="Ventas esta semana" />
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

                        <div id="order-details-modal" className="p-6 space-y-6">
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
                            {/* Descargar PDF (genera PDF en cliente) */}
                            <button
                                onClick={() => openPrintableWindow(selectedOrder)}
                                className="px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
                            >
                                Descargar PDF
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}