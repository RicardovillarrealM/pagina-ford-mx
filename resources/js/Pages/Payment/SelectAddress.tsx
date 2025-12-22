import { Head, Link, useForm } from '@inertiajs/react';
import BaseLayout from '@/Layouts/BaseLayout';
import { useCart } from '@/Contexts/CartContext';
import { ArrowLeft, Plus, MapPin, CheckCircle2 } from 'lucide-react';
import { FormEventHandler, useState, useEffect } from 'react';

interface Address {
    direccion_id: number;
    calle: string;
    numero_interior: string;
    colonia: string;
    municipio: string;
    estado: string;
    codigo_postal: string;
    referencias: string;
    tipo_domicilio: 'residencial' | 'laboral';
    nombre_contacto: string;
    telefono_contacto: string;
}

interface Props {
    addresses: Address[];
}

export default function SelectAddress({ addresses }: Props) {
    const { items } = useCart();
    const [deliveryType, setDeliveryType] = useState<'delivery' | 'pickup'>('delivery');
    
    // Default to the first address (most recent)
    const [selectedId, setSelectedId] = useState<number>(addresses.length > 0 ? addresses[0].direccion_id : 0);

    // Form for Shipping Address Selection
    const { data, setData, post, processing } = useForm({
        items: JSON.stringify(items.map(i => ({ id: i.id, quantity: i.quantity, price: i.price }))),
    });

    // Form for Pickup
    const { data: pickupData, setData: setPickupData, post: postPickup, processing: processingPickup, errors: errorsPickup } = useForm({
        nombre_contacto: '',
        telefono_contacto: '',
        items: JSON.stringify(items.map(i => ({ id: i.id, quantity: i.quantity, price: i.price }))),
    });

    // Ensure items are updated when loaded from Context
    useEffect(() => {
        if (items.length > 0) {
             const jsonItems = JSON.stringify(items.map(i => ({ id: i.id, quantity: i.quantity, price: i.price })));
             setData('items', jsonItems);
             setPickupData('items', jsonItems);
        }
    }, [items]);

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('checkout.use-address', selectedId));
    };

    const submitPickup: FormEventHandler = (e) => {
        e.preventDefault();
        postPickup(route('checkout.pickup.save'));
    };

    return (
        <BaseLayout>
            <Head title="Seleccionar Dirección - Manu Ford" />
            
            <div className="min-h-screen bg-gray-50 py-8 text-[#060357]">
                <div className="max-w-2xl mx-auto px-4 sm:px-6">
                    <Link
                        href="/carrito"
                        className="inline-flex items-center gap-2 text-[#060357] hover:text-blue-600 transition-colors mb-6"
                    >
                        <ArrowLeft className="w-5 h-5" />
                        <span className="font-semibold">Volver al carrito</span>
                    </Link>

                    <div className="bg-white rounded-2xl shadow-lg border border-[#060357]/20 overflow-hidden">
                        
                         {/* Tabs Header */}
                         <div className="flex border-b border-gray-200">
                            <button
                                onClick={() => setDeliveryType('delivery')}
                                className={`flex-1 py-4 text-center font-bold text-lg transition-colors ${deliveryType === 'delivery' ? 'bg-[#060357] text-white' : 'bg-gray-50 text-gray-500 hover:text-[#060357]'}`}
                            >
                                Envío a Domicilio
                            </button>
                            <button
                                onClick={() => setDeliveryType('pickup')}
                                className={`flex-1 py-4 text-center font-bold text-lg transition-colors ${deliveryType === 'pickup' ? 'bg-[#060357] text-white' : 'bg-gray-50 text-gray-500 hover:text-[#060357]'}`}
                            >
                                Recoger en Tienda
                            </button>
                        </div>

                        <div className="p-6 sm:p-8">
                             {deliveryType === 'delivery' ? (
                                <>
                                    <div className="flex justify-between items-center mb-6">
                                        <h1 className="text-2xl font-bold text-[#060357]">SELECCIONA DIRECCION DE ENVIO</h1>
                                    </div>

                                    <form onSubmit={submit} className="space-y-6">
                                        <div className="space-y-4">
                                            {addresses.map((addr) => (
                                                <label 
                                                    key={addr.direccion_id} 
                                                    className={`block relative border-2 rounded-xl p-4 cursor-pointer transition-all ${
                                                        selectedId === addr.direccion_id 
                                                            ? 'border-[#060357] bg-blue-50' 
                                                            : 'border-transparent bg-gray-100 hover:bg-gray-200'
                                                    }`}
                                                >
                                                    <input
                                                        type="radio"
                                                        name="address"
                                                        value={addr.direccion_id}
                                                        checked={selectedId === addr.direccion_id}
                                                        onChange={() => setSelectedId(addr.direccion_id)}
                                                        className="absolute opacity-0 w-0 h-0"
                                                    />
                                                    <div className="flex items-start gap-3 relative z-10">
                                                        <div className={`mt-1 flex-shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                                                            selectedId === addr.direccion_id ? 'border-[#060357]' : 'border-gray-400'
                                                        }`}>
                                                            {selectedId === addr.direccion_id && (
                                                                <div className="w-2.5 h-2.5 rounded-full bg-[#060357]" />
                                                            )}
                                                        </div>
                                                        <div className="flex-1">
                                                            <div className="flex items-center justify-between mb-1">
                                                                <span className="font-bold text-lg">{addr.nombre_contacto}</span>
                                                                <div className="flex items-center gap-3">
                                                                    <span className="text-xs font-bold uppercase px-2 py-0.5 rounded bg-[#060357]/10 text-[#060357]">
                                                                        {addr.tipo_domicilio}
                                                                    </span>
                                                                    <Link
                                                                        href={route('checkout.address.edit', addr.direccion_id)}
                                                                        className="text-gray-400 hover:text-[#060357] p-1 transition-colors z-20"
                                                                        title="Editar dirección"
                                                                        // Stop propagation to prevent selecting the radio when clicking edit
                                                                        onClick={e => e.stopPropagation()} 
                                                                    >
                                                                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                                            <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>
                                                                            <path d="m15 5 4 4"/>
                                                                        </svg>
                                                                    </Link>
                                                                </div>
                                                            </div>
                                                            <p className="text-gray-800">
                                                                {addr.calle} {addr.numero_interior ? `Int. ${addr.numero_interior}` : ''}
                                                            </p>
                                                            <p className="text-gray-600 text-sm">
                                                                {addr.colonia}, {addr.municipio}, {addr.estado}
                                                            </p>
                                                            <p className="text-gray-600 text-sm font-mono mt-1">CP: {addr.codigo_postal}</p>
                                                            <p className="text-gray-600 text-sm mt-1">Tel: {addr.telefono_contacto}</p>
                                                        </div>
                                                    </div>
                                                </label>
                                            ))}
                                        </div>

                                        <Link
                                            href={route('checkout.delivery', { new: 1 })}
                                            className="flex items-center gap-2 text-[#060357] font-bold hover:text-blue-700 transition-colors p-2"
                                        >
                                            <Plus className="w-5 h-5" />
                                            <span>Agregar nueva dirección</span>
                                        </Link>

                                        <div className="pt-4">
                                            <button
                                                type="submit"
                                                disabled={processing}
                                                className="w-full h-14 bg-[#060357] hover:bg-[#0a0449] transition-colors rounded-xl text-white font-bold text-lg flex items-center justify-center shadow-lg transform active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                {processing ? 'Procesando...' : 'Continuar al pago'}
                                            </button>
                                        </div>
                                    </form>
                                </>
                             ) : (
                                // Pickup Form
                                <form onSubmit={submitPickup} className="space-y-6">
                                    <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
                                        <h2 className="text-xl font-bold mb-2 flex items-center gap-2">
                                            <MapPin className="w-6 h-6 text-[#060357]" />
                                            Agencia Ford Zapata
                                        </h2>
                                        <p className="text-gray-700">
                                            Av. Sor Juana Inés de la Cruz 234<br />
                                            Col. Centro, Tlalnepantla, Méx.<br />
                                            Horario: Lunes a Viernes 9:00 - 19:00, Sábados 9:00 - 14:00
                                        </p>
                                    </div>

                                    <div>
                                        <label className="block text-lg font-bold mb-4">¿Quién recogerá el pedido?</label>
                                        <div className="space-y-4">
                                            <div>
                                                <label className="block text-sm font-bold mb-2">Nombre Completo</label>
                                                <input
                                                    type="text"
                                                    value={pickupData.nombre_contacto}
                                                    onChange={e => setPickupData('nombre_contacto', e.target.value)}
                                                    placeholder="Tal como aparece en su identificación oficial (INE)"
                                                    className="w-full h-12 px-4 rounded-lg bg-gray-200 border-none focus:ring-2 focus:ring-[#060357]"
                                                />
                                                {errorsPickup.nombre_contacto && <div className="text-red-600 text-sm mt-1">{errorsPickup.nombre_contacto}</div>}
                                            </div>

                                            <div>
                                                <label className="block text-sm font-bold mb-2">Teléfono de Contacto</label>
                                                <input
                                                    type="text"
                                                    value={pickupData.telefono_contacto}
                                                    onChange={e => setPickupData('telefono_contacto', e.target.value)}
                                                    placeholder="Para notificarte cuando esté listo"
                                                    className="w-full h-12 px-4 rounded-lg bg-gray-200 border-none focus:ring-2 focus:ring-[#060357]"
                                                />
                                                {errorsPickup.telefono_contacto && <div className="text-red-600 text-sm mt-1">{errorsPickup.telefono_contacto}</div>}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 text-sm text-yellow-800">
                                        <strong>Información Importante:</strong><br />
                                        Al finalizar tu compra se generará un <strong>Código de Recolección</strong> único.
                                        Deberás presentar ese código y tu identificación oficial para recibir tus productos.
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={processingPickup}
                                        className="w-full h-14 bg-[#060357] hover:bg-[#0a0449] transition-colors rounded-xl text-white font-bold flex items-center justify-center disabled:opacity-50 text-lg shadow-lg"
                                    >
                                        {processingPickup ? 'Procesando...' : 'Confirmar Recolección y Continuar'}
                                    </button>
                                </form>
                             )}
                        </div>
                    </div>
                </div>
            </div>
        </BaseLayout>
    );
}
