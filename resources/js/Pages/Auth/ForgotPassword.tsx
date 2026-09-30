import InputError from '@/Components/InputError';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import GuestLayout from '@/Layouts/GuestLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { FormEventHandler } from 'react';
import { KeyRound, ArrowLeft, Mail, CheckCircle2 } from 'lucide-react';

export default function ForgotPassword({ status }: { status?: string }) {
    const { data, setData, post, processing, errors } = useForm({
        email: '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('password.email'));
    };

    return (
        <GuestLayout>
            <Head title="Recuperar Contraseña" />

            <div className="text-center mb-6">
                <div className="w-14 h-14 bg-blue-50 dark:bg-blue-900/30 text-[#DF0A22] dark:text-blue-400 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-sm">
                    <KeyRound className="w-7 h-7" />
                </div>
                <h1 className="text-2xl font-black text-gray-900 dark:text-white">
                    ¿Olvidaste tu contraseña?
                </h1>
                <p className="mt-2 text-sm text-gray-600 dark:text-gray-400 leading-relaxed max-w-sm mx-auto">
                    No te preocupes. Ingresa tu correo electrónico registrado y te enviaremos un enlace seguro para que puedas crear una nueva.
                </p>
            </div>

            {status && (
                <div className="mb-5 p-4 rounded-xl text-sm font-semibold bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-300 flex items-start gap-2.5">
                    <CheckCircle2 className="w-5 h-5 flex-shrink-0 mt-0.5" />
                    <div>
                        {status}
                    </div>
                </div>
            )}

            <form onSubmit={submit} className="space-y-4">
                <div>
                    <label htmlFor="email" className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5">
                        Correo Electrónico
                    </label>
                    <div className="relative">
                        <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <TextInput
                            id="email"
                            type="email"
                            name="email"
                            value={data.email}
                            className="block w-full pl-10 pr-4 py-2.5 text-sm"
                            isFocused={true}
                            placeholder="ejemplo@correo.com"
                            onChange={(e) => setData('email', e.target.value)}
                            required
                        />
                    </div>

                    <InputError message={errors.email} className="mt-2" />
                </div>

                <div className="pt-2">
                    <PrimaryButton 
                        className="w-full justify-center py-3 bg-[#DF0A22] hover:bg-[#C0091D] dark:bg-blue-600 dark:hover:bg-blue-700 text-white font-bold rounded-xl shadow-md transition text-sm flex items-center gap-2" 
                        disabled={processing}
                    >
                        {processing ? 'Enviando enlace...' : 'Enviar enlace de recuperación'}
                    </PrimaryButton>
                </div>

                <div className="text-center pt-2">
                    <Link
                        href={route('login')}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-500 dark:text-gray-400 hover:text-[#DF0A22] dark:hover:text-blue-400 transition"
                    >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        Volver a Iniciar Sesión
                    </Link>
                </div>
            </form>
        </GuestLayout>
    );
}
