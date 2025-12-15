import React, { useState } from 'react';
import { Head, useForm, Link } from '@inertiajs/react';
import Sidebar from '@/Components_Admin/Sidebar';
import AdminHeader from '@/Components_Admin/AdminHeader';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton'; 
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import InputError from '@/Components/InputError';
import { ArrowLeft, Edit, Eye, EyeOff } from 'lucide-react';  
import { ShoppingBag } from 'lucide-react';
import Swal from 'sweetalert2';

// --- Interfaces de Tipado ---
interface ClientData {
    id: number;
    name: string;
    email: string;
    rol: 'admin' | 'cliente';
    // Datos de Stripe/Suscripción
    stripe_id: string | null;
    pm_type: string | null;
    pm_last_four: string | null;
    trial_ends_at: string | null;
    created_at: string;
}

interface ShowEditProps {
    auth: { user: { name: string; email: string; } };
    client: ClientData;
    success?: string;
    error?: string;
}

// --- Subcomponentes de Pestañas ---
const ClientOrdersTab: React.FC<{ clientId: number }> = ({ clientId }) => (
    <div className="space-y-6">
        <div className="flex justify-between items-center border-b pb-4">
            <div>
                <h3 className="text-lg font-semibold text-gray-800">Historial de Pedidos</h3>
                <p className="text-sm text-gray-500">
                    Visualizando pedidos asociados al cliente #{clientId}
                </p>
            </div>
            
            {/* BOTÓN: Al tocarlo lleva a la página general de pedidos */}
            <Link
                href={route('admin.orders.index')} 
                className="inline-flex items-center px-4 py-2 bg-indigo-600 border border-transparent rounded-md font-semibold text-xs text-white uppercase tracking-widest hover:bg-indigo-700 active:bg-indigo-900 focus:outline-none focus:border-indigo-900 focus:ring ring-indigo-300 disabled:opacity-25 transition ease-in-out duration-150"
            >
                <ShoppingBag className="w-4 h-4 mr-2" />
                Ir a Pedidos
            </Link>
        </div>

        {/* --- CONTENIDO DEL HISTORIAL (Aquí "sigue apareciendo lo de historial") --- */}
        <div className="bg-gray-50 p-6 border border-gray-200 rounded-lg text-center">
            {/* Aquí iría tu tabla real de pedidos si cargaras los datos */}
            <div className="text-gray-400 mb-2 flex justify-center">
                <ShoppingBag className="w-12 h-12 opacity-20" />
            </div>
            <h4 className="font-medium text-gray-900">Sin historial reciente</h4>
            <p className="text-sm text-gray-500 mt-1">
                Este cliente aún no ha realizado compras registradas en el sistema.
            </p>
        </div>
    </div>
    
);

const ClientPaymentsTab: React.FC<{ client: ClientData }> = ({ client }) => (
    <div>
        <h3 className="text-lg font-semibold mb-3">Información de Suscripción</h3>
        <div className="space-y-3 text-sm">
            <p><strong>ID de Stripe:</strong> {client.stripe_id || 'No registrado'}</p>
            <p><strong>Método de Pago:</strong> {client.pm_type ? `${client.pm_type.toUpperCase()} (**** ${client.pm_last_four})` : 'N/A'}</p>
        </div>
    </div>
);

// --- Componente Principal ---
export default function ClientShowEdit({ auth, client, success, error }: ShowEditProps) {
    // Estados de la interfaz
    const [activeTab, setActiveTab] = useState<'details' | 'orders' | 'payments'>('details');
    const [isEditing, setIsEditing] = useState(false); // Controla bloqueo/desbloqueo
    const [showPassword, setShowPassword] = useState(false); // Controla visibilidad de password

    // Configuración del formulario
    const { data, setData, put, processing, errors, reset } = useForm({
        name: client.name,
        email: client.email,
        password: '', // Inicia vacío
        password_confirmation: '',
    });

    // Enviar cambios
    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        put(route('admin.clients.update', client.id), {
            onSuccess: () => {
                setIsEditing(false); // Bloquear de nuevo al guardar
                reset('password', 'password_confirmation');   // Limpiar campo password
                setShowPassword(false);
            },
        });
    };

    // Cancelar edición
    const cancelEdit = () => {
        setIsEditing(false);
        setShowPassword(false);
        reset(); // Revertir los cambios a lo que estaba en BD
    };

    return (
        <>
            <Head title={`Cliente ${client.name}`} />

            <div className="flex bg-gray-50 min-h-screen">
                <Sidebar />
                <main className="flex-1 p-8">
                    <AdminHeader />
                    
                    <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6 max-w-4xl mx-auto">
                        
                        {/* --- ENCABEZADO SUPERIOR --- */}
                        <div className="flex justify-between items-start mb-6 border-b pb-4">
                            <div>
                                <h1 className="text-3xl font-bold text-gray-800">
                                    {client.name}
                                </h1>
                                <p className="text-sm text-gray-500 flex items-center gap-2 mt-1">
                                    <span>ID: #{client.id}</span>
                                    <span className="text-gray-300">|</span>
                                    {isEditing ? (
                                        <span className="text-amber-600 font-bold bg-amber-50 px-2 py-0.5 rounded text-xs">EDICIÓN HABILITADA</span>
                                    ) : (
                                        <span className="text-gray-500 bg-gray-100 px-2 py-0.5 rounded text-xs">Modo Lectura</span>
                                    )}
                                </p>
                            </div>

                            <div className="flex gap-3">
                                {/* Botón VOLVER (Siempre visible) */}
                                <Link
                                    href={route('admin.clients.index')}
                                    className="inline-flex items-center px-4 py-2 bg-white border border-gray-300 rounded-md font-semibold text-xs text-gray-700 uppercase tracking-widest shadow-sm hover:bg-gray-50 focus:outline-none transition ease-in-out duration-150"
                                >
                                    <ArrowLeft className="w-4 h-4 mr-2" />
                                    Volver
                                </Link>

                                {/* Botón EDITAR (Solo visible si NO estamos editando) */}
                                {!isEditing && (
                                    <SecondaryButton onClick={() => setIsEditing(true)}>
                                        <Edit className="w-4 h-4 mr-2" />
                                        Editar Datos
                                    </SecondaryButton>
                                )}
                            </div>
                        </div>

                        {/* --- MENSAJES FLASH --- */}
                        {success && <div className="mb-4 bg-green-100 text-green-800 p-3 rounded text-sm font-medium">{success}</div>}
                        {error && <div className="mb-4 bg-red-100 text-red-800 p-3 rounded text-sm font-medium">{error}</div>}
                        
                        {/* --- PESTAÑAS --- */}
                        <div className="flex border-b mb-6">
                            <button
                                onClick={() => setActiveTab('details')}
                                className={`py-2 px-4 text-sm font-medium transition-colors ${activeTab === 'details' ? 'border-b-2 border-indigo-600 text-indigo-600' : 'text-gray-500 hover:text-indigo-600'}`}
                            >
                                Detalles Personales
                            </button>
                            <button
                                onClick={() => setActiveTab('orders')}
                                className={`py-2 px-4 text-sm font-medium transition-colors ${activeTab === 'orders' ? 'border-b-2 border-indigo-600 text-indigo-600' : 'text-gray-500 hover:text-indigo-600'}`}
                            >
                                Pedidos
                            </button>
                            <button
                                onClick={() => setActiveTab('payments')}
                                className={`py-2 px-4 text-sm font-medium transition-colors ${activeTab === 'payments' ? 'border-b-2 border-indigo-600 text-indigo-600' : 'text-gray-500 hover:text-indigo-600'}`}
                            >
                                Pagos
                            </button>
                        </div>

                        {/* --- CONTENIDO --- */}
                        <div className="p-2">
                            {activeTab === 'details' && (
                                // ... (imports y lógica anterior igual)

                                // Dentro del return, en la parte del formulario:
                                <form onSubmit={submit} className="space-y-6">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        
                                        {/* 1. Nombre */}
                                        <div>
                                            <InputLabel htmlFor="name" value="Nombre Completo" />
                                            <TextInput
                                                id="name"
                                                value={data.name}
                                                onChange={(e) => setData('name', e.target.value)}
                                                className="mt-1 block w-full disabled:bg-gray-100 disabled:text-gray-500"
                                                disabled={!isEditing}
                                            />
                                            <InputError message={errors.name} className="mt-2" />
                                        </div>

                                        {/* 2. Email */}
                                        <div>
                                            <InputLabel htmlFor="email" value="Correo Electrónico" />
                                            <TextInput
                                                id="email"
                                                value={data.email}
                                                onChange={(e) => setData('email', e.target.value)}
                                                className="mt-1 block w-full disabled:bg-gray-100 disabled:text-gray-500"
                                                disabled={!isEditing}
                                            />
                                            <InputError message={errors.email} className="mt-2" />
                                        </div>

                                        {/* 3. Contraseña (Visible siempre, pero bloqueada en lectura) */}
                                        <div className="relative">
                                            <InputLabel 
                                                htmlFor="password" 
                                                value={isEditing ? "Nueva Contraseña (Opcional)" : "Contraseña"} 
                                            />
                                            <div className="relative mt-1">
                                                <TextInput
                                                    id="password"
                                                    type={showPassword ? "text" : "password"}
                                                    value={isEditing ? data.password : "********"} 
                                                    onChange={(e) => setData('password', e.target.value)}
                                                    className="block w-full pr-10 disabled:bg-gray-100 disabled:text-gray-500"
                                                    placeholder={isEditing ? "Dejar vacío para no cambiar" : ""}
                                                    disabled={!isEditing}
                                                    autoComplete="new-password"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => setShowPassword(!showPassword)}
                                                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-indigo-600"
                                                >
                                                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                                </button>
                                            </div>
                                            <InputError message={errors.password} className="mt-2" />
                                        </div>

                                        {/* 4. CONFIRMAR CONTRASEÑA (SOLO VISIBLE AL EDITAR) */}
                                        {isEditing && (
                                            <div className="relative fade-in"> {/* fade-in es opcional para animación */}
                                                <InputLabel 
                                                    htmlFor="password_confirmation" 
                                                    value="Confirmar Nueva Contraseña" 
                                                />
                                                <TextInput
                                                    id="password_confirmation"
                                                    type={showPassword ? "text" : "password"}
                                                    value={data.password_confirmation}
                                                    onChange={(e) => setData('password_confirmation', e.target.value)}
                                                    className="mt-1 block w-full"
                                                    placeholder="Repite la nueva contraseña"
                                                />
                                                {/* No necesitamos disabled={!isEditing} aquí porque el campo literalmente desaparece si no estás editando */}
                                            </div>
                                        )}
                                    </div>

                                    {/* Botones Guardar/Cancelar */}
                                    {isEditing && (
                                        <div className="flex items-center gap-4 pt-6 border-t mt-4 bg-yellow-50 p-4 rounded-lg">
                                            <PrimaryButton disabled={processing}>
                                                Guardar Cambios
                                            </PrimaryButton>

                                            <button
                                                type="button"
                                                onClick={cancelEdit}
                                                className="text-sm text-gray-600 hover:text-gray-900 underline font-medium"
                                            >
                                                Cancelar Edición
                                            </button>
                                        </div>
                                    )}
                                </form>
                            )}
                            
                            {activeTab === 'orders' && <ClientOrdersTab clientId={client.id}/>}
                            {activeTab === 'payments' && <ClientPaymentsTab client={client} />}
                        </div>
                    </div>
                </main>
            </div>
        </>
    );
}