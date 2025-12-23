import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import { useForm, usePage } from '@inertiajs/react';
import { FormEventHandler } from 'react';

export default function UpdateIdentityForm({
    className = '',
    onClose,
}: {
    className?: string;
    onClose: () => void;
}) {
    const user = usePage().props.auth.user;

    const { data, setData, patch, errors, processing } =
        useForm({
            name: user.name,
            phone: user.phone || '',
            email: user.email,
        });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        patch(route('profile.update'), {
            onSuccess: () => onClose(),
        });
    };

    return (
        <section className={className}>
            <header className="flex justify-center mb-6">
                <h2 className="text-xl font-bold text-[#060357] uppercase tracking-wide">
                    ACTUALIZA TUS DATOS
                </h2>
            </header>

            <form onSubmit={submit} className="space-y-5">
                <div>
                    <InputLabel htmlFor="name" value="Nombre Completo" className="text-gray-800 font-bold mb-1" />
                    <TextInput
                        id="name"
                        className="mt-1 block w-full bg-gray-300 border-gray-400 text-gray-900 rounded-xl focus:ring-[#060357] focus:border-[#060357]"
                        value={data.name}
                        onChange={(e) => setData('name', e.target.value)}
                        required
                        isFocused
                        autoComplete="name"
                    />
                    <InputError className="mt-2" message={errors.name} />
                </div>

                <div>
                    <InputLabel htmlFor="phone" value="Numero de telefono" className="text-gray-800 font-bold mb-1" />
                    <TextInput
                        id="phone"
                        type="tel"
                        className="mt-1 block w-full bg-gray-300 border-gray-400 text-gray-900 rounded-xl focus:ring-[#060357] focus:border-[#060357]"
                        value={data.phone}
                        onChange={(e) => setData('phone', e.target.value)}
                        autoComplete="tel"
                    />
                    <InputError className="mt-2" message={errors.phone} />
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
                        className="w-1/2 bg-[#060357] text-white font-bold py-3 px-4 rounded-xl hover:bg-[#0a0449] transition-colors disabled:opacity-50"
                    >
                        Guardar Cambios
                    </button>
                </div>
            </form>
        </section>
    );
}
