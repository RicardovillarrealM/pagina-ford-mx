import React, { useRef } from 'react';
import { X, Printer, CheckCircle2, MapPin, Phone, User, Package, Receipt } from 'lucide-react';

interface OrderDetail {
    detalle_id: number;
    cantidad: number;
    precio_unitario: string;
    producto: {
        producto_id: number;
        nombre: string;
        imagen_url?: string;
    };
}

interface TicketModalProps {
    isOpen: boolean;
    onClose: () => void;
    order: {
        pedido_id: number;
        total: string;
        estado: string;
        created_at: string;
        delivery_type: 'delivery' | 'pickup';
        pickup_token?: string;
        pickup_data?: {
            nombre_contacto: string;
            telefono_contacto: string;
        };
        direccion?: {
            calle: string;
            numero_interior?: string;
            colonia?: string;
            municipio?: string;
            estado?: string;
            codigo_postal?: string;
            nombre_contacto?: string;
            telefono_contacto?: string;
        };
        detalles: OrderDetail[];
        user?: {
            name: string;
            email: string;
        };
    };
}

export default function TicketModal({ isOpen, onClose, order }: TicketModalProps) {
    const ticketRef = useRef<HTMLDivElement>(null);

    if (!isOpen) return null;

    const subtotal = order.detalles.reduce((acc, item) => acc + (Number(item.precio_unitario) * item.cantidad), 0);
    const dateFormatted = new Date(order.created_at).toLocaleDateString('es-MX', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });

    const clientName = order.delivery_type === 'pickup'
        ? order.pickup_data?.nombre_contacto ?? order.user?.name ?? 'Cliente'
        : order.direccion?.nombre_contacto ?? order.user?.name ?? 'Cliente';

    const clientPhone = order.delivery_type === 'pickup'
        ? order.pickup_data?.telefono_contacto
        : order.direccion?.telefono_contacto;

    const handlePrint = () => {
        window.print();
    };

    return (
        <div 
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
            onClick={onClose}
        >
            {/* Print Stylesheet only applied during print */}
            <style>{`
                @media print {
                    body * {
                        visibility: hidden;
                    }
                    #motorcraft-ticket, #motorcraft-ticket * {
                        visibility: visible;
                    }
                    #motorcraft-ticket {
                        position: absolute;
                        left: 0;
                        top: 0;
                        width: 80mm !important;
                        max-width: 80mm !important;
                        margin: 0 auto;
                        box-shadow: none !important;
                        border: none !important;
                        padding: 8mm !important;
                    }
                    .no-print {
                        display: none !important;
                    }
                }
            `}</style>

            <div 
                className="relative bg-white rounded-2xl shadow-2xl max-w-sm w-full overflow-hidden flex flex-col max-h-[92vh] animate-in zoom-in-95 duration-200"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Modal Top Actions */}
                <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 bg-gray-50 no-print">
                    <span className="text-xs font-bold uppercase tracking-wider text-gray-500 flex items-center gap-1.5">
                        <Receipt className="w-4 h-4 text-[#DF0A22]" /> Comprobante Digital
                    </span>
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={handlePrint}
                            className="p-1.5 text-gray-600 hover:text-[#DF0A22] hover:bg-gray-200/60 rounded-lg transition-colors flex items-center gap-1 text-xs font-bold"
                            title="Imprimir ticket"
                        >
                            <Printer className="w-4 h-4" />
                            <span className="hidden sm:inline">Imprimir</span>
                        </button>
                        <button
                            type="button"
                            onClick={onClose}
                            className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-200/60 rounded-lg transition-colors"
                            title="Cerrar ticket"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                {/* Printable Ticket Content */}
                <div 
                    id="motorcraft-ticket" 
                    ref={ticketRef} 
                    className="p-6 overflow-y-auto font-sans text-gray-800 bg-white"
                >
                    {/* Brand Header */}
                    <div className="text-center pb-4 border-b-2 border-dashed border-gray-200">
                        <div className="flex justify-center mb-2">
                            <img 
                                src="/motorcraft-vector-logo.png" 
                                alt="Motorcraft" 
                                className="h-9 object-contain"
                            />
                        </div>
                        <p className="text-[11px] font-black tracking-widest text-[#DF0A22] uppercase">
                            Refacciones Originales
                        </p>
                        <p className="text-[11px] text-gray-500 font-medium">
                            Ford Zapata Pachuca
                        </p>
                        <p className="text-[10px] text-gray-400 mt-0.5">
                            Blvd. Felipe Ángeles 2307 · Pachuca, Hgo.
                        </p>
                    </div>

                    {/* Order Details Badge */}
                    <div className="py-3 border-b border-dashed border-gray-200 text-xs flex items-center justify-between">
                        <div>
                            <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">No. Pedido</span>
                            <span className="font-mono font-black text-sm text-gray-900">#{order.pedido_id}</span>
                        </div>
                        <div className="text-right">
                            <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Fecha</span>
                            <span className="text-[11px] font-medium text-gray-700">{dateFormatted}</span>
                        </div>
                    </div>

                    <div className="py-2.5 flex items-center justify-between border-b border-dashed border-gray-200 text-xs">
                        <span className="text-gray-500 font-medium">Estado del pago:</span>
                        <span className="inline-flex items-center gap-1 font-bold text-green-700 bg-green-50 px-2 py-0.5 rounded-full text-[11px] uppercase border border-green-200">
                            <CheckCircle2 className="w-3.5 h-3.5 text-green-600" />
                            Pagado
                        </span>
                    </div>

                    {/* Customer & Delivery */}
                    <div className="py-3 border-b border-dashed border-gray-200 text-xs space-y-1">
                        <div className="flex justify-between text-gray-600">
                            <span className="text-gray-400 font-bold uppercase text-[10px]">Cliente:</span>
                            <span className="font-semibold text-gray-900 text-right">{clientName}</span>
                        </div>
                        {clientPhone && (
                            <div className="flex justify-between text-gray-600">
                                <span className="text-gray-400 font-bold uppercase text-[10px]">Teléfono:</span>
                                <span className="text-gray-700">{clientPhone}</span>
                            </div>
                        )}
                        <div className="mt-2 pt-2 border-t border-gray-100">
                            {order.delivery_type === 'pickup' ? (
                                <div className="bg-red-50/50 p-2.5 rounded-lg border border-red-100 text-center">
                                    <span className="text-[10px] uppercase font-bold text-[#DF0A22] block">
                                        Recoger en Sucursal
                                    </span>
                                    {order.pickup_token && (
                                        <div className="my-1">
                                            <span className="text-[9px] text-gray-500 block uppercase font-bold">Código de Entrega</span>
                                            <span className="font-mono text-lg font-black tracking-widest text-[#DF0A22]">
                                                {order.pickup_token}
                                            </span>
                                        </div>
                                    )}
                                    <p className="text-[10px] text-gray-600">
                                        Ford Zapata Pachuca · Muestra tu código e INE
                                    </p>
                                </div>
                            ) : (
                                <div>
                                    <span className="text-[10px] text-gray-400 font-bold uppercase block mb-0.5">
                                        Envío a Domicilio:
                                    </span>
                                    <p className="text-[11px] text-gray-700 leading-tight">
                                        {order.direccion?.calle} {order.direccion?.numero_interior ? `Int ${order.direccion.numero_interior}` : ''}, {order.direccion?.colonia}, {order.direccion?.municipio}, CP {order.direccion?.codigo_postal}
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Products List */}
                    <div className="py-3 border-b-2 border-dashed border-gray-200">
                        <div className="text-[10px] font-black uppercase tracking-wider text-gray-400 flex justify-between mb-2">
                            <span>Cant / Refacción Motorcraft</span>
                            <span>Importe</span>
                        </div>
                        <div className="space-y-2 text-xs">
                            {order.detalles.map((det) => (
                                <div key={det.detalle_id} className="flex justify-between items-start gap-2">
                                    <div className="flex-1">
                                        <p className="font-bold text-gray-900 leading-tight">
                                            <span className="text-[#DF0A22] mr-1">{det.cantidad}x</span>
                                            {det.producto.nombre}
                                        </p>
                                        <p className="text-[10px] text-gray-400 font-mono mt-0.5">
                                            ${Number(det.precio_unitario).toLocaleString('es-MX', { minimumFractionDigits: 2 })} c/u
                                        </p>
                                    </div>
                                    <span className="font-bold text-gray-900 shrink-0">
                                        ${(det.cantidad * Number(det.precio_unitario)).toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Financial Summary */}
                    <div className="py-3 border-b-2 border-dashed border-gray-200 text-xs space-y-1.5">
                        <div className="flex justify-between text-gray-600">
                            <span>Subtotal</span>
                            <span>${subtotal.toLocaleString('es-MX', { minimumFractionDigits: 2 })}</span>
                        </div>
                        <div className="flex justify-between text-gray-600">
                            <span>Envío</span>
                            <span className="text-green-600 font-bold">Gratis</span>
                        </div>
                        <div className="pt-2 flex justify-between items-baseline border-t border-gray-100">
                            <span className="font-black text-sm uppercase tracking-wide text-gray-900">Total</span>
                            <span className="font-black text-xl text-[#DF0A22]">
                                ${Number(order.total).toLocaleString('es-MX', { minimumFractionDigits: 2 })} <span className="text-xs text-gray-500 font-normal">MXN</span>
                            </span>
                        </div>
                    </div>

                    {/* Barcode & Footer note */}
                    <div className="pt-4 text-center space-y-2">
                        {/* Visual Barcode */}
                        <div className="flex justify-center items-center py-1 font-mono tracking-[0.25em] text-gray-400 text-xs select-none">
                            ||||| | |||| ||| |||| | |||||
                        </div>
                        <p className="text-[10px] font-mono text-gray-400">
                            REF: {order.pedido_id}-MTRCFT
                        </p>

                        <div className="pt-2 border-t border-gray-100 text-[10px] text-gray-500 leading-tight">
                            <p className="font-bold text-gray-700">Comprobante de compra en línea</p>
                            <p className="mt-0.5 text-gray-400">
                                Atención: ventas_web@zapata.com.mx · 771 236 0125
                            </p>
                        </div>
                    </div>
                </div>

                {/* Modal Bottom Actions */}
                <div className="p-4 bg-gray-50 border-t border-gray-100 flex gap-2 no-print">
                    <button
                        type="button"
                        onClick={handlePrint}
                        className="flex-1 py-2.5 px-3 bg-[#DF0A22] hover:bg-[#C0091D] text-white rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-colors shadow-sm"
                    >
                        <Printer className="w-4 h-4" />
                        Imprimir / Guardar
                    </button>
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-4 py-2.5 bg-white border border-gray-200 hover:bg-gray-100 text-gray-700 rounded-xl font-bold text-xs transition-colors"
                    >
                        Cerrar
                    </button>
                </div>
            </div>
        </div>
    );
}
