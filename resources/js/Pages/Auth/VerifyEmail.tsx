import PrimaryButton from '@/Components/PrimaryButton';
import GuestLayout from '@/Layouts/GuestLayout';
import { Link, useForm } from '@inertiajs/react';
import { FormEventHandler } from 'react';

export default function VerifyEmail({ status }: { status?: string }) {
    const { post, processing } = useForm({});

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        post(route('verification.send'));
    };

    return (
        <GuestLayout>
            <div className="mb-6 text-gray-600 text-center">
                <h2 className="text-xl font-bold text-[#DF0A22] mb-4">¡Por favor verifica tu correo!</h2>
                <p className="text-base text-gray-700">
                    Gracias por registrarte. Antes de comenzar, ¿podrías verificar tu dirección de correo electrónico haciendo clic en el enlace que te acabamos de enviar?
                </p>
                <p className="mt-2 text-sm text-gray-500">
                    Si no recibiste el correo, con gusto te enviaremos otro.
                </p>
            </div>

            {status === 'verification-link-sent' && (
                <div className="mb-4 text-sm font-medium text-green-600 text-center bg-green-50 p-3 rounded-lg border border-green-200">
                    Se ha enviado un nuevo enlace de verificación a la dirección de correo electrónico que proporcionaste durante el registro.
                </div>
            )}

            <form onSubmit={submit} className="flex flex-col items-center space-y-4">
                <div className="w-full">
                    <PrimaryButton disabled={processing} className="w-full justify-center bg-[#DF0A22] hover:bg-[#C0091D] py-3 text-base">
                        Reenviar correo de verificación
                    </PrimaryButton>
                </div>

                <Link
                    href={route('logout')}
                    method="post"
                    as="button"
                    className="text-sm text-gray-500 underline hover:text-[#DF0A22] transition-colors"
                >
                    Cerrar Sesión
                </Link>
            </form>
        </GuestLayout>
    );
}
