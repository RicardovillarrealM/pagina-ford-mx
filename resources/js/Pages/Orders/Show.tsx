import { useState } from 'react';
import React from 'react';
import BaseLayout from '@/Layouts/BaseLayout';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, MapPin, Phone, User, Calendar, CreditCard, ShoppingBag, Truck, FileText, Star } from 'lucide-react';
import ReviewModal from '@/Components/ReviewModal';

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
            imagen_url: string;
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

export default function Show({ order }: Props) {
    const [reviewModalOpen, setReviewModalOpen] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState<{producto_id: number, nombre: string, imagen_url: string} | null>(null);

    const openReviewModal = (product: {producto_id: number, nombre: string, imagen_url: string}) => {
        setSelectedProduct(product);
        setReviewModalOpen(true);
    };

    const statusLabel = 
        order.estado === 'pagado' ? 'PAGADO' : 
        order.estado === 'enviado' ? 'EN CAMINO' :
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

    // Estimated Delivery: +3 to +5 business days from creation
    const createdDate = new Date(order.created_at);
    const estimatedMin = new Date(createdDate);
    estimatedMin.setDate(createdDate.getDate() + 3);
    const estimatedMax = new Date(createdDate);
    estimatedMax.setDate(createdDate.getDate() + 5);
    
    const deliveryOptions = { weekday: 'long', day: 'numeric', month: 'long' } as const;
    const estimatedString = `${estimatedMin.toLocaleDateString('es-MX', deliveryOptions)} - ${estimatedMax.toLocaleDateString('es-MX', deliveryOptions)}`;

    const contactName = order.delivery_type === 'pickup' 
        ? order.pickup_data?.nombre_contacto ?? order.user?.name 
        : order.direccion?.nombre_contacto ?? order.user?.name;

    const canReview = ['entregado', 'completado', 'pagado'].includes(order.estado.toLowerCase());

    return (
        <BaseLayout>
            <Head title={`Pedido #${order.pedido_id} - Detalle`} />

            <div className="min-h-screen bg-gray-50 py-8 text-[#060357]">
                <div className="max-w-5xl mx-auto px-4 sm:px-6">
                    
                    {/* Breadcrumb / Back */}
                    <Link href={route('orders.index')} className="inline-flex items-center gap-2 text-gray-500 hover:text-[#060357] mb-6 transition-colors font-medium">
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
                                    {order.detalles.map(item => (
                                        <div key={item.detalle_id} className="flex gap-4 items-start group">
                                            <div className="w-20 h-20 bg-gray-50 rounded-lg flex-shrink-0 border border-gray-100 flex items-center justify-center p-2">
                                                 {item.producto.imagen_url ? (
                                                     <img src={`/storage/${item.producto.imagen_url}`} alt={item.producto.nombre} className="max-w-full max-h-full object-contain mix-blend-multiply" />
                                                 ) : (
                                                     <ShoppingBag className="w-8 h-8 text-gray-300" /> 
                                                 )}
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
                                                    <p className="text-[#060357] font-bold">${Number(item.precio_unitario).toLocaleString('es-MX')}</p>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Delivery Info Card */}
                            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                                <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                                    <Truck className="w-5 h-5 text-blue-600" />
                                    {order.delivery_type === 'pickup' ? 'Información de Entrega (Recoger en Tienda)' : 'Información de Envío'}
                                </h2>
                                
                                <div className="bg-blue-50 rounded-xl p-5 border border-blue-100 mb-6">
                                    <h3 className="text-sm font-bold text-blue-800 uppercase tracking-wide mb-1">
                                        Fecha Estimada de Entrega
                                    </h3>
                                    <p className="text-lg font-medium text-blue-900 capitalize">
                                        {estimatedString}
                                    </p>
                                </div>

                                {order.delivery_type === 'pickup' ? (
                                    <div className="space-y-4">
                                        {order.pickup_token && (
                                            <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 text-center">
                                                <p className="text-xs text-gray-500 uppercase tracking-wider font-bold mb-1">Tu Código de Recolección</p>
                                                <p className="text-3xl font-mono font-black text-[#060357] tracking-widest">{order.pickup_token}</p>
                                            </div>
                                        )}
                                        <div className="flex items-start gap-4 p-4 rounded-xl bg-gray-50">
                                            <MapPin className="w-6 h-6 text-[#060357] mt-1 flex-shrink-0" />
                                            <div>
                                                <p className="font-bold text-lg">Agencia Ford Zapata</p>
                                                <p className="text-gray-600">Av. Sor Juana Inés de la Cruz 234</p>
                                                <p className="text-gray-600">Tlalnepantla, Estado de México</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3 text-sm text-gray-600 px-4">
                                            <User className="w-4 h-4" />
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
                                    <span className="font-black text-2xl text-[#060357]">${Number(order.total).toLocaleString('es-MX', {minimumFractionDigits: 2})}</span>
                                </div>

                                {/* Download Buttons */}
                                <div className="mt-6 flex flex-col gap-3">
                                    {order.invoice_url && (
                                        <a href={order.invoice_url} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-lg border border-gray-300 hover:bg-gray-50 text-sm font-bold text-gray-700 transition-colors">
                                            <FileText className="w-4 h-4" />
                                            Descargar Factura
                                        </a>
                                    )}
                                    {order.receipt_url && (
                                        <a href={order.receipt_url} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-lg border border-gray-300 hover:bg-gray-50 text-sm font-bold text-gray-700 transition-colors">
                                            <CreditCard className="w-4 h-4" />
                                            Descargar Recibo
                                        </a>
                                    )}
                                    {!order.invoice_url && !order.receipt_url && (
                                        <p className="text-xs text-center text-gray-400 mt-2">Los recibos estarán disponibles una vez procesado el pago completo.</p>
                                    )}
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 space-y-3">
                                <Link 
                                    href="/categoria/todos" 
                                    className="block w-full py-3 px-4 bg-[#060357] text-white rounded-xl font-bold text-center hover:bg-[#0a0449] transition-all transform hover:-translate-y-0.5 shadow-md hover:shadow-lg"
                                >
                                    Seguir Comprando
                                </Link>
                                
                                <Link 
                                    href={route('orders.index')} 
                                    className="block w-full py-3 px-4 bg-white border-2 border-[#060357] text-[#060357] rounded-xl font-bold text-center hover:bg-blue-50 transition-colors"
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

            </div>
        </BaseLayout>
    );
}
