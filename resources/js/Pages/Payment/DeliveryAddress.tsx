import { Head, useForm, Link } from '@inertiajs/react';
import BaseLayout from '@/Layouts/BaseLayout';
import { useCart } from '@/Contexts/CartContext';
import { MapPin, ArrowLeft, Loader2 } from 'lucide-react';
import { FormEventHandler, useEffect, useState } from 'react';
import axios from 'axios';


interface Address {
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
}

export default function DeliveryAddress({ initialAddress }: Props) {
    const { items } = useCart();
    const [loadingLocation, setLoadingLocation] = useState(false);


    const { data, setData, post, processing, errors, clearErrors } = useForm({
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

    const [colonias, setColonias] = useState<string[]>([]);
    const [loadingCP, setLoadingCP] = useState(false);
    const [manualColonia, setManualColonia] = useState(false);


    useEffect(() => {
        if (data.codigo_postal && data.codigo_postal.length === 5) {
            clearErrors(); // Clear validation errors when fetching new data
            setLoadingCP(true);
            axios.get(route('postal.search', data.codigo_postal))
                .then(response => {
                    const { estado, municipio, colonias } = response.data;
                    
                    // Normalize State/Muni if possible to match JSON keys, or just set it
                    // Assuming API returns proper capitalized strings
                    
                    const newData = { ...data };
                    
                    // Set State and Municipality directly from API
                    newData.estado = estado;
                    newData.municipio = municipio;

                    
                    // Colonias
                    setColonias(colonias);
                    if (colonias.length > 0) {
                        setManualColonia(false);
                         // Keep current colonia if it matches one in the list (e.g. from geo), otherwise default logic
                        if (colonias.includes(data.colonia)) {
                             newData.colonia = data.colonia;
                        } else {
                             newData.colonia = colonias.length === 1 ? colonias[0] : '';
                        }
                    } else {
                        setManualColonia(true);
                        newData.colonia = '';
                    }

                    setData(newData);
                })
                .catch(error => {
                    console.error('Error fetching postal code:', error);
                    // Don't clear fields, let user type
                    setColonias([]);
                    setManualColonia(true);
                })
                .finally(() => setLoadingCP(false));
        }
    }, [data.codigo_postal]);

    useEffect(() => {
        setData('items', JSON.stringify(items.map(i => ({ id: i.id, quantity: i.quantity, price: i.price }))));
    }, [items]);
    
    // Reset municipio if estado changes and current municipio is not invalid for new state
    // (This logic is tricky if filling form automatically, so we only reset if user interacts manually or mismatch occurs)
    // For simplicity, we trust the user or the auto-fill. But if user changes state manually, we might want to clear municipio.
    // Let's rely on user selecting new municipio.

    const handleUseLocation = () => {
        if (!navigator.geolocation) {
            alert('Geolocalización no soportada por su navegador');
            return;
        }

        setLoadingLocation(true);
        navigator.geolocation.getCurrentPosition(
            async (position) => {
                try {
                    const { latitude, longitude } = position.coords;
                    // Uso de Nominatim de OpenStreetMap (Gratuito, requiere User-Agent)
                    const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&addressdetails=1`, {
                        headers: {
                            'User-Agent': 'FordZapataWeb/1.0'
                        }
                    });
                    const geoData = await response.json();
                    
                    if (geoData && geoData.address) {
                        const addr = geoData.address;
                        
                        // Mapeo proactivo de campos
                        // Como no tenemos lista local, usamos lo que devuelve nominatim
                        const nuevoEstado = addr.state || '';

                        // Buscar municipio (puede venir como city, town, village, county, municipality)
                        const locationMuniCandidates = [addr.city, addr.town, addr.village, addr.county, addr.municipality].filter(Boolean);
                        let nuevoMunicipio = locationMuniCandidates.length > 0 ? locationMuniCandidates[0] : '';


                        setData(prev => ({
                            ...prev,
                            calle: addr.road || prev.calle,
                            codigo_postal: addr.postcode || prev.codigo_postal,
                            estado: nuevoEstado || prev.estado, // Priorizar el detectado si coincide con nuestra lista
                            municipio: nuevoMunicipio || prev.municipio,
                            colonia: addr.neighbourhood || addr.suburb || prev.colonia,
                            // Si no hay numero detectado, no lo sobrescribimos con vacío si ya tenía algo
                            numero_interior: addr.house_number || prev.numero_interior
                        }));
                    }
                } catch (error) {
                    console.error('Error obteniendo dirección:', error);
                    alert('No se pudo obtener la dirección automáticamente.');
                } finally {
                    setLoadingLocation(false);
                }
            },
            (error) => {
                console.error('Error de geolocalización:', error);
                setLoadingLocation(false);
                switch(error.code) {
                    case error.PERMISSION_DENIED:
                        alert("Permiso de ubicación denegado.");
                        break;
                    case error.POSITION_UNAVAILABLE:
                        alert("Información de ubicación no disponible.");
                        break;
                    case error.TIMEOUT:
                        alert("Se agotó el tiempo de espera para obtener la ubicación.");
                        break;
                    default:
                        alert("Error desconocido al obtener la ubicación.");
                        break;
                }
            }
        );
    };

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('checkout.delivery.post'));
    };

    return (
        <BaseLayout>
            <Head title="Dirección de Entrega - Manu Ford" />
            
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
                            <h1 className="text-2xl font-bold text-[#060357]">AGREGAR DIRECCION</h1>
                        </div>

                        <button 
                            type="button" 
                            onClick={handleUseLocation}
                            disabled={loadingLocation}
                            className="flex items-center gap-2 text-[#060357] font-bold mb-6 hover:text-blue-700 disabled:opacity-50 transition-all"
                        >
                             {loadingLocation ? <Loader2 className="w-6 h-6 animate-spin" /> : <MapPin className="w-6 h-6" />}
                             <span>{loadingLocation ? 'Obteniendo ubicación...' : 'Usar mi ubicación'}</span>
                        </button>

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
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') e.preventDefault();
                                        }}
                                        placeholder="Ej: 55607"
                                        className="w-full h-12 px-4 rounded-lg bg-gray-200 border-none focus:ring-2 focus:ring-[#060357]"
                                    />
                                     <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-2 text-sm font-medium">
                                        {loadingCP && <Loader2 className="w-4 h-4 animate-spin text-[#060357]" />}
                                        <span>No se mi CP</span>
                                        <div className="w-4 h-4 rounded-full border-2 border-[#060357]"></div>
                                    </div>
                                </div>
                                {errors.codigo_postal && <div className="text-red-600 text-sm mt-1">{errors.codigo_postal}</div>}
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {/* Estado - Input/Select Dinámico */}
                                <div>
                                    <label className="block text-sm font-bold mb-2">Estado</label>
                                    <input
                                        type="text"
                                        value={data.estado}
                                        readOnly
                                        className="w-full h-12 px-4 rounded-lg bg-gray-300 border-none focus:ring-2 focus:ring-[#060357] text-gray-700 cursor-not-allowed"
                                        placeholder="Se llenará automáticamente"
                                    />
                                     {errors.estado && <div className="text-red-600 text-sm mt-1">{errors.estado}</div>}
                                </div>
                                
                                {/* Municipio - Dinámico */}
                                <div>
                                    <label className="block text-sm font-bold mb-2">Municipio o alcaldía</label>
                                    <input
                                        type="text"
                                        value={data.municipio}
                                        readOnly
                                        className="w-full h-12 px-4 rounded-lg bg-gray-300 border-none focus:ring-2 focus:ring-[#060357] text-gray-700 cursor-not-allowed"
                                        placeholder="Se llenará automáticamente"
                                    />
                                    {errors.municipio && <div className="text-red-600 text-sm mt-1">{errors.municipio}</div>}
                                </div>
                            </div>

                             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {/* Colonia / Localidad */}
                                <div>
                                    <label className="block text-sm font-bold mb-2">Localidad / Colonia</label>
                                    {!manualColonia && colonias.length > 0 ? (
                                        <select
                                            value={data.colonia}
                                            onChange={e => {
                                                if (e.target.value === 'OTRA_NO_LISTADA') {
                                                    setManualColonia(true);
                                                    setData('colonia', '');
                                                } else {
                                                    setData('colonia', e.target.value);
                                                }
                                            }}
                                            className="w-full h-12 px-4 rounded-lg bg-gray-200 border-none focus:ring-2 focus:ring-[#060357] appearance-none"
                                            style={{ backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`, backgroundPosition: 'right 0.5rem center', backgroundRepeat: 'no-repeat', backgroundSize: '1.5em 1.5em' }}
                                        >
                                            <option value="">Selecciona tu colonia</option>
                                            {colonias.map(col => (
                                                <option key={col} value={col}>{col}</option>
                                            ))}
                                            <option value="OTRA_NO_LISTADA">Otra / No listada</option>
                                        </select>
                                    ) : (
                                        <div className="flex flex-col gap-2">
                                            <input
                                                type="text"
                                                value={data.colonia}
                                                onChange={e => setData('colonia', e.target.value)}
                                                placeholder="Escribe tu colonia"
                                                className="w-full h-12 px-4 rounded-lg bg-gray-200 border-none focus:ring-2 focus:ring-[#060357]"
                                            />
                                            {colonias.length > 0 && (
                                                <button 
                                                    type="button" 
                                                    onClick={() => setManualColonia(false)}
                                                    className="text-xs text-blue-600 underline self-start"
                                                >
                                                    Ver lista de colonias
                                                </button>
                                            )}
                                        </div>
                                    )}
                                     {errors.colonia && <div className="text-red-600 text-sm mt-1">{errors.colonia}</div>}
                                </div>
                                {/* Municipio Display (Read only or visual filler if needed, but per request keeping consistent fields) */}
                                <div>
                                    {/* Placeholder for layout consistency or second municipio field in original design */}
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
                                    className="w-full h-12 px-4 rounded-lg bg-gray-200 border-none focus:ring-2 focus:ring-[#060357]"
                                />
                                {errors.calle && <div className="text-red-600 text-sm mt-1">{errors.calle}</div>}
                                <div className="mt-2 flex items-center gap-2">
                                    <input type="checkbox" id="no_number" className="rounded border-gray-300 text-[#060357] focus:ring-[#060357]"/>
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
                                    className="w-full h-12 px-4 rounded-lg bg-gray-200 border-none focus:ring-2 focus:ring-[#060357]"
                                />
                            </div>

                            {/* Referencias */}
                            <div>
                                <label className="block text-sm font-bold mb-2">Indicaciones para la entrega (opcional)</label>
                                <textarea
                                    value={data.referencias}
                                    onChange={e => setData('referencias', e.target.value)}
                                    placeholder="Fachada color azul, portón negro, frente al Oxxo, dejar en caseta de vigilancia"
                                    className="w-full h-32 px-4 py-3 rounded-lg bg-gray-200 border-none focus:ring-2 focus:ring-[#060357] resize-none"
                                ></textarea>
                            </div>

                            {/* Tipo Domicilio */}
                            <div>
                                <label className="block text-sm font-bold mb-2">Tipo de domicilio</label>
                                <div className="space-y-2">
                                    <label className="flex items-center gap-3 cursor-pointer">
                                        <input
                                            type="radio"
                                            name="tipo_domicilio"
                                            value="residencial"
                                            checked={data.tipo_domicilio === 'residencial'}
                                            onChange={e => setData('tipo_domicilio', 'residencial')}
                                            className="w-5 h-5 text-[#060357] focus:ring-[#060357]"
                                        />
                                        <span className="text-sm font-medium">Residencial</span>
                                    </label>
                                    <label className="flex items-center gap-3 cursor-pointer">
                                        <input
                                            type="radio"
                                            name="tipo_domicilio"
                                            value="laboral"
                                            checked={data.tipo_domicilio === 'laboral'}
                                            onChange={e => setData('tipo_domicilio', 'laboral')}
                                            className="w-5 h-5 text-[#060357] focus:ring-[#060357]"
                                        />
                                        <span className="text-sm font-medium">Laboral</span>
                                    </label>
                                </div>
                            </div>
                            
                            {/* Nombre y Apellido */}
                             <div>
                                <label className="block text-sm font-bold mb-2">Nombre y Apellido</label>
                                <input
                                    type="text"
                                    value={data.nombre_contacto}
                                    onChange={e => setData('nombre_contacto', e.target.value)}
                                    className="w-full h-12 px-4 rounded-lg bg-gray-200 border-none focus:ring-2 focus:ring-[#060357]"
                                />
                                {errors.nombre_contacto && <div className="text-red-600 text-sm mt-1">{errors.nombre_contacto}</div>}
                            </div>
                            
                            {/* Telefono */}
                             <div>
                                <label className="block text-sm font-bold mb-2">Numero de telefono</label>
                                <input
                                    type="text"
                                    value={data.telefono_contacto}
                                    onChange={e => setData('telefono_contacto', e.target.value)}
                                    className="w-full h-12 px-4 rounded-lg bg-gray-200 border-none focus:ring-2 focus:ring-[#060357]"
                                />
                                 {errors.telefono_contacto && <div className="text-red-600 text-sm mt-1">{errors.telefono_contacto}</div>}
                            </div>

                            <div className="flex gap-4 pt-4">
                                <Link
                                    href="/carrito"
                                    className="flex-1 h-12 bg-gray-300 hover:bg-gray-400 transition-colors rounded-xl text-black/80 font-bold flex items-center justify-center"
                                >
                                    Cancelar
                                </Link>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="flex-1 h-12 bg-[#060357] hover:bg-[#0a0449] transition-colors rounded-xl text-white font-bold flex items-center justify-center disabled:opacity-50"
                                >
                                    {processing ? 'Guardando...' : 'Guardar cambios'}
                                </button>
                            </div>

                        </form>
                    </div>
                </div>
            </div>
        </BaseLayout>
    );
}
