import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import { useForm } from '@inertiajs/react';
import { FormEventHandler, useRef } from 'react';

export default function UpdatePasswordForm({
    className = '',
    onClose,
}: {
    className?: string;
    onClose?: () => void;
}) {
    const passwordInput = useRef<HTMLInputElement>(null);
    const currentPasswordInput = useRef<HTMLInputElement>(null);

    const {
        data,
        setData,
        errors,
        put,
        reset,
        processing,
    } = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const updatePassword: FormEventHandler = (e) => {
        e.preventDefault();

        put(route('password.update'), {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                onClose?.();
            },
            onError: (errors) => {
                if (errors.password) {
                    reset('password', 'password_confirmation');
                    passwordInput.current?.focus();
                }

                if (errors.current_password) {
                    reset('current_password');
                    currentPasswordInput.current?.focus();
                }
            },
        });
    };

    return (
        <section className={className}>
            {/* Header is handled by parent or can be intrinsic, based on design screenshot it had 'Update Password' internal title */}
            <div className="mb-4">
                <h3 className="text-lg font-medium text-gray-900">Actualizar Contraseña</h3>
                <p className="text-sm text-gray-600">Asegúrate de que tu cuenta utilice una contraseña larga y aleatoria para mantenerse segura.</p>
            </div>

            <form onSubmit={updatePassword} className="space-y-5">
                <div>
                    <InputLabel htmlFor="current_password" value="Contraseña Actual" className="text-gray-800 font-bold mb-1" />
                    <TextInput
                        id="current_password"
                        ref={currentPasswordInput}
                        value={data.current_password}
                        onChange={(e) => setData('current_password', e.target.value)}
                        type="password"
                        className="mt-1 block w-full bg-gray-300 border-gray-400 text-gray-900 rounded-xl focus:ring-[#060357] focus:border-[#060357]"
                        autoComplete="current-password"
                    />
                    <InputError message={errors.current_password} className="mt-2" />
                </div>

                <div>
                    <InputLabel htmlFor="password" value="Nueva Contraseña" className="text-gray-800 font-bold mb-1" />
                    <TextInput
                        id="password"
                        ref={passwordInput}
                        value={data.password}
                        onChange={(e) => setData('password', e.target.value)}
                        type="password"
                        className="mt-1 block w-full bg-gray-300 border-gray-400 text-gray-900 rounded-xl focus:ring-[#060357] focus:border-[#060357]"
                        autoComplete="new-password"
                    />
                    <InputError message={errors.password} className="mt-2" />
                </div>

                <div>
                    <InputLabel htmlFor="password_confirmation" value="Confirmar Contraseña" className="text-gray-800 font-bold mb-1" />
                    <TextInput
                        id="password_confirmation"
                        value={data.password_confirmation}
                        onChange={(e) => setData('password_confirmation', e.target.value)}
                        type="password"
                        className="mt-1 block w-full bg-gray-300 border-gray-400 text-gray-900 rounded-xl focus:ring-[#060357] focus:border-[#060357]"
                        autoComplete="new-password"
                    />
                    <InputError message={errors.password_confirmation} className="mt-2" />
                </div>

                <div className="mt-8 pt-2">
                    <button
                        type="submit"
                        disabled={processing}
                        className="bg-[#060357] text-white font-bold py-3 px-6 rounded-xl hover:bg-[#0a0449] transition-colors disabled:opacity-50 tracking-widest uppercase text-sm"
                    >
                        GUARDAR CAMBIOS
                    </button>
                    {/* The image showed a dark/black button saying 'SAVE'. Matching that. */}
                </div>
            </form>
        </section>
    );
}
