import React, { useState } from 'react';
import { Head, useForm, Link } from '@inertiajs/react';
import Sidebar from '@/Components_Admin/Sidebar';
import AdminHeader from '@/Components_Admin/AdminHeader';
import PrimaryButton from '@/Components/PrimaryButton';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import InputError from '@/Components/InputError';
import { Eye, EyeOff } from 'lucide-react';

export default function CreateClient() {
    const [showPassword, setShowPassword] = useState(false);
    const { data, setData, post, processing, errors } = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('admin.clients.store'));
    };

    return (
        <div className="flex bg-gray-50 min-h-screen">
            <Head title="Crear Nuevo Cliente" />
            <Sidebar />
            
            <main className="flex-1 p-8">
                <AdminHeader />
                
                <div className="max-w-2xl mx-auto bg-white rounded-xl shadow-lg border border-gray-100 p-6">
                    <div className="mb-6 border-b pb-4">
                        <h1 className="text-2xl font-bold text-gray-800">Registrar Nuevo Cliente</h1>
                        <p className="text-sm text-gray-500">Ingresa la información básica para dar de alta al usuario.</p>
                    </div>

                    <form onSubmit={submit} className="space-y-4">
                        {/* Nombre */}
                        <div>
                            <InputLabel htmlFor="name" value="Nombre Completo" />
                            <TextInput
                                id="name"
                                value={data.name}
                                onChange={(e) => setData('name', e.target.value)}
                                className="mt-1 block w-full"
                                required
                            />
                            <InputError message={errors.name} className="mt-2" />
                        </div>

                        {/* Email */}
                        <div>
                            <InputLabel htmlFor="email" value="Correo Electrónico" />
                            <TextInput
                                id="email"
                                type="email"
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                className="mt-1 block w-full"
                                required
                            />
                            <InputError message={errors.email} className="mt-2" />
                        </div>

                        {/* Teléfono */}
                        {/* <div>
                            <InputLabel htmlFor="phone" value="Teléfono" />
                            <TextInput
                                id="phone"
                                value={data.phone}
                                onChange={(e) => setData('phone', e.target.value)}
                                className="mt-1 block w-full"
                            />
                            <InputError message={errors.phone} className="mt-2" />
                        </div> */}

                        {/* Contraseña */}
                        <div className="relative">
                            <InputLabel htmlFor="password" value="Contraseña" />
                            <div className="relative mt-1">
                                <TextInput
                                    id="password"
                                    type={showPassword ? "text" : "password"}
                                    value={data.password}
                                    onChange={(e) => setData('password', e.target.value)}
                                    className="block w-full pr-10"
                                    required
                                    autoComplete="new-password"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-indigo-600 focus:outline-none"
                                    tabIndex={-1} // Para que el tab no se detenga en el ojito
                                >
                                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                            </div>
                            <InputError message={errors.password} className="mt-2" />
                        </div>

                        {/* Confirmar Contraseña  */}
                        <div className="relative">
                            <InputLabel htmlFor="password_confirmation" value="Confirmar Contraseña" />
                            <TextInput
                                id="password_confirmation"
                                type={showPassword ? "text" : "password"} // Usa el mismo toggle
                                value={data.password_confirmation}
                                onChange={(e) => setData('password_confirmation', e.target.value)}
                                className="mt-1 block w-full"
                                required
                            />
                            {/* Generalmente el error sale en el campo password principal, pero por si acaso */}
                        </div>

                        {/* Botones */}
                        <div className="flex items-center justify-end gap-4 pt-4 border-t mt-6">
                            <Link
                                href={route('admin.clients.index')}
                                className="text-sm text-gray-600 hover:text-gray-900 underline"
                            >
                                Cancelar
                            </Link>
                            
                            <PrimaryButton disabled={processing}>
                                Crear Usuario
                            </PrimaryButton>
                        </div>
                    </form>
                </div>
            </main>
        </div>
    );
}