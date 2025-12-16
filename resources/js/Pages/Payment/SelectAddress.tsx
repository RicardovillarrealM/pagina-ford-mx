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
    
    // Default to the first address (most recent)
    const [selectedId, setSelectedId] = useState<number>(addresses.length > 0 ? addresses[0].direccion_id : 0);

    const { data, setData, post, processing } = useForm({
        items: JSON.stringify(items.map(i => ({ id: i.id, quantity: i.quantity, price: i.price }))),
    });

    // Ensure items are updated when loaded from Context
    // Using useEffect to react to 'items' changes
    useEffect(() => {
        if (items.length > 0) {
             setData('items', JSON.stringify(items.map(i => ({ id: i.id, quantity: i.quantity, price: i.price }))));
        }
    }, [items]);



    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('checkout.use-address', selectedId));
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

                    <div className="bg-white rounded-2xl shadow-lg border border-[#060357]/20 p-6 sm:p-8">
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
                    </div>
                </div>
            </div>
        </BaseLayout>
    );
}
