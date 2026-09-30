import { Head, Link, useForm } from '@inertiajs/react';
import BaseLayout from '@/Layouts/BaseLayout';
import { useCart } from '@/Contexts/CartContext';
import { ArrowLeft, Plus, MapPin, CheckCircle2 } from 'lucide-react';
import { FormEventHandler, useState, useEffect } from 'react';
import Swal from 'sweetalert2';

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
    const { data, setData, post, processing, errors } = useForm({
        items: JSON.stringify(items.map(i => ({ id: i.id, quantity: i.quantity, price: i.price }))),
        requiere_factura: false,
        rfc: '',
        razon_social: '',
        regimen_fiscal: '',
        uso_cfdi: '',
        codigo_postal_fiscal: '',
    });

    // Form for Pickup
    const { data: pickupData, setData: setPickupData, post: postPickup, processing: processingPickup, errors: errorsPickup } = useForm({
        nombre_contacto: '',
        telefono_contacto: '',
        items: JSON.stringify(items.map(i => ({ id: i.id, quantity: i.quantity, price: i.price }))),
        requiere_factura: false,
        rfc: '',
        razon_social: '',
        regimen_fiscal: '',
        uso_cfdi: '',
        codigo_postal_fiscal: '',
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
        if (data.requiere_factura) {
            if (!/^[A-Z&Ñ]{3,4}\d{6}[A-Z0-9]{3}$/i.test(data.rfc)) {
                Swal.fire({ icon: 'error', title: 'RFC Inválido', text: 'El formato del RFC no es válido.', confirmButtonColor: '#DF0A22' });
                return;
            }
            if (data.codigo_postal_fiscal.length !== 5) {
                Swal.fire({ icon: 'error', title: 'Código Postal Inválido', text: 'El Código Postal debe ser de 5 dígitos.', confirmButtonColor: '#DF0A22' });
                return;
            }
        }
        post(route('checkout.use-address', selectedId));
    };

    const submitPickup: FormEventHandler = (e) => {
        e.preventDefault();
        if (pickupData.requiere_factura) {
            if (!/^[A-Z&Ñ]{3,4}\d{6}[A-Z0-9]{3}$/i.test(pickupData.rfc)) {
                Swal.fire({ icon: 'error', title: 'RFC Inválido', text: 'El formato del RFC no es válido.', confirmButtonColor: '#DF0A22' });
                return;
            }
            if (pickupData.codigo_postal_fiscal.length !== 5) {
                Swal.fire({ icon: 'error', title: 'Código Postal Inválido', text: 'El Código Postal debe ser de 5 dígitos.', confirmButtonColor: '#DF0A22' });
                return;
            }
        }
        postPickup(route('checkout.pickup.save'));
    };

    const renderBillingFields = (formData: any, setFormData: any, formErrors: any) => {
        if (!formData.requiere_factura) return null;

        return (
            <div className="mt-4 p-4 border border-[#DF0A22]/20 rounded-xl bg-gray-50 dark:bg-gray-800/40 space-y-4">
                <h3 className="font-bold text-md text-[#DF0A22] dark:text-[#3b82f6]">Datos de Facturación Fiscal (SAT)</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs font-bold mb-1">RFC *</label>
                        <input
                            type="text"
                            maxLength={13}
                            value={formData.rfc}
                            onChange={e => setFormData('rfc', e.target.value.toUpperCase())}
                            placeholder="RFC (12 o 13 caracteres)"
                            className="w-full h-10 px-3 rounded-lg border border-gray-300 focus:ring-1 focus:ring-[#DF0A22] text-sm uppercase dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                            required
                        />
                        {formErrors.rfc && <div className="text-red-600 text-xs mt-1">{formErrors.rfc}</div>}
                    </div>

                    <div>
                        <label className="block text-xs font-bold mb-1">Código Postal Fiscal *</label>
                        <input
                            type="text"
                            maxLength={5}
                            value={formData.codigo_postal_fiscal}
                            onChange={e => setFormData('codigo_postal_fiscal', e.target.value.replace(/\D/g, ''))}
                            placeholder="C.P. del domicilio fiscal"
                            className="w-full h-10 px-3 rounded-lg border border-gray-300 focus:ring-1 focus:ring-[#DF0A22] text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                            required
                        />
                        {formErrors.codigo_postal_fiscal && <div className="text-red-600 text-xs mt-1">{formErrors.codigo_postal_fiscal}</div>}
                    </div>

                    <div className="md:col-span-2">
                        <label className="block text-xs font-bold mb-1">Razón Social / Nombre Completo Fiscal *</label>
                        <input
                            type="text"
                            value={formData.razon_social}
                            onChange={e => setFormData('razon_social', e.target.value)}
                            placeholder="Razón Social exacta (sin S.A. de C.V.)"
                            className="w-full h-10 px-3 rounded-lg border border-gray-300 focus:ring-1 focus:ring-[#DF0A22] text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                            required
                        />
                        {formErrors.razon_social && <div className="text-red-600 text-xs mt-1">{formErrors.razon_social}</div>}
                    </div>

                    <div>
                        <label className="block text-xs font-bold mb-1">Régimen Fiscal *</label>
                        <select
                            value={formData.regimen_fiscal}
                            onChange={e => setFormData('regimen_fiscal', e.target.value)}
                            className="w-full h-10 px-3 rounded-lg border border-gray-300 focus:ring-1 focus:ring-[#DF0A22] text-sm bg-white cursor-pointer dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                            required
                        >
                            <option value="">Selecciona...</option>
                            <option value="601">601 - General de Ley Personas Morales</option>
                            <option value="603">603 - Personas Morales con Fines no Lucrativos</option>
                            <option value="605">605 - Sueldos y Salarios e Ingresos Asimilados</option>
                            <option value="612">612 - Personas Físicas con Actividades Empresariales</option>
                            <option value="626">626 - Régimen Simplificado de Confianza (RESICO)</option>
                        </select>
                        {formErrors.regimen_fiscal && <div className="text-red-600 text-xs mt-1">{formErrors.regimen_fiscal}</div>}
                    </div>

                    <div>
                        <label className="block text-xs font-bold mb-1">Uso del CFDI *</label>
                        <select
                            value={formData.uso_cfdi}
                            onChange={e => setFormData('uso_cfdi', e.target.value)}
                            className="w-full h-10 px-3 rounded-lg border border-gray-300 focus:ring-1 focus:ring-[#DF0A22] text-sm bg-white cursor-pointer dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                            required
                        >
                            <option value="">Selecciona...</option>
                            <option value="G01">G01 - Adquisición de mercancías</option>
                            <option value="G03">G03 - Gastos en general</option>
                            <option value="D01">D01 - Honorarios médicos, dentales y gastos hospitalarios</option>
                            <option value="S01">S01 - Sin efectos fiscales</option>
                        </select>
                        {formErrors.uso_cfdi && <div className="text-red-600 text-xs mt-1">{formErrors.uso_cfdi}</div>}
                    </div>
                </div>
            </div>
        );
    };

    return (
        <BaseLayout>
            <Head title="Seleccionar Dirección" />

            <div className="min-h-screen bg-gray-50 py-8 text-[#DF0A22]">
                <div className="max-w-2xl mx-auto px-4 sm:px-6">
                    <Link
                        href="/carrito"
                        className="inline-flex items-center gap-2 text-[#DF0A22] hover:text-blue-600 transition-colors mb-6"
                    >
                        <ArrowLeft className="w-5 h-5" />
                        <span className="font-semibold">Volver al carrito</span>
                    </Link>

                    <div className="bg-white rounded-2xl shadow-lg border border-[#DF0A22]/20 overflow-hidden">

                        {/* Tabs Header */}
                        <div className="flex border-b border-gray-200">
                            <button
                                onClick={() => setDeliveryType('delivery')}
                                className={`flex-1 py-4 text-center font-bold text-lg transition-colors ${deliveryType === 'delivery' ? 'bg-[#DF0A22] text-white' : 'bg-gray-50 text-gray-500 hover:text-[#DF0A22]'}`}
                            >
                                Envío a Domicilio
                            </button>
                            <button
                                onClick={() => setDeliveryType('pickup')}
                                className={`flex-1 py-4 text-center font-bold text-lg transition-colors ${deliveryType === 'pickup' ? 'bg-[#DF0A22] text-white' : 'bg-gray-50 text-gray-500 hover:text-[#DF0A22]'}`}
                            >
                                Recoger en Tienda
                            </button>
                        </div>

                        <div className="p-6 sm:p-8">
                            {deliveryType === 'delivery' ? (
                                <>
                                    <div className="flex justify-between items-center mb-6">
                                        <h1 className="text-2xl font-bold text-[#DF0A22]">SELECCIONA DIRECCION DE ENVIO</h1>
                                    </div>

                                    <form onSubmit={submit} className="space-y-6">
                                        <div className="space-y-4">
                                            {addresses.map((addr) => (
                                                <label
                                                    key={addr.direccion_id}
                                                    className={`block relative border-2 rounded-xl p-4 cursor-pointer transition-all ${selectedId === addr.direccion_id
                                                            ? 'border-[#DF0A22] bg-blue-50'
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
                                                        <div className={`mt-1 flex-shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center ${selectedId === addr.direccion_id ? 'border-[#DF0A22]' : 'border-gray-400'
                                                            }`}>
                                                            {selectedId === addr.direccion_id && (
                                                                <div className="w-2.5 h-2.5 rounded-full bg-[#DF0A22]" />
                                                            )}
                                                        </div>
                                                        <div className="flex-1">
                                                            <div className="flex items-center justify-between mb-1">
                                                                <span className="font-bold text-lg">{addr.nombre_contacto}</span>
                                                                <div className="flex items-center gap-3">
                                                                    <span className="text-xs font-bold uppercase px-2 py-0.5 rounded bg-[#DF0A22]/10 text-[#DF0A22]">
                                                                        {addr.tipo_domicilio}
                                                                    </span>
                                                                    <Link
                                                                        href={route('checkout.address.edit', addr.direccion_id)}
                                                                        className="text-gray-400 hover:text-[#DF0A22] p-1 transition-colors z-20"
                                                                        title="Editar dirección"
                                                                        // Stop propagation to prevent selecting the radio when clicking edit
                                                                        onClick={e => e.stopPropagation()}
                                                                    >
                                                                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                                            <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
                                                                            <path d="m15 5 4 4" />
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
                                            className="flex items-center gap-2 text-[#DF0A22] font-bold hover:text-blue-700 transition-colors p-2"
                                        >
                                            <Plus className="w-5 h-5" />
                                            <span>Agregar nueva dirección</span>
                                        </Link>

                                        <div className="mt-4 p-4 border border-gray-200 rounded-xl">
                                            <label className="flex items-center gap-2 font-bold cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={data.requiere_factura}
                                                    onChange={e => setData('requiere_factura', e.target.checked)}
                                                    className="rounded border-gray-300 text-[#DF0A22] focus:ring-[#DF0A22] w-5 h-5 cursor-pointer"
                                                />
                                                <span>¿Requieres Factura Fiscal (SAT)?</span>
                                            </label>
                                            {renderBillingFields(data, setData, errors)}
                                        </div>

                                        <div className="pt-4">
                                            <button
                                                type="submit"
                                                disabled={processing}
                                                className="w-full h-14 bg-[#DF0A22] hover:bg-[#C0091D] transition-colors rounded-xl text-white font-bold text-lg flex items-center justify-center shadow-lg transform active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed"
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
                                        <h2 className="text-xl font-bold mb-2 flex items-center gap-2 text-[#DF0A22]">
                                            <MapPin className="w-6 h-6 text-[#DF0A22]" />
                                            Agencia Ford Zapata Pachuca
                                        </h2>
                                        <p className="text-gray-700 text-sm">
                                            Blvd. Felipe Ángeles 2307, Venta Prieta<br />
                                            42083 Pachuca de Soto, Hgo.<br />
                                            <span className="font-semibold text-[#DF0A22]">Horario:</span> Lunes a Viernes 9:00 - 18:00, Sábados 9:00 - 14:00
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
                                                    className="w-full h-12 px-4 rounded-lg bg-gray-200 border-none focus:ring-2 focus:ring-[#DF0A22]"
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
                                                    className="w-full h-12 px-4 rounded-lg bg-gray-200 border-none focus:ring-2 focus:ring-[#DF0A22]"
                                                />
                                                {errorsPickup.telefono_contacto && <div className="text-red-600 text-sm mt-1">{errorsPickup.telefono_contacto}</div>}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="mt-4 p-4 border border-gray-200 rounded-xl">
                                        <label className="flex items-center gap-2 font-bold cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={pickupData.requiere_factura}
                                                onChange={e => setPickupData('requiere_factura', e.target.checked)}
                                                className="rounded border-gray-300 text-[#DF0A22] focus:ring-[#DF0A22] w-5 h-5 cursor-pointer"
                                            />
                                            <span>¿Requieres Factura Fiscal (SAT)?</span>
                                        </label>
                                        {renderBillingFields(pickupData, setPickupData, errorsPickup)}
                                    </div>

                                    <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 text-sm text-yellow-800">
                                        <strong>Información Importante:</strong><br />
                                        Al finalizar tu compra se generará un <strong>Código de Recolección</strong> único.
                                        Deberás presentar ese código y tu identificación oficial para recibir tus productos.
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={processingPickup}
                                        className="w-full h-14 bg-[#DF0A22] hover:bg-[#C0091D] transition-colors rounded-xl text-white font-bold flex items-center justify-center disabled:opacity-50 text-lg shadow-lg"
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
