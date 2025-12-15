import BaseLayout from '@/Layouts/BaseLayout';
import { PageProps } from '@/types';
import { } from '@inertiajs/react';
import DeleteUserForm from './Partials/DeleteUserForm';
import UpdatePasswordForm from './Partials/UpdatePasswordForm';
import UpdateProfileInformationForm from './Partials/UpdateProfileInformationForm';

export default function Edit({
    mustVerifyEmail,
    status,
    addresses,
}: PageProps<{ mustVerifyEmail: boolean; status?: string, addresses: any[] }>) {
    return (
        <BaseLayout title="Profile">
            <h2 className="text-xl font-semibold leading-tight text-gray-800">Profile</h2>
            <div className="py-6">
                <div className="mx-auto max-w-7xl space-y-6 sm:px-0 lg:px-0">
                    <div className="bg-white p-4 shadow sm:rounded-lg sm:p-8">
                        <UpdateProfileInformationForm
                            mustVerifyEmail={mustVerifyEmail}
                            status={status}
                            className="max-w-xl"
                        />
                    </div>

                    {/* Saved Addresses Section */}
                    <div className="bg-white p-4 shadow sm:rounded-lg sm:p-8">
                        <header>
                            <h2 className="text-lg font-medium text-gray-900">Direcciones Guardadas</h2>
                            <p className="mt-1 text-sm text-gray-600">
                                Tus direcciones de entrega registradas.
                            </p>
                        </header>

                        <div className="mt-6 space-y-4">
                            {addresses && addresses.length > 0 ? (
                                <div className="grid grid-cols-1 gap-4">
                                    {addresses.map((addr) => (
                                        <div key={addr.id} className="border rounded-lg p-4 bg-gray-50 flex flex-col gap-1">
                                            <div className="font-semibold text-gray-800">{addr.calle} {addr.numero_interior ? `Int. ${addr.numero_interior}` : ''}</div>
                                            <div className="text-sm text-gray-600">
                                                {addr.colonia}, {addr.municipio}, {addr.estado}, CP {addr.codigo_postal}
                                            </div>
                                            <div className="text-sm text-gray-500 mt-2">
                                                <span className="font-medium">Contacto:</span> {addr.nombre_contacto} ({addr.telefono_contacto})
                                            </div>
                                            <div className="text-xs text-gray-400 mt-1 uppercase tracking-wider">
                                                {addr.tipo_domicilio}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-gray-500 italic">No tienes direcciones guardadas.</p>
                            )}
                        </div>
                    </div>

                    <div className="bg-white p-4 shadow sm:rounded-lg sm:p-8">
                        <UpdatePasswordForm className="max-w-xl" />
                    </div>

                    <div className="bg-white p-4 shadow sm:rounded-lg sm:p-8">
                        <DeleteUserForm className="max-w-xl" />
                    </div>
                </div>
            </div>
        </BaseLayout>
    );
}
