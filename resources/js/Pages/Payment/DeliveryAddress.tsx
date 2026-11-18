import { Head, useForm, Link } from '@inertiajs/react';
import BaseLayout from '@/Layouts/BaseLayout';
import { useCart } from '@/Contexts/CartContext';
import { MapPin, ArrowLeft, Loader2 } from 'lucide-react';
import { FormEventHandler, useEffect, useState } from 'react';
import axios from 'axios';


interface Address {
    direccion_id: number;
    calle: string;
    numero_interior: string;
    colonia: string;
    municipio: string;
    estado: string;
    ciudad: string;
    codigo_postal: string;
    referencias: string;
    tipo_domicilio: 'residencial' | 'laboral';
    nombre_contacto: string;
    telefono_contacto: string;
}

interface Props {
    initialAddress?: Address;
    hasSavedAddresses?: boolean;
    isEditing?: boolean;
}

export default function DeliveryAddress({ initialAddress, hasSavedAddresses = false, isEditing = false }: Props) {
    const { items } = useCart();
    const [loadingLocation, setLoadingLocation] = useState(false);
    const [deliveryType, setDeliveryType] = useState<'delivery' | 'pickup'>('delivery');

    // Form for Shipping Address
    const { data, setData, post, put, processing, errors, setError, clearErrors, transform } = useForm({
        calle: initialAddress?.calle || '',
        numero_interior: initialAddress?.numero_interior || '',
        colonia: initialAddress?.colonia || '',
        municipio: initialAddress?.municipio || '',
        estado: initialAddress?.estado || '',
        codigo_postal: initialAddress?.codigo_postal || '',
        referencias: initialAddress?.referencias || '',
        tipo_domicilio: initialAddress?.tipo_domicilio || 'residencial',
        nombre_contacto: initialAddress?.nombre_contacto || '',
        telefono_contacto: initialAddress?.telefono_contacto || '',
        items: JSON.stringify(items.map(i => ({ id: i.id, quantity: i.quantity, price: i.price }))),
    });

    // Form for Pickup
    const { data: pickupData, setData: setPickupData, post: postPickup, processing: processingPickup, errors: errorsPickup } = useForm({
        nombre_contacto: '',
        telefono_contacto: '',
        items: JSON.stringify(items.map(i => ({ id: i.id, quantity: i.quantity, price: i.price }))),
    });


    // Ensure we always send the latest items from context
    useEffect(() => {
        const jsonItems = JSON.stringify(items.map(i => ({ id: i.id, quantity: i.quantity, price: i.price })));
        transform((data) => ({
            ...data,
            items: jsonItems
        }));
        setPickupData('items', jsonItems);
    }, [items]);

    // ... (Postal Code Logic for Delivery - Keeping existing logic)
    const [colonias, setColonias] = useState<string[]>([]);
    const [loadingCP, setLoadingCP] = useState(false);
    const [manualColonia, setManualColonia] = useState(false);
    const [statesList, setStatesList] = useState<string[]>([]);
    const [munisList, setMunisList] = useState<string[]>([]);
    const [fullColoniasData, setFullColoniasData] = useState<{ nombre: string, cp: string }[]>([]);
    const [loadingStates, setLoadingStates] = useState(false);
    const [loadingMunis, setLoadingMunis] = useState(false);

    useEffect(() => {
        if (initialAddress && initialAddress.colonia) {
            setColonias([initialAddress.colonia]);
        }
        setLoadingStates(true);
        axios.get(route('postal.states'))
            .then(res => setStatesList(res.data))
            .catch(e => console.error('Error loading states:', e))
            .finally(() => setLoadingStates(false));
    }, []);

    useEffect(() => {
        if (!data.codigo_postal || data.codigo_postal.length !== 5) return;

        if (!(isEditing && data.codigo_postal === initialAddress?.codigo_postal)) {
            clearErrors('codigo_postal');
        }

        const timeoutId = window.setTimeout(async () => {
            setLoadingCP(true);
            try {
                const response = await axios.get(`/api/postal-codes/${encodeURIComponent(data.codigo_postal)}`);
                const { estado, municipio, colonias } = response.data;
                const cpColoniaNames = colonias.map((c: any) => c.nombre);

                setFullColoniasData(colonias);
                setColonias(cpColoniaNames);
                setManualColonia(cpColoniaNames.length === 0);
                setLoadingMunis(true);

                const municipalitiesResponse = await axios.get(`/api/states/${encodeURIComponent(estado)}/municipalities`);
                setMunisList(municipalitiesResponse.data);

                setData(prev => {
                    const coloniaValida = cpColoniaNames.includes(prev.colonia);
                    const nuevaColonia = coloniaValida
                        ? prev.colonia
                        : (cpColoniaNames.length === 1 ? cpColoniaNames[0] : '');

                    return {
                        ...prev,
                        estado,
                        municipio,
                        colonia: nuevaColonia
                    };
                });
            } catch (error: any) {
                setColonias([]);
                setMunisList([]);
                setManualColonia(true);
                if (error.response?.status === 404) {
                    setError('codigo_postal', 'Código postal no válido o no encontrado.');
                } else {
                    setError('codigo_postal', 'Error al verificar el código postal.');
                }
            } finally {
                setLoadingMunis(false);
                setLoadingCP(false);
            }
        }, 350);

        return () => window.clearTimeout(timeoutId);
    }, [data.codigo_postal]);

    const handleStateChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const newState = e.target.value;
        setData(prev => ({
            ...prev,
            estado: newState,
            municipio: '',
            colonia: '',
            codigo_postal: ''
        }));
        setMunisList([]);
        setColonias([]);

        if (newState) {
            setLoadingMunis(true);
            axios.get(route('postal.municipalities', newState))
                .then(res => setMunisList(res.data))
                .finally(() => setLoadingMunis(false));
        }
    };

    const handleMuniChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const newMuni = e.target.value;
        setData(prev => ({ ...prev, municipio: newMuni, colonia: '', codigo_postal: '' }));

        if (newMuni && data.estado) {
            setLoadingCP(true);
            axios.get(route('postal.colonias-by-muni', { state: data.estado, municipality: newMuni }))
                .then(res => {
                    const { colonias } = res.data;
                    setFullColoniasData(colonias);
                    setColonias(colonias.map((c: any) => c.nombre));

                    if (colonias.length === 1) {
                        setData(prev => ({
                            ...prev,
                            municipio: newMuni,
                            colonia: colonias[0].nombre,
                            codigo_postal: colonias[0].cp
                        }));
                    } else {
                        setData(prev => ({ ...prev, municipio: newMuni }));
                    }
                })
                .finally(() => setLoadingCP(false));
        }
    };

    const handleColoniaChange = (e: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>) => {
        const val = e.target.value;
        if (val === 'OTRA_NO_LISTADA') {
            setManualColonia(true);
            setData('colonia', '');
            return;
        }
        let newCP = data.codigo_postal;
        const match = fullColoniasData.find(c => c.nombre === val);
        if (match) newCP = match.cp;
        setData(prev => ({ ...prev, colonia: val, codigo_postal: newCP }));
    };


    const handleUseLocation = async () => {
        if (!navigator.geolocation) { alert('Geolocalización no soportada'); return; }
        setLoadingLocation(true);
        navigator.geolocation.getCurrentPosition(
            async (position) => {
                try {
                    const { latitude, longitude } = position.coords;
                    const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&addressdetails=1`, {
                        headers: { 'User-Agent': 'FordZapataWeb/1.0' }
                    });
                    const geoData = await response.json();
                    if (geoData && geoData.address) {
                        const addr = geoData.address;
                        const detectedCP = addr.postcode ? addr.postcode.replace(/\D/g, '').slice(0, 5) : '';

                        if (detectedCP) {
                            const postalResponse = await axios.get(`/api/postal-codes/${encodeURIComponent(detectedCP)}`);
                            const { estado, municipio, colonias } = postalResponse.data;
                            const cpColoniaNames = colonias.map((c: any) => c.nombre);
                            const municipalitiesResponse = await axios.get(`/api/states/${encodeURIComponent(estado)}/municipalities`);

                            setFullColoniasData(colonias);
                            setColonias(cpColoniaNames);
                            setMunisList(municipalitiesResponse.data);
                            setManualColonia(cpColoniaNames.length === 0);

                            const detectedColonia = addr.neighbourhood || addr.suburb || addr.quarter;
                            setData(prev => ({
                                ...prev,
                                codigo_postal: detectedCP,
                                calle: addr.road || prev.calle,
                                numero_interior: addr.house_number || prev.numero_interior,
                                estado,
                                municipio,
                                colonia: cpColoniaNames.includes(detectedColonia) ? detectedColonia : (cpColoniaNames.length === 1 ? cpColoniaNames[0] : ''),
                            }));
                        } else {
                            setData(prev => ({
                                ...prev,
                                calle: addr.road || prev.calle,
                                numero_interior: addr.house_number || prev.numero_interior,
                                estado: addr.state || prev.estado,
                                municipio: addr.city || addr.town || addr.municipality || prev.municipio,
                                colonia: addr.neighbourhood || addr.suburb || prev.colonia,
                            }));
                        }
                    }
                } catch (error) {
                    console.error(error);
                    alert('No se pudo obtener la dirección automáticamente.');
                } finally {
                    setLoadingLocation(false);
                }
            },
            (error) => {
                setLoadingLocation(false);
                if (window.location.protocol !== 'https:' && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
                    alert("Error al obtener ubicación: La geolocalización requiere una conexión segura (HTTPS) para funcionar en dominios como '" + window.location.hostname + "'. Por favor, escribe tu dirección manualmente.");
                } else {
                    alert("No se pudo obtener la ubicación. Permite el permiso de ubicación en el navegador o escribe tu dirección manualmente.");
                }
            },
            {
                enableHighAccuracy: false,
                timeout: 15000,
                maximumAge: 300000
            }
        );
    };

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        if (isEditing && initialAddress) {
            put(route('checkout.address.update', initialAddress.direccion_id));
        } else {
            post(route('checkout.delivery.post'));
        }
    };

    const submitPickup: FormEventHandler = (e) => {
        e.preventDefault();
        postPickup(route('checkout.pickup.save'));
    };

    const backLink = hasSavedAddresses ? route('checkout.delivery') : '/carrito';
    const backLabel = hasSavedAddresses ? 'Volver a selección' : 'Volver al carrito';

    return (
        <BaseLayout>
            <Head title="Método de Entrega" />

            <div className="min-h-screen bg-gray-50 py-8 text-gray-900">
                <div className="max-w-3xl mx-auto px-4 sm:px-6">
                    <Link
                        href={backLink}
                        className="inline-flex items-center gap-2 text-gray-600 hover:text-[#DF0A22] transition-colors mb-6"
                    >
                        <ArrowLeft className="w-5 h-5" />
                        <span className="font-semibold">{backLabel}</span>
                    </Link>

                    <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">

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
                                        <h1 className="text-2xl font-bold text-gray-900">
                                            {isEditing ? 'EDITAR DIRECCIÓN' : 'AGREGAR DIRECCIÓN'}
                                        </h1>
                                        <button
                                            type="button"
                                            onClick={handleUseLocation}
                                            disabled={loadingLocation}
                                            className="flex items-center gap-2 text-gray-700 font-bold hover:text-[#DF0A22] disabled:opacity-50 transition-all text-sm sm:text-base"
                                        >
                                            {loadingLocation ? <Loader2 className="w-5 h-5 animate-spin" /> : <MapPin className="w-5 h-5" />}
                                            <span>Usar ubicación</span>
                                        </button>
                                    </div>

                                    <form onSubmit={submit} className="space-y-5">
                                        {/* CP */}
                                        <div>
                                            <label className="block text-sm font-bold mb-2">Codigo postal</label>
                                            <div className="relative">
                                                <input
                                                    type="text"
                                                    value={data.codigo_postal}
                                                    onChange={e => {
                                                        const val = e.target.value.replace(/\D/g, '').slice(0, 5);
                                                        setData('codigo_postal', val);
                                                    }}
                                                    placeholder="Ej: 55607"
                                                    className="w-full h-12 px-4 rounded-lg bg-gray-200 border-none focus:ring-2 focus:ring-[#DF0A22]"
                                                />
                                                <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-2 text-sm font-medium">
                                                    {loadingCP && <Loader2 className="w-4 h-4 animate-spin text-[#DF0A22]" />}
                                                </div>
                                            </div>
                                            {errors.codigo_postal && <div className="text-red-600 text-sm mt-1">{errors.codigo_postal}</div>}
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            {/* Estado - Select */}
                                            <div>
                                                <label className="block text-sm font-bold mb-2">Estado</label>
                                                <div className="relative">
                                                    <select
                                                        value={data.estado}
                                                        onChange={handleStateChange}
                                                        className="w-full h-12 px-4 rounded-lg bg-gray-200 border-none focus:ring-2 focus:ring-[#DF0A22] appearance-none"
                                                        disabled={loadingStates}
                                                        style={{ backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`, backgroundPosition: 'right 0.5rem center', backgroundRepeat: 'no-repeat', backgroundSize: '1.5em 1.5em' }}
                                                    >
                                                        <option value="">Selecciona tu estado</option>
                                                        {data.estado && !statesList.includes(data.estado) && (
                                                            <option value={data.estado}>{data.estado}</option>
                                                        )}
                                                        {statesList.map(st => <option key={st} value={st}>{st}</option>)}
                                                    </select>
                                                </div>
                                                {errors.estado && <div className="text-red-600 text-sm mt-1">{errors.estado}</div>}
                                            </div>

                                            {/* Municipio - Select */}
                                            <div>
                                                <label className="block text-sm font-bold mb-2">Municipio</label>
                                                <div className="relative">
                                                    <select
                                                        value={data.municipio}
                                                        onChange={handleMuniChange}
                                                        disabled={!data.estado || loadingMunis}
                                                        className="w-full h-12 px-4 rounded-lg bg-gray-200 border-none focus:ring-2 focus:ring-[#DF0A22] appearance-none disabled:bg-gray-300"
                                                        style={{ backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`, backgroundPosition: 'right 0.5rem center', backgroundRepeat: 'no-repeat', backgroundSize: '1.5em 1.5em' }}
                                                    >
                                                        <option value="">Selecciona tu municipio</option>
                                                        {data.municipio && !munisList.includes(data.municipio) && (
                                                            <option value={data.municipio}>{data.municipio}</option>
                                                        )}
                                                        {munisList.map(m => <option key={m} value={m}>{m}</option>)}
                                                    </select>
                                                </div>
                                                {errors.municipio && <div className="text-red-600 text-sm mt-1">{errors.municipio}</div>}
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            {/* Colonia */}
                                            <div>
                                                <label className="block text-sm font-bold mb-2">Localidad / Colonia</label>
                                                {!manualColonia && colonias.length > 0 ? (
                                                    <select
                                                        value={data.colonia}
                                                        onChange={handleColoniaChange}
                                                        className="w-full h-12 px-4 rounded-lg bg-gray-200 border-none focus:ring-2 focus:ring-[#DF0A22] appearance-none"
                                                        style={{ backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`, backgroundPosition: 'right 0.5rem center', backgroundRepeat: 'no-repeat', backgroundSize: '1.5em 1.5em' }}
                                                    >
                                                        <option value="">Selecciona tu colonia</option>
                                                        {colonias.map(col => <option key={col} value={col}>{col}</option>)}
                                                        <option value="OTRA_NO_LISTADA">Otra / No listada</option>
                                                    </select>
                                                ) : (
                                                    <div className="flex flex-col gap-2">
                                                        <input
                                                            type="text"
                                                            value={data.colonia}
                                                            onChange={e => setData('colonia', e.target.value)}
                                                            placeholder="Escribe tu colonia"
                                                            className="w-full h-12 px-4 rounded-lg bg-gray-200 border-none focus:ring-2 focus:ring-[#DF0A22]"
                                                        />
                                                        {colonias.length > 0 && (
                                                            <button type="button" onClick={() => setManualColonia(false)} className="text-xs text-blue-600 underline self-start">Ver lista</button>
                                                        )}
                                                    </div>
                                                )}
                                                {errors.colonia && <div className="text-red-600 text-sm mt-1">{errors.colonia}</div>}
                                            </div>
                                        </div>

                                        {/* Dirección */}
                                        <div>
                                            <label className="block text-sm font-bold mb-2">Direccion o lugar de entrega</label>
                                            <input
                                                type="text"
                                                value={data.calle}
                                                onChange={e => setData('calle', e.target.value)}
                                                placeholder="Ej: Avenida de los leones 4563"
                                                className="w-full h-12 px-4 rounded-lg bg-gray-200 border-none focus:ring-2 focus:ring-[#DF0A22]"
                                            />
                                            {errors.calle && <div className="text-red-600 text-sm mt-1">{errors.calle}</div>}
                                            <div className="mt-2 flex items-center gap-2">
                                                <input type="checkbox" id="no_number" className="rounded border-gray-300 text-[#DF0A22] focus:ring-[#DF0A22]" />
                                                <label htmlFor="no_number" className="text-sm font-medium">Mi calle no tiene numero</label>
                                            </div>
                                        </div>

                                        {/* Num Interior */}
                                        <div>
                                            <label className="block text-sm font-bold mb-2">Numero interior / Departamento (opcional)</label>
                                            <input
                                                type="text"
                                                value={data.numero_interior}
                                                onChange={e => setData('numero_interior', e.target.value)}
                                                placeholder="Ej: 201"
                                                className="w-full h-12 px-4 rounded-lg bg-gray-200 border-none focus:ring-2 focus:ring-[#DF0A22]"
                                            />
                                        </div>

                                        {/* Referencias */}
                                        <div>
                                            <label className="block text-sm font-bold mb-2">Indicaciones para la entrega (opcional)</label>
                                            <textarea
                                                value={data.referencias}
                                                onChange={e => setData('referencias', e.target.value)}
                                                placeholder="EJ.: Entre calles, color del edificio, no tiene timbre."
                                                className="w-full h-32 px-4 py-3 rounded-lg bg-gray-200 border-none focus:ring-2 focus:ring-[#DF0A22] resize-none"
                                            ></textarea>
                                        </div>

                                        <div>
                                            <label className="block text-lg font-bold mb-2">Tipo de domicilio</label>
                                            <div className="space-y-2">
                                                <label className="flex items-center gap-3 cursor-pointer">
                                                    <input type="radio" checked={data.tipo_domicilio === 'residencial'} onChange={() => setData('tipo_domicilio', 'residencial')} className="w-5 h-5 text-[#DF0A22] focus:ring-[#DF0A22]" />
                                                    <span className="text-sm font-medium">Residencial</span>
                                                </label>
                                                <label className="flex items-center gap-3 cursor-pointer">
                                                    <input type="radio" checked={data.tipo_domicilio === 'laboral'} onChange={() => setData('tipo_domicilio', 'laboral')} className="w-5 h-5 text-[#DF0A22] focus:ring-[#DF0A22]" />
                                                    <span className="text-sm font-medium">Laboral</span>
                                                </label>
                                            </div>
                                        </div>

                                        <div>
                                            <label className="block text-lg font-bold">Datos de contacto</label>
                                            <label className="block text-sm font-bold mt-4 mb-2">Nombre y Apellido</label>
                                            <input
                                                type="text"
                                                value={data.nombre_contacto}
                                                onChange={e => setData('nombre_contacto', e.target.value)}
                                                className="w-full h-12 px-4 rounded-lg bg-gray-200 border-none focus:ring-2 focus:ring-[#DF0A22]"
                                            />
                                            {errors.nombre_contacto && <div className="text-red-600 text-sm mt-1">{errors.nombre_contacto}</div>}
                                        </div>

                                        <div>
                                            <label className="block text-sm font-bold mb-2">Numero de telefono</label>
                                            <input
                                                type="text"
                                                value={data.telefono_contacto}
                                                onChange={e => setData('telefono_contacto', e.target.value)}
                                                className="w-full h-12 px-4 rounded-lg bg-gray-200 border-none focus:ring-2 focus:ring-[#DF0A22]"
                                            />
                                            {errors.telefono_contacto && <div className="text-red-600 text-sm mt-1">{errors.telefono_contacto}</div>}
                                        </div>

                                        <button
                                            type="submit"
                                            disabled={processing}
                                            className="w-full h-14 bg-[#DF0A22] hover:bg-[#C0091D] transition-colors rounded-xl text-white font-bold flex items-center justify-center disabled:opacity-50 text-lg shadow-lg"
                                        >
                                            {processing ? 'Guardando...' : 'Continuar a Pago'}
                                        </button>
                                    </form>
                                </>
                            ) : (
                                // Pickup Form
                                <form onSubmit={submitPickup} className="space-y-6">
                                    <div className="bg-gray-50 border border-gray-200 rounded-xl p-6">
                                        <h2 className="text-xl font-bold mb-2 flex items-center gap-2 text-gray-900">
                                            <MapPin className="w-6 h-6 text-[#DF0A22]" />
                                            Agencia Ford Zapata Pachuca
                                        </h2>
                                        <p className="text-gray-700 text-sm">
                                            Blvd. Felipe Ángeles 2307, Venta Prieta<br />
                                            42083 Pachuca de Soto, Hgo.<br />
                                            <span className="font-semibold text-gray-900">Horario:</span> Lunes a Viernes 9:00 - 18:00, Sábados 9:00 - 14:00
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
