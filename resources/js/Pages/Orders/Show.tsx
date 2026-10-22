import { useState } from 'react';
import React from 'react';
import BaseLayout from '@/Layouts/BaseLayout';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, MapPin, Phone, User, Calendar, CreditCard, ShoppingBag, Truck, FileText, Star, Clock, CheckCircle, Receipt, X, MessageCircle } from 'lucide-react';
import ReviewModal from '@/Components/ReviewModal';
import TicketModal from '@/Components/TicketModal';

interface Order {
    pedido_id: number;
    total: string;
    estado: string;
    created_at: string;
    stripe_charge_id: string;
    invoice_url?: string;
    receipt_url?: string;
    delivery_type: 'delivery' | 'pickup';
    pickup_token?: string;
    pickup_data?: {
        nombre_contacto: string;
        telefono_contacto: string;
    };
    direccion?: {
        calle: string;
        numero_interior: string;
        colonia: string;
        municipio: string;
        estado: string;
        codigo_postal: string;
        nombre_contacto: string;
        telefono_contacto: string;
        tipo_domicilio: string;
        referencias: string;
    };
    detalles: Array<{
        detalle_id: number;
        cantidad: number;
        precio_unitario: string;
        producto: {
            producto_id: number;
            nombre: string;
            imagen_url?: string;
            image_url?: string;
        }
    }>;
    user?: {
        name: string;
        email: string;
    };
}

interface Props {
    order: Order;
}

// Helper to normalize product images avoiding double storage/ or broken URLs
function getProductImageUrl(url?: string | null): string | null {
    if (!url) return null;
    if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('/')) {
        return url;
    }
    return `/storage/${url.replace(/^\/+/, '')}`;
}

// Calculate Pickup Availability based on Agency Hours:
// Mon-Fri: 9:00am - 6:00pm (Orders before 4:00pm -> ready in 2h; after 4:00pm -> next business day at 10:00am)
// Sat: 9:00am - 2:00pm (Orders before 12:00pm -> ready in 2h; after 12:00pm or Sunday -> Monday at 10:00am)
// Pickup window / deadline: up to 2 business days after ready.
function calculatePickupSchedule(createdAtStr: string) {
    const d = new Date(createdAtStr);
    const day = d.getDay(); // 0 = Sun, 1 = Mon, ..., 5 = Fri, 6 = Sat
    const hour = d.getHours();
    const minutes = d.getMinutes();
    const timeInMinutes = hour * 60 + minutes;

    let ready = new Date(d);

    if (day >= 1 && day <= 5) {
        // Lunes a Viernes
        if (timeInMinutes < 9 * 60) {
            // Antes de las 9:00 a.m. -> Mismo día a las 10:00 a.m.
            ready.setHours(10, 0, 0, 0);
        } else if (timeInMinutes <= 16 * 60) {
            // Entre 9:00 a.m. y 4:00 p.m. -> Mismo día + 2 horas
            ready = new Date(d.getTime() + 2 * 60 * 60 * 1000);
        } else {
            // Después de las 4:00 p.m.
            if (day === 5) {
                // Viernes tarde -> Sábado a las 10:00 a.m.
                ready.setDate(ready.getDate() + 1);
                ready.setHours(10, 0, 0, 0);
            } else {
                // Lunes a Jueves tarde -> Siguiente día a las 10:00 a.m.
                ready.setDate(ready.getDate() + 1);
                ready.setHours(10, 0, 0, 0);
            }
        }
    } else if (day === 6) {
        // Sábado
        if (timeInMinutes < 9 * 60) {
            // Antes de las 9:00 a.m. -> Sábado a las 10:00 a.m.
            ready.setHours(10, 0, 0, 0);
        } else if (timeInMinutes <= 12 * 60) {
            // Entre 9:00 a.m. y 12:00 p.m. -> Sábado + 2 horas
            ready = new Date(d.getTime() + 2 * 60 * 60 * 1000);
        } else {
            // Sábado después de las 12:00 p.m. -> Lunes a las 10:00 a.m. (+2 días)
            ready.setDate(ready.getDate() + 2);
            ready.setHours(10, 0, 0, 0);
        }
    } else {
        // Domingo -> Lunes a las 10:00 a.m. (+1 día)
        ready.setDate(ready.getDate() + 1);
        ready.setHours(10, 0, 0, 0);
    }

    // Calcular fecha límite: 2 días hábiles (Lunes a Sábado) después de estar listo
    let deadline = new Date(ready);
    let daysAdded = 0;
    while (daysAdded < 2) {
        deadline.setDate(deadline.getDate() + 1);
        if (deadline.getDay() !== 0) { // No contar domingos
            daysAdded++;
        }
    }

    const formatTime = (date: Date) => {
        return date.toLocaleTimeString('es-MX', { hour: 'numeric', minute: '2-digit', hour12: true });
    };

    const formatDate = (date: Date) => {
        return date.toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' });
    };

    return {
        readyDateString: formatDate(ready),
        readyTimeString: formatTime(ready),
        deadlineDateString: formatDate(deadline),
    };
}

export default function Show({ order }: Props) {
    const [reviewModalOpen, setReviewModalOpen] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState<{producto_id: number, nombre: string, imagen_url: string} | null>(null);
    const [isTicketModalOpen, setIsTicketModalOpen] = useState(false);
    const [showInvoiceHint, setShowInvoiceHint] = useState(false);

    const handleCloseTicketModal = () => {
        setIsTicketModalOpen(false);
        setShowInvoiceHint(true);
    };

    const openReviewModal = (product: {producto_id: number, nombre: string, imagen_url?: string}) => {
        setSelectedProduct({
            producto_id: product.producto_id,
            nombre: product.nombre,
            imagen_url: product.imagen_url || ''
        });
        setReviewModalOpen(true);
    };

    const statusLabel = 
        order.estado === 'pagado' ? 'PAGADO' : 
        order.estado === 'enviado' ? 'EN CAMINO' :
        order.estado === 'entregado' ? 'ENTREGADO' :
        order.estado.toUpperCase();

    const statusColor = 
        order.estado === 'pendiente' ? 'bg-yellow-100 text-yellow-800' :
        order.estado === 'pagado' ? 'bg-green-100 text-green-800' :
        order.estado === 'enviado' ? 'bg-purple-100 text-purple-800' :
        order.estado === 'entregado' ? 'bg-green-100 text-green-800' :
        'bg-gray-100 text-gray-800';

    // Calculate Subtotal (assuming total includes everything, but let's sum items for display validity)
    const subtotal = order.detalles.reduce((acc, item) => acc + (Number(item.precio_unitario) * item.cantidad), 0);
    const shippingCost: number = 0; // Fixed for now as per controller logic

    // Estimated Delivery for Shipping: +3 to +5 business days from creation
    const createdDate = new Date(order.created_at);
    const estimatedMin = new Date(createdDate);
    estimatedMin.setDate(createdDate.getDate() + 3);
    const estimatedMax = new Date(createdDate);
    estimatedMax.setDate(createdDate.getDate() + 5);
    
    const deliveryOptions = { weekday: 'long', day: 'numeric', month: 'long' } as const;
    const estimatedShippingString = `${estimatedMin.toLocaleDateString('es-MX', deliveryOptions)} - ${estimatedMax.toLocaleDateString('es-MX', deliveryOptions)}`;

    // Pickup schedule
    const pickupSchedule = calculatePickupSchedule(order.created_at);

    const contactName = order.delivery_type === 'pickup' 
        ? order.pickup_data?.nombre_contacto ?? order.user?.name 
        : order.direccion?.nombre_contacto ?? order.user?.name;

    const canReview = ['entregado', 'completado', 'pagado'].includes(order.estado.toLowerCase());
    const isPaid = ['entregado', 'completado', 'pagado', 'enviado'].includes(order.estado.toLowerCase());
    const ticketUrl = order.receipt_url || order.invoice_url || (isPaid ? route('orders.ticket', order.pedido_id) : null);

    return (
        <BaseLayout>
            <Head title={`Pedido #${order.pedido_id} - Detalle`} />

            <div className="min-h-screen bg-gray-50 py-8 text-gray-900">
                <div className="max-w-5xl mx-auto px-4 sm:px-6">
                    
                    {/* Breadcrumb / Back */}
                    <Link href={route('orders.index')} className="inline-flex items-center gap-2 text-gray-500 hover:text-[#DF0A22] mb-6 transition-colors font-medium">
                        <ArrowLeft className="w-5 h-5" />
                        <span>Volver a mis compras</span>
                    </Link>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        
                        {/* Main Content: Order Items & Status */}
                        <div className="lg:col-span-2 space-y-6">
                            
                            {/* Order Header Card */}
                            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 border-b border-gray-100 pb-6">
                                    <div>
                                        <div className="flex items-center gap-3 mb-1">
                                            <h1 className="text-3xl font-black">Pedido #{order.pedido_id}</h1>
                                            <span className={`px-3 py-1 rounded-full text-xs font-bold tracking-wider uppercase ${statusColor}`}>
                                                {statusLabel}
                                            </span>
                                        </div>
                                        <p className="text-gray-500 text-sm">
                                            Realizado el {new Date(order.created_at).toLocaleDateString('es-MX', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                        </p>
                                    </div>
                                </div>
                                
                                <div className="space-y-6">
                                    {order.detalles.map(item => {
                                        const imageUrl = getProductImageUrl(item.producto.imagen_url || item.producto.image_url);
                                        return (
                                            <div key={item.detalle_id} className="flex gap-4 items-start group">
                                                <div className="w-20 h-20 bg-gray-50 rounded-lg flex-shrink-0 border border-gray-100 flex items-center justify-center p-2 overflow-hidden">
                                                    {imageUrl ? (
                                                        <img 
                                                            src={imageUrl} 
                                                            alt={item.producto.nombre} 
                                                            className="w-full h-full object-contain mix-blend-multiply" 
                                                            onError={(e) => {
                                                                // If image fails, replace with placeholder
                                                                (e.currentTarget as HTMLElement).style.display = 'none';
                                                                (e.currentTarget.parentElement?.querySelector('.fallback-icon') as HTMLElement)?.classList.remove('hidden');
                                                            }}
                                                        />
                                                    ) : (
                                                        <ShoppingBag className="w-8 h-8 text-gray-300" /> 
                                                    )}
                                                    <ShoppingBag className="w-8 h-8 text-gray-300 fallback-icon hidden" />
                                                </div>
                                                <div className="flex-1">
                                                    <h3 className="font-bold text-lg leading-snug">{item.producto.nombre}</h3>
                                                    <div className="flex justify-between items-end mt-2">
                                                        <div>
                                                            <p className="text-gray-500 text-sm">Cantidad: {item.cantidad}</p>
                                                            {canReview && (
                                                                <button 
                                                                    onClick={() => openReviewModal(item.producto)}
                                                                    className="mt-2 text-sm text-yellow-600 hover:text-yellow-700 font-bold flex items-center gap-1 hover:underline decoration-yellow-600"
                                                                >
                                                                    <Star className="w-4 h-4 fill-yellow-600" />
                                                                    Calificar Producto
                                                                </button>
                                                            )}
                                                        </div>
                                                        <p className="text-[#DF0A22] font-bold">${Number(item.precio_unitario).toLocaleString('es-MX')}</p>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Delivery Info Card */}
                            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                                <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                                    <Truck className="w-5 h-5 text-blue-600" />
                                    {order.delivery_type === 'pickup' ? 'Información de Entrega (Recoger en Tienda)' : 'Información de Envío'}
                                </h2>
                                
                                {order.delivery_type === 'pickup' ? (
                                    <div className="bg-blue-50 rounded-xl p-5 border border-blue-100 mb-6">
                                        <div className="flex items-center gap-2 mb-1.5">
                                            <Clock className="w-5 h-5 text-blue-700" />
                                            <h3 className="text-sm font-bold text-blue-800 uppercase tracking-wide">
                                                {order.estado === 'entregado' ? 'Pedido Entregado' : 'Disponibilidad para Recolección'}
                                            </h3>
                                        </div>
                                        {order.estado === 'entregado' ? (
                                            <p className="text-base font-semibold text-green-700 flex items-center gap-1.5 mt-1">
                                                <CheckCircle className="w-5 h-5 text-green-600" />
                                                Este pedido ya fue entregado al cliente en sucursal.
                                            </p>
                                        ) : (
                                            <div className="space-y-1 mt-1">
                                                <p className="text-lg font-bold text-blue-950 capitalize">
                                                    {pickupSchedule.readyDateString} a partir de las {pickupSchedule.readyTimeString}
                                                </p>
                                                <p className="text-xs sm:text-sm text-blue-800">
                                                    Fecha límite de recolección: <strong className="capitalize">{pickupSchedule.deadlineDateString}</strong> (hasta 2 días hábiles).
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    <div className="bg-blue-50 rounded-xl p-5 border border-blue-100 mb-6">
                                        <h3 className="text-sm font-bold text-blue-800 uppercase tracking-wide mb-1">
                                            Fecha Estimada de Entrega
                                        </h3>
                                        <p className="text-lg font-medium text-blue-900 capitalize">
                                            {estimatedShippingString}
                                        </p>
                                    </div>
                                )}

                                {order.delivery_type === 'pickup' ? (
                                    <div className="space-y-4">
                                        {order.pickup_token && (
                                            <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 text-center">
                                                <p className="text-xs text-gray-500 uppercase tracking-wider font-bold mb-1">Tu Código de Recolección</p>
                                                <p className="text-3xl font-mono font-black text-[#DF0A22] tracking-widest">{order.pickup_token}</p>
                                                <p className="text-xs text-gray-400 mt-1">Muestra este código y tu identificación oficial al recoger.</p>
                                            </div>
                                        )}
                                        <div className="flex items-start gap-4 p-4 rounded-xl bg-gray-50 border border-gray-100">
                                            <MapPin className="w-6 h-6 text-[#DF0A22] mt-1 flex-shrink-0" />
                                            <div>
                                                <p className="font-bold text-lg text-gray-900">Agencia Ford Zapata Pachuca</p>
                                                <p className="text-gray-700 text-sm font-medium">Blvd. Felipe Ángeles 2307, Venta Prieta</p>
                                                <p className="text-gray-700 text-sm font-medium">42083 Pachuca de Soto, Hgo.</p>
                                                <div className="mt-2.5 pt-2 border-t border-gray-200 text-xs text-gray-600">
                                                    <p><span className="font-bold text-gray-800">Horario de atención:</span> Lunes a Viernes de 9:00 a.m. a 6:00 p.m. | Sábados de 9:00 a.m. a 2:00 p.m.</p>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3 text-sm text-gray-600 px-4">
                                            <User className="w-4 h-4 text-[#DF0A22]" />
                                            <span>Recoge: <strong>{contactName}</strong></span>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        <div className="flex items-start gap-3">
                                            <MapPin className="w-5 h-5 text-gray-400 mt-0.5" />
                                            <div className="text-sm text-gray-600">
                                                <p className="font-bold text-gray-900 text-base">{contactName}</p>
                                                {order.direccion && (
                                                    <>
                                                        <p>{order.direccion.calle} {order.direccion.numero_interior ? `Int ${order.direccion.numero_interior}` : ''}</p>
                                                        <p>{order.direccion.colonia}</p>
                                                        <p>{order.direccion.municipio}, {order.direccion.estado}, CP {order.direccion.codigo_postal}</p>
                                                        {order.direccion.referencias && (
                                                            <p className="mt-2 text-xs italic">"{order.direccion.referencias}"</p>
                                                        )}
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3 text-sm text-gray-600 pl-8">
                                            <Phone className="w-4 h-4" />
                                            <span>{order.direccion?.telefono_contacto}</span>
                                        </div>
                                    </div>
                                )}
                            </div>

                        </div>

                        {/* Sidebar: Summary & Actions */}
                        <div className="space-y-6">
                            
                            {/* Summary Card */}
                            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                                <h2 className="text-xl font-bold mb-4">Resumen de Pago</h2>
                                <div className="space-y-3 pb-6 border-b border-gray-100">
                                    <div className="flex justify-between text-gray-600">
                                        <span>Subtotal</span>
                                        <span>${subtotal.toLocaleString('es-MX', {minimumFractionDigits: 2})}</span>
                                    </div>
                                    <div className="flex justify-between text-gray-600">
                                        <span>Envío</span>
                                        <span className={shippingCost === 0 ? 'text-green-600 font-bold' : ''}>
                                            {shippingCost === 0 ? 'Gratis' : `$${shippingCost.toLocaleString('es-MX', {minimumFractionDigits: 2})}`}
                                        </span>
                                    </div>
                                </div>
                                <div className="pt-4 flex justify-between items-end">
                                    <span className="font-bold text-lg">Total</span>
                                    <span className="font-black text-2xl text-[#DF0A22]">${Number(order.total).toLocaleString('es-MX', {minimumFractionDigits: 2})}</span>
                                </div>
                                {/* Ticket de Compra */}
                                <div className="mt-6 flex flex-col gap-3">
                                    {isPaid ? (
                                        <button 
                                            type="button"
                                            onClick={() => setIsTicketModalOpen(true)}
                                            className="flex items-center justify-center gap-2 w-full py-3 px-4 rounded-xl border border-gray-300 hover:border-[#DF0A22] hover:bg-red-50/40 text-sm font-bold text-gray-800 transition-all shadow-sm group cursor-pointer"
                                        >
                                            <Receipt className="w-5 h-5 text-[#DF0A22] group-hover:scale-110 transition-transform" />
                                            Ver Ticket
                                        </button>
                                    ) : (
                                        <p className="text-xs text-center text-gray-400 py-1">
                                            El ticket estará disponible una vez procesado el pago completo.
                                        </p>
                                    )}

                                    {/* Información para solicitar factura fiscal */}
                                    <div className="mt-2 p-4 bg-gray-50 rounded-xl border border-gray-200 text-xs text-gray-600 space-y-2">
                                        <div className="flex items-center gap-2 font-bold text-gray-800 text-sm">
                                            <FileText className="w-4 h-4 text-[#DF0A22]" />
                                            <span>¿Requieres Factura Fiscal (SAT)?</span>
                                        </div>
                                        <p className="leading-relaxed">
                                            Si necesitas factura fiscal (CFDI), contáctanos con tu número de pedido (<strong>#{order.pedido_id}</strong>) y tu Constancia de Situación Fiscal (CSF) para emitirla a la brevedad.
                                        </p>
                                        <div className="pt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                                            <a 
                                                href={`mailto:ventas_web@zapata.com.mx?subject=Solicitud%20de%20Factura%20-%20Pedido%20%23${order.pedido_id}`}
                                                className="font-bold text-[#DF0A22] hover:underline"
                                            >
                                                ventas_web@zapata.com.mx
                                            </a>
                                            <span className="text-gray-300">•</span>
                                            <span className="text-gray-600 font-medium">Tel: 771 236 0125</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 space-y-3">
                                <Link 
                                    href="/categoria/todos" 
                                    className="block w-full py-3 px-4 bg-[#DF0A22] text-white rounded-xl font-bold text-center hover:bg-[#C0091D] transition-all transform hover:-translate-y-0.5 shadow-md hover:shadow-lg"
                                >
                                    Seguir Comprando
                                </Link>
                                
                                <Link 
                                    href={route('orders.index')} 
                                    className="block w-full py-3 px-4 bg-white border-2 border-[#DF0A22] text-[#DF0A22] rounded-xl font-bold text-center hover:bg-red-50 transition-colors"
                                >
                                    Ver Mis Compras
                                </Link>
                            </div>

                        </div>

                    </div>
                </div>

                {selectedProduct && (
                    <ReviewModal
                        isOpen={reviewModalOpen}
                        onClose={() => setReviewModalOpen(false)}
                        product={selectedProduct}
                        pedidoId={order.pedido_id}
                    />
                )}

                {/* Modal de Ticket Digital Compacto Motorcraft */}
                <TicketModal
                    isOpen={isTicketModalOpen}
                    onClose={handleCloseTicketModal}
                    order={order}
                />

                {/* Aviso para aprovechar el Asistente Virtual */}
                {showInvoiceHint && (
                    <div className="fixed bottom-24 right-6 z-40 max-w-sm w-[calc(100vw-2rem)] sm:w-[350px] bg-white border-2 border-[#DF0A22] rounded-2xl shadow-2xl p-4 animate-in slide-in-from-bottom-5 fade-in duration-300">
                        <div className="flex items-start gap-3">
                            <div className="w-10 h-10 rounded-full bg-red-50 text-[#DF0A22] flex items-center justify-center shrink-0 border border-red-100">
                                <Receipt className="w-5 h-5 text-[#DF0A22]" />
                            </div>
                            <div className="flex-1 text-xs">
                                <div className="flex items-center justify-between gap-1 mb-1">
                                    <p className="font-black text-gray-900 text-sm">¿Requieres Factura Fiscal?</p>
                                    <button
                                        type="button"
                                        onClick={() => setShowInvoiceHint(false)}
                                        className="text-gray-400 hover:text-gray-600 p-0.5 rounded-lg transition-colors cursor-pointer"
                                        title="Cerrar aviso"
                                    >
                                        <X className="w-4 h-4" />
                                    </button>
                                </div>
                                <p className="text-gray-600 leading-relaxed mb-3">
                                    Puedes dirigirte a nuestro <strong>Asistente Virtual</strong> (aquí abajo en la esquina) para ponerte en contacto y solicitar tu factura con tu RFC.
                                </p>
                                <button
                                    type="button"
                                    onClick={() => {
                                        window.dispatchEvent(new CustomEvent('open-chatbot'));
                                        setShowInvoiceHint(false);
                                    }}
                                    className="w-full inline-flex items-center justify-center gap-2 text-xs font-bold text-white bg-[#DF0A22] hover:bg-[#C0091D] py-2 px-3 rounded-lg transition-colors shadow-md cursor-pointer"
                                >
                                    <MessageCircle className="w-4 h-4" />
                                    Abrir Asistente Virtual
                                </button>
                            </div>
                        </div>
                    </div>
                )}

            </div>
        </BaseLayout>
    );
}
