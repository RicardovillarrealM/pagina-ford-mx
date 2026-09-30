import BaseLayout from '@/Layouts/BaseLayout';
import { PageProps } from '@/types';
import { Head, Link, useForm, usePage, router } from '@inertiajs/react';
import { User, Edit3, Mail, Lock, MapPin, Plus, Camera, ArrowLeft, Trash2 } from 'lucide-react';
import { useState } from 'react';
import UpdateIdentityForm from './Partials/UpdateIdentityForm';
import UpdateEmailForm from './Partials/UpdateEmailForm';
import UpdatePasswordForm from './Partials/UpdatePasswordForm';
import AddressForm from './Partials/AddressForm';
import Modal from '@/Components/Modal';
import DangerButton from '@/Components/DangerButton';
import SecondaryButton from '@/Components/SecondaryButton';

export default function Edit({
    mustVerifyEmail,
    status,
    addresses,
}: PageProps<{ mustVerifyEmail: boolean; status?: string, addresses: any[] }>) {
    const user = usePage().props.auth.user;

    // State for Modals
    const [isIdentityModalOpen, setIsIdentityModalOpen] = useState(false);
    const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
    const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);

    // Address Modal State
    const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
    const [editingAddress, setEditingAddress] = useState<any>(null);

    // Delete Confirmation State
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [addressToDelete, setAddressToDelete] = useState<number | null>(null);

    const openCreateAddress = () => {
        setEditingAddress(null);
        setIsAddressModalOpen(true);
    };

    const openEditAddress = (addr: any) => {
        setEditingAddress(addr);
        setIsAddressModalOpen(true);
    };

    const deleteAddress = (id: number) => {
        setAddressToDelete(id);
        setIsDeleteModalOpen(true);
    };

    const confirmDeleteAddress = () => {
        if (addressToDelete) {
            router.delete(route('profile.address.destroy', addressToDelete), {
                preserveScroll: true,
                onSuccess: () => {
                    setIsDeleteModalOpen(false);
                    setAddressToDelete(null);
                }
            });
        }
    };

    const closeDeleteModal = () => {
        setIsDeleteModalOpen(false);
        setAddressToDelete(null);
    };

    return (
        <BaseLayout title="Mi Cuenta">
            <div className="min-h-screen bg-gray-200">
                <div className="max-w-4xl mx-auto px-4 py-8">

                    <div className="space-y-6">
                        {/* Section 1: Mis datos (Identity) */}
                        <div className="bg-white rounded-2xl p-8 shadow-sm relative">
                            <h2 className="text-2xl font-bold text-black mb-6">Mis datos</h2>

                            <button
                                onClick={() => setIsIdentityModalOpen(true)}
                                className="absolute top-8 right-8 flex items-center gap-2 text-[#DF0A22] font-bold hover:underline"
                            >
                                <Edit3 className="w-5 h-5" />
                                Editar
                            </button>

                            <div className="flex flex-col sm:flex-row items-center gap-8">
                                {/* Profile Badge */}
                                <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-[#DF0A22] text-white flex items-center justify-center font-black text-3xl sm:text-4xl shadow-md shrink-0">
                                    {(user.name || 'U').charAt(0).toUpperCase()}
                                </div>

                                <div className="space-y-4 flex-1 w-full">
                                    <div className="grid grid-cols-[150px_1fr] items-center gap-4">
                                        <span className="text-gray-500 text-lg">Nombre:</span>
                                        <span className="text-black font-medium text-lg">{user.name}</span>
                                    </div>
                                    <div className="grid grid-cols-[150px_1fr] items-center gap-4">
                                        <span className="text-gray-500 text-lg">Numero de teléfono:</span>
                                        <span className="text-black font-medium text-lg">{user.phone || 'Sin registrar'}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Section 2: Correo y contraseña (Credentials) */}
                        <div className="bg-white rounded-2xl p-8 shadow-sm relative">
                            <h2 className="text-2xl font-bold text-black mb-6">Correo y contraseña</h2>

                            <div className="space-y-6">
                                <div className="flex items-center justify-between pb-4 border-b border-gray-100 last:border-0 last:pb-0">
                                    <div className="grid grid-cols-[180px_1fr] items-center gap-4 flex-1">
                                        <span className="text-gray-500 text-lg">Correo electrónico:</span>
                                        <span className="text-black font-medium text-lg">{user.email}</span>
                                    </div>
                                    <button
                                        onClick={() => setIsEmailModalOpen(true)}
                                        className="flex items-center gap-2 text-[#DF0A22] font-bold hover:underline"
                                    >
                                        <Edit3 className="w-5 h-5" />
                                        Editar
                                    </button>
                                </div>

                                <div className="flex items-center justify-between pb-4 border-b border-gray-100 last:border-0 last:pb-0">
                                    <div className="grid grid-cols-[180px_1fr] items-center gap-4 flex-1">
                                        <span className="text-gray-500 text-lg">Contraseña:</span>
                                        <span className="text-black font-medium text-lg tracking-widest pt-1">••••••••••••••</span>
                                    </div>
                                    <button
                                        onClick={() => setIsPasswordModalOpen(true)}
                                        className="flex items-center gap-2 text-[#DF0A22] font-bold hover:underline"
                                    >
                                        <Edit3 className="w-5 h-5" />
                                        Editar
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Section 3: Direcciones (Addresses) */}
                        <div className="bg-white rounded-2xl p-8 shadow-sm">
                            <div className="flex justify-between items-center mb-6">
                                <h2 className="text-2xl font-bold text-black">Direcciones</h2>
                                <button
                                    onClick={openCreateAddress}
                                    className="bg-[#DF0A22] text-white px-4 py-2 rounded-lg font-bold flex items-center gap-2 hover:bg-[#C0091D] transition-colors text-sm"
                                >
                                    <Plus className="w-4 h-4" />
                                    Nueva dirección
                                </button>
                            </div>

                            <div className="space-y-4">
                                {addresses && addresses.length > 0 ? (
                                    addresses.map((addr, index) => (
                                        <div key={addr.direccion_id} className="bg-white border border-gray-200 rounded-xl p-6 relative flex gap-4 items-start shadow-sm hover:shadow-md transition-shadow">
                                            <div className="absolute top-4 right-4 flex gap-2">
                                                <button
                                                    onClick={() => openEditAddress(addr)}
                                                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-full transition-colors"
                                                    title="Editar"
                                                >
                                                    <Edit3 className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() => deleteAddress(addr.direccion_id)}
                                                    className="p-2 text-red-600 hover:bg-red-50 rounded-full transition-colors"
                                                    title="Eliminar"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>

                                            <div className="flex-1">
                                                <div className="flex items-center gap-2 mb-2">
                                                    <MapPin className="w-5 h-5 text-gray-400" />
                                                    <h3 className="text-lg font-bold text-gray-800">
                                                        {addr.nombre_contacto} <span className="text-sm font-normal text-gray-500">({addr.tipo_domicilio})</span>
                                                    </h3>
                                                </div>
                                                <p className="text-gray-600 ml-7">
                                                    {addr.calle} {addr.numero_interior ? `Int. ${addr.numero_interior}` : ''} {addr.numero_exterior}
                                                    <br />
                                                    {addr.colonia}, {addr.municipio}, {addr.estado}, C.P. {addr.codigo_postal}
                                                </p>
                                                <p className="text-gray-500 text-sm ml-7 mt-1">Tel: {addr.telefono_contacto}</p>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="text-center py-8 text-gray-500">
                                        No tienes direcciones guardadas.
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Modal: Identity */}
            <Modal show={isIdentityModalOpen} onClose={() => setIsIdentityModalOpen(false)}>
                <div className="p-6">
                    <UpdateIdentityForm
                        className="max-w-full"
                        onClose={() => setIsIdentityModalOpen(false)}
                    />
                </div>
            </Modal>

            {/* Modal: Email */}
            <Modal show={isEmailModalOpen} onClose={() => setIsEmailModalOpen(false)}>
                <div className="p-6">
                    <UpdateEmailForm
                        mustVerifyEmail={mustVerifyEmail}
                        status={status}
                        className="max-w-full"
                        onClose={() => setIsEmailModalOpen(false)}
                    />
                </div>
            </Modal>

            {/* Modal: Password */}
            <Modal show={isPasswordModalOpen} onClose={() => setIsPasswordModalOpen(false)}>
                <div className="p-6">
                    <div className="pt-2">
                        <h2 className="text-xl font-bold text-[#DF0A22] uppercase tracking-wide mb-4 text-center">
                            ACTUALIZA TU CONTRASEÑA
                        </h2>
                        <UpdatePasswordForm
                            className="max-w-full"
                            onClose={() => setIsPasswordModalOpen(false)}
                        />
                    </div>
                </div>
            </Modal>

            {/* Modal: Address */}
            <Modal show={isAddressModalOpen} onClose={() => setIsAddressModalOpen(false)}>
                <div className="p-6">
                    <AddressForm
                        address={editingAddress}
                        onClose={() => setIsAddressModalOpen(false)}
                    />
                </div>
            </Modal>

            {/* Modal: Delete Confirmation */}
            <Modal show={isDeleteModalOpen} onClose={closeDeleteModal}>
                <div className="p-6">
                    <h2 className="text-lg font-medium text-gray-900">
                        ¿Estás seguro de eliminar esta dirección?
                    </h2>

                    <p className="mt-1 text-sm text-gray-600">
                        Una vez eliminada, no podrás recuperar esta dirección. Si tienes pedidos pendientes a esta dirección, contáctanos.
                    </p>

                    <div className="mt-6 flex justify-end gap-3">
                        <SecondaryButton onClick={closeDeleteModal}>
                            Cancelar
                        </SecondaryButton>

                        <DangerButton onClick={confirmDeleteAddress}>
                            Eliminar Dirección
                        </DangerButton>
                    </div>
                </div>
            </Modal>
        </BaseLayout>
    );
}
