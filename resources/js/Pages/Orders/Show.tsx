import React from 'react';
import BaseLayout from '@/Layouts/BaseLayout';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, MapPin, Phone, User, Calendar, CreditCard } from 'lucide-react';

interface Order {
    pedido_id: number;
    total: string;
    estado: string;
    created_at: string;
    stripe_charge_id: string;
    invoice_url?: string;
    receipt_url?: string;
    direccion: {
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
            nombre: string;
            imagen_url: string; // Assuming this exists, based on other components
        }
    }>;
}

interface Props {
    order: Order;
}

export default function Show({ order }: Props) {
    const statusLabel = 
        order.estado === 'pagado' ? 'ACTIVO' : 
        order.estado === 'enviado' ? 'EN CAMINO' :
        order.estado.toUpperCase();

    const statusColor = 
        order.estado === 'pendiente' ? 'bg-yellow-100 text-yellow-800' :
        order.estado === 'pagado' ? 'bg-blue-100 text-blue-800' :
        order.estado === 'enviado' ? 'bg-purple-100 text-purple-800' :
        order.estado === 'entregado' ? 'bg-green-100 text-green-800' :
        'bg-gray-100 text-gray-800';

    return (
        <BaseLayout>
            <Head title={`Pedido #${order.pedido_id} - Manu Ford`} />

            <div className="min-h-screen bg-gray-50 py-8 text-[#060357]">
                <div className="max-w-4xl mx-auto px-4 sm:px-6">
                    
                    <Link href={route('orders.index')} className="inline-flex items-center gap-2 text-gray-500 hover:text-[#060357] mb-6 transition-colors">
                        <ArrowLeft className="w-5 h-5" />
                        <span className="font-bold">Volver a mis compras</span>
                    </Link>

                    <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
                        
                        {/* Header */}
                        <div className="p-6 sm:p-8 border-b border-gray-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                            <div>
                                <h1 className="text-2xl font-bold">Pedido #{order.pedido_id}</h1>
                                <p className="text-gray-500 flex items-center gap-2 mt-1">
                                    <Calendar className="w-4 h-4" />
                                    {new Date(order.created_at).toLocaleDateString()} {new Date(order.created_at).toLocaleTimeString()}
                                </p>
                            </div>
                            <div className="flex flex-col sm:flex-row gap-3 items-end sm:items-center">
                                {order.invoice_url && (
                                    <a 
                                        href={order.invoice_url} 
                                        target="_blank" 
                                        rel="noopener noreferrer"
                                        className="px-4 py-2 text-sm font-semibold text-[#060357] bg-white border border-[#060357] rounded-lg hover:bg-gray-50 flex items-center gap-2"
                                    >
                                        <CreditCard className="w-4 h-4" />
                                        Factura
                                    </a>
                                )}
                                {order.receipt_url && (
                                    <a 
                                        href={order.receipt_url} 
                                        target="_blank" 
                                        rel="noopener noreferrer"
                                        className="px-4 py-2 text-sm font-semibold text-[#060357] bg-white border border-[#060357] rounded-lg hover:bg-gray-50 flex items-center gap-2"
                                    >
                                        <CreditCard className="w-4 h-4" />
                                        Recibo
                                    </a>
                                )}
                                <span className={`px-4 py-1.5 rounded-full text-sm font-bold tracking-wide ${statusColor}`}>
                                    {statusLabel}
                                </span>
                            </div>
                        </div>

                        <div className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-3 gap-8">
                            
                            {/* Items List */}
                            <div className="md:col-span-2 space-y-6">
                                <h2 className="text-xl font-bold mb-4">Productos</h2>
                                <div className="space-y-4">
                                    {order.detalles.map(item => (
                                        <div key={item.detalle_id} className="flex gap-4 p-4 rounded-xl bg-gray-50 border border-gray-100">
                                            <div className="w-20 h-20 bg-white rounded-lg flex items-center justify-center p-2 border border-gray-200">
                                                 {/* Placeholder image logic, using backend data if available */}
                                                 {item.producto.imagen_url ? (
                                                     <img src={`/storage/${item.producto.imagen_url}`} alt={item.producto.nombre} className="max-w-full max-h-full object-contain" />
                                                 ) : (
                                                     <Package className="w-8 h-8 text-gray-300" /> 
                                                 )}
                                            </div>
                                            <div className="flex-1">
                                                <h3 className="font-bold text-lg leading-tight mb-1">{item.producto.nombre}</h3>
                                                <p className="text-gray-600 text-sm">Cantidad: {item.cantidad}</p>
                                                <p className="text-[#060357] font-bold mt-1">${Number(item.precio_unitario).toLocaleString('es-MX')}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Sidebar Info */}
                            <div className="space-y-8">
                                
                                {/* Summary */}
                                <div>
                                    <h2 className="text-xl font-bold mb-4">Resumen</h2>
                                    <div className="bg-gray-50 rounded-xl p-6 border border-gray-100 space-y-3">
                                        <div className="flex justify-between text-gray-600">
                                            <span>Subtotal</span>
                                            {/* Assuming tax included or simple sum */}
                                            <span>${Number(order.total).toLocaleString('es-MX')}</span>
                                        </div>
                                        <div className="flex justify-between text-gray-600">
                                            <span>Envío</span>
                                            <span className="text-green-600 font-bold">Gratis</span>
                                        </div>
                                        <div className="border-t border-gray-200 pt-3 flex justify-between font-bold text-xl text-[#060357]">
                                            <span>Total</span>
                                            <span>${Number(order.total).toLocaleString('es-MX')}</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Delivery Address */}
                                <div>
                                    <h2 className="text-xl font-bold mb-4">Dirección de Entrega</h2>
                                    <div className="space-y-3 text-gray-600 bg-gray-50 p-6 rounded-xl border border-gray-100 text-sm">
                                        <div className="flex items-start gap-3">
                                            <User className="w-5 h-5 mt-0.5 text-[#060357]" />
                                            <span className="font-bold">{order.direccion.nombre_contacto}</span>
                                        </div>
                                         <div className="flex items-start gap-3">
                                            <MapPin className="w-5 h-5 mt-0.5 text-[#060357]" />
                                            <div className="flex-1">
                                                <p>{order.direccion.calle} {order.direccion.numero_interior ? `Int ${order.direccion.numero_interior}` : ''}</p>
                                                <p>{order.direccion.colonia}</p>
                                                <p>{order.direccion.municipio}, {order.direccion.estado}</p>
                                                <p>CP {order.direccion.codigo_postal}</p>
                                                {order.direccion.referencias && (
                                                    <p className="mt-2 text-xs italic bg-white p-2 rounded border border-gray-200">"{order.direccion.referencias}"</p>
                                                )}
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <Phone className="w-5 h-5 text-[#060357]" />
                                            <span>{order.direccion.telefono_contacto}</span>
                                        </div>
                                    </div>
                                </div>

                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </BaseLayout>
    );
}

function Package(props: any) {
    return (
      <svg
        {...props}
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="m7.5 4.27 9 5.15" />
        <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
        <path d="m3.3 7 8.7 5.0 9-5" />
        <path d="M12 22v-10" />
      </svg>
    )
  }
