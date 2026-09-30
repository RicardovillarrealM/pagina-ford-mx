import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import { useForm } from '@inertiajs/react';
import { FormEventHandler, useEffect, useState } from 'react';
import axios from 'axios';

interface AddressFormProps {
    address?: any;
    onClose: () => void;
    className?: string;
}

export default function AddressForm({ address, onClose, className = '' }: AddressFormProps) {
    const isEditing = !!address;

    // Initial values based on whether we are editing or creating
    const { data, setData, post, put, processing, errors, reset } = useForm({
        calle: address?.calle || '',
        numero_interior: address?.numero_interior || '',
        codigo_postal: address?.codigo_postal || '',
        estado: address?.estado || '',
        municipio: address?.municipio || '',
        colonia: address?.colonia || '',
        referencias: address?.referencias || '',
        tipo_domicilio: address?.tipo_domicilio || 'residencial',
        nombre_contacto: address?.nombre_contacto || '',
        telefono_contacto: address?.telefono_contacto || '',
    });

    const [colonias, setColonias] = useState<string[]>([]);
    const [loadingCP, setLoadingCP] = useState(false);

    // CP Lookup Logic
    useEffect(() => {
        if (data.codigo_postal && data.codigo_postal.length === 5) {
            setLoadingCP(true);
            axios.get(route('postal.search', { cp: data.codigo_postal }))
                .then(response => {
                    const result = response.data;
                    // Backend returns { estado: string, municipio: string, colonias: { nombre: string, cp: string }[] }
                    if (result && result.estado) {
                        const coloniasList = result.colonias.map((c: any) => c.nombre);

                        // Auto-fill state and municipality
                        setData(prev => ({
                            ...prev,
                            estado: result.estado,
                            municipio: result.municipio,
                            // If currently selected colonia is not in the new list, reset it
                            colonia: coloniasList.includes(prev.colonia) ? prev.colonia : ''
                        }));
                        setColonias(coloniasList);
                    } else {
                        setColonias([]);
                    }
                })
                .catch(error => {
                    console.error("Error searching CP:", error);
                    setColonias([]);
                })
                .finally(() => setLoadingCP(false));
        }
    }, [data.codigo_postal]);

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        if (isEditing) {
            put(route('profile.address.update', address.direccion_id), {
                onSuccess: () => {
                    onClose();
                    reset();
                }
            });
        } else {
            post(route('profile.address.store'), {
                onSuccess: () => {
                    onClose();
                    reset();
                }
            });
        }
    };

    return (
        <section className={className}>
            <header className="flex justify-center mb-6">
                <h2 className="text-xl font-bold text-[#DF0A22] uppercase tracking-wide">
                    {isEditing ? 'ACTUALIZA TU DIRECCIÓN' : 'NUEVA DIRECCIÓN'}
                </h2>
            </header>

            <form onSubmit={submit} className="space-y-4">
                {/* Contact Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <InputLabel htmlFor="nombre_contacto" value="Nombre de Contacto" className="text-gray-800 font-bold mb-1" />
                        <TextInput
                            id="nombre_contacto"
                            className="mt-1 block w-full bg-gray-300 border-gray-400 text-gray-900 rounded-xl focus:ring-[#DF0A22] focus:border-[#DF0A22]"
                            value={data.nombre_contacto}
                            onChange={(e) => setData('nombre_contacto', e.target.value)}
                            required
                        />
                        <InputError className="mt-2" message={errors.nombre_contacto} />
                    </div>
                    <div>
                        <InputLabel htmlFor="telefono_contacto" value="Teléfono de Contacto" className="text-gray-800 font-bold mb-1" />
                        <TextInput
                            id="telefono_contacto"
                            className="mt-1 block w-full bg-gray-300 border-gray-400 text-gray-900 rounded-xl focus:ring-[#DF0A22] focus:border-[#DF0A22]"
                            value={data.telefono_contacto}
                            onChange={(e) => setData('telefono_contacto', e.target.value)}
                            required
                        />
                        <InputError className="mt-2" message={errors.telefono_contacto} />
                    </div>
                </div>

                {/* Address Info */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                        <InputLabel htmlFor="codigo_postal" value="Código Postal" className="text-gray-800 font-bold mb-1" />
                        <TextInput
                            id="codigo_postal"
                            className="mt-1 block w-full bg-gray-300 border-gray-400 text-gray-900 rounded-xl focus:ring-[#DF0A22] focus:border-[#DF0A22]"
                            value={data.codigo_postal}
                            onChange={(e) => setData('codigo_postal', e.target.value)}
                            maxLength={5}
                            required
                        />
                        {loadingCP && <span className="text-xs text-blue-500">Buscando...</span>}
                        <InputError className="mt-2" message={errors.codigo_postal} />
                    </div>
                    <div>
                        <InputLabel htmlFor="estado" value="Estado" className="text-gray-800 font-bold mb-1" />
                        <TextInput
                            id="estado"
                            className="mt-1 block w-full bg-gray-200 border-gray-300 text-gray-600 rounded-xl cursor-not-allowed"
                            value={data.estado}
                            readOnly
                        />
                        <InputError className="mt-2" message={errors.estado} />
                    </div>
                    <div>
                        <InputLabel htmlFor="municipio" value="Municipio/Alcaldía" className="text-gray-800 font-bold mb-1" />
                        <TextInput
                            id="municipio"
                            className="mt-1 block w-full bg-gray-200 border-gray-300 text-gray-600 rounded-xl cursor-not-allowed"
                            value={data.municipio}
                            readOnly
                        />
                        <InputError className="mt-2" message={errors.municipio} />
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <InputLabel htmlFor="colonia" value="Colonia" className="text-gray-800 font-bold mb-1" />
                        {colonias.length > 0 ? (
                            <select
                                id="colonia"
                                className="mt-1 block w-full bg-gray-300 border-gray-400 text-gray-900 rounded-xl focus:ring-[#DF0A22] focus:border-[#DF0A22]"
                                value={data.colonia}
                                onChange={(e) => setData('colonia', e.target.value)}
                                required
                            >
                                <option value="">Selecciona una colonia</option>
                                {colonias.map((c) => (
                                    <option key={c} value={c}>{c}</option>
                                ))}
                            </select>
                        ) : (
                            <TextInput
                                id="colonia"
                                className="mt-1 block w-full bg-gray-300 border-gray-400 text-gray-900 rounded-xl focus:ring-[#DF0A22] focus:border-[#DF0A22]"
                                value={data.colonia}
                                onChange={(e) => setData('colonia', e.target.value)}
                                required
                            />
                        )}
                        <InputError className="mt-2" message={errors.colonia} />
                    </div>
                    <div>
                        <InputLabel htmlFor="tipo_domicilio" value="Tipo de Domicilio" className="text-gray-800 font-bold mb-1" />
                        <select
                            id="tipo_domicilio"
                            className="mt-1 block w-full bg-gray-300 border-gray-400 text-gray-900 rounded-xl focus:ring-[#DF0A22] focus:border-[#DF0A22]"
                            value={data.tipo_domicilio}
                            onChange={(e) => setData('tipo_domicilio', e.target.value)}
                        >
                            <option value="residencial">Residencial</option>
                            <option value="laboral">Laboral (Oficina/Trabajo)</option>
                        </select>
                        <InputError className="mt-2" message={errors.tipo_domicilio} />
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="md:col-span-2">
                        <InputLabel htmlFor="calle" value="Calle" className="text-gray-800 font-bold mb-1" />
                        <TextInput
                            id="calle"
                            className="mt-1 block w-full bg-gray-300 border-gray-400 text-gray-900 rounded-xl focus:ring-[#DF0A22] focus:border-[#DF0A22]"
                            value={data.calle}
                            onChange={(e) => setData('calle', e.target.value)}
                            required
                        />
                        <InputError className="mt-2" message={errors.calle} />
                    </div>
                    <div>
                        <InputLabel htmlFor="numero_interior" value="Número (Ext/Int)" className="text-gray-800 font-bold mb-1" />
                        <TextInput
                            id="numero_interior"
                            className="mt-1 block w-full bg-gray-300 border-gray-400 text-gray-900 rounded-xl focus:ring-[#DF0A22] focus:border-[#DF0A22]"
                            value={data.numero_interior}
                            onChange={(e) => setData('numero_interior', e.target.value)}
                        />
                        <InputError className="mt-2" message={errors.numero_interior} />
                    </div>
                </div>
                <div>
                    <InputLabel htmlFor="referencias" value="Referencias (Opcional)" className="text-gray-800 font-bold mb-1" />
                    <TextInput
                        id="referencias"
                        className="mt-1 block w-full bg-gray-300 border-gray-400 text-gray-900 rounded-xl focus:ring-[#DF0A22] focus:border-[#DF0A22]"
                        value={data.referencias}
                        onChange={(e) => setData('referencias', e.target.value)}
                        placeholder="Fachada color, entre calles, etc."
                    />
                    <InputError className="mt-2" message={errors.referencias} />
                </div>


                <div className="flex items-center justify-between gap-4 mt-8 pt-2">
                    <button
                        type="button"
                        onClick={onClose}
                        className="w-1/2 bg-gray-300 text-gray-800 font-bold py-3 px-4 rounded-xl hover:bg-gray-400 transition-colors"
                    >
                        Cancelar
                    </button>
                    <button
                        type="submit"
                        disabled={processing}
                        className="w-1/2 bg-[#DF0A22] text-white font-bold py-3 px-4 rounded-xl hover:bg-[#C0091D] transition-colors disabled:opacity-50"
                    >
                        {isEditing ? 'Guardar Cambios' : 'Guardar Dirección'}
                    </button>
                </div>
            </form>
        </section>
    );
}
