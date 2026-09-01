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
        <div className="flex bg-gray-50 dark:bg-gray-950 min-h-screen transition-colors duration-300">
            <Head title="Crear Nuevo Cliente" />
            <Sidebar />

            <main className="flex-1 p-3 sm:p-6 lg:p-8 min-w-0 w-full overflow-x-hidden">
                <AdminHeader title="Crear Cliente" />

                <div className="max-w-2xl mx-auto bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700 p-4 sm:p-6 transition-colors">
                    <div className="mb-6 border-b dark:border-gray-700 pb-4">
                        <h1 className="text-xl sm:text-2xl font-bold text-gray-800 dark:text-white">Registrar Nuevo Cliente</h1>
                        <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-1">Ingresa la información básica para dar de alta al usuario.</p>
                    </div>

                    <form onSubmit={submit} className="space-y-4">
                        {/* Nombre */}
                        <div>
                            <InputLabel htmlFor="name" value="Nombre Completo" className="dark:text-gray-300" />
                            <TextInput
                                id="name"
                                value={data.name}
                                onChange={(e) => setData('name', e.target.value)}
                                className="mt-1 block w-full dark:bg-gray-700 dark:border-gray-600 dark:text-white dark:focus:ring-indigo-500 dark:focus:border-indigo-500"
                                required
                            />
                            <InputError message={errors.name} className="mt-2" />
                        </div>

                        {/* Email */}
                        <div>
                            <InputLabel htmlFor="email" value="Correo Electrónico" className="dark:text-gray-300" />
                            <TextInput
                                id="email"
                                type="email"
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                className="mt-1 block w-full dark:bg-gray-700 dark:border-gray-600 dark:text-white dark:focus:ring-indigo-500 dark:focus:border-indigo-500"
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
                            <InputLabel htmlFor="password" value="Contraseña" className="dark:text-gray-300" />
                            <div className="relative mt-1">
                                <TextInput
                                    id="password"
                                    type={showPassword ? "text" : "password"}
                                    value={data.password}
                                    onChange={(e) => setData('password', e.target.value)}
                                    className="block w-full pr-10 dark:bg-gray-700 dark:border-gray-600 dark:text-white dark:focus:ring-indigo-500 dark:focus:border-indigo-500"
                                    required
                                    autoComplete="new-password"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-indigo-600 dark:text-gray-500 dark:hover:text-indigo-400 focus:outline-none"
                                    tabIndex={-1} // Para que el tab no se detenga en el ojito
                                >
                                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                            </div>
                            <InputError message={errors.password} className="mt-2" />
                        </div>

                        {/* Confirmar Contraseña  */}
                        <div className="relative">
                            <InputLabel htmlFor="password_confirmation" value="Confirmar Contraseña" className="dark:text-gray-300" />
                            <TextInput
                                id="password_confirmation"
                                type={showPassword ? "text" : "password"} // Usa el mismo toggle
                                value={data.password_confirmation}
                                onChange={(e) => setData('password_confirmation', e.target.value)}
                                className="mt-1 block w-full dark:bg-gray-700 dark:border-gray-600 dark:text-white dark:focus:ring-indigo-500 dark:focus:border-indigo-500"
                                required
                            />
                            {/* Generalmente el error sale en el campo password principal, pero por si acaso */}
                        </div>

                        {/* Botones */}
                        <div className="flex items-center justify-end gap-4 pt-4 border-t dark:border-gray-700 mt-6">
                            <Link
                                href={route('admin.clients.index')}
                                className="text-sm text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white underline"
                            >
                                Cancelar
                            </Link>

                            <PrimaryButton disabled={processing} className="dark:bg-indigo-600 dark:hover:bg-indigo-700">
                                Crear Usuario
                            </PrimaryButton>
                        </div>
                    </form>
                </div>
            </main>
        </div>
    );
}