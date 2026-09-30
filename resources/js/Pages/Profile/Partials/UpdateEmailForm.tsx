import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import { useForm, usePage } from '@inertiajs/react';
import { FormEventHandler } from 'react';

export default function UpdateEmailForm({
    mustVerifyEmail,
    status,
    className = '',
    onClose,
}: {
    mustVerifyEmail: boolean;
    status?: string;
    className?: string;
    onClose: () => void;
}) {
    const user = usePage().props.auth.user;

    const { data, setData, put, errors, processing, reset } =
        useForm({
            email: user.email,
            current_password: '',
        });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        put(route('profile.email.update'), {
            onSuccess: () => {
                onClose();
                reset();
            },
        });
    };

    return (
        <section className={className}>
            <header className="flex justify-center mb-6">
                <h2 className="text-xl font-bold text-[#DF0A22] uppercase tracking-wide">
                    ACTUALIZA TU CORREO
                </h2>
            </header>

            <form onSubmit={submit} className="space-y-5">
                <div>
                    <InputLabel htmlFor="email" value="Correo Electrónico" className="text-gray-800 font-bold mb-1" />
                    <TextInput
                        id="email"
                        type="email"
                        className="mt-1 block w-full bg-gray-300 border-gray-400 text-gray-900 rounded-xl focus:ring-[#DF0A22] focus:border-[#DF0A22]"
                        value={data.email}
                        onChange={(e) => setData('email', e.target.value)}
                        required
                        autoComplete="username"
                    />
                    <InputError className="mt-2" message={errors.email} />
                </div>

                <div>
                    <InputLabel htmlFor="current_password" value="Contraseña Actual" className="text-gray-800 font-bold mb-1" />
                    <TextInput
                        id="current_password"
                        type="password"
                        className="mt-1 block w-full bg-gray-300 border-gray-400 text-gray-900 rounded-xl focus:ring-[#DF0A22] focus:border-[#DF0A22]"
                        value={data.current_password}
                        onChange={(e) => setData('current_password', e.target.value)}
                        required
                        placeholder="Ingresa tu contraseña para confirmar"
                        autoComplete="current-password"
                    />
                    <InputError className="mt-2" message={errors.current_password} />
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
                        disabled={processing || !data.current_password}
                        className="w-1/2 bg-[#DF0A22] text-white font-bold py-3 px-4 rounded-xl hover:bg-[#C0091D] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        Guardar Cambios
                    </button>
                </div>
            </form>
        </section>
    );
}
