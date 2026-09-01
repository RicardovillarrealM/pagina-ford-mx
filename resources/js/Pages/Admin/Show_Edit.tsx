import { Head, useForm, Link, router } from '@inertiajs/react';
import React, { useState, useEffect } from 'react';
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

interface Order {
    id: number;
    created_at: string;
    total: number;
    estado: string;
    items_count: number;
}

interface ShowEditProps {
    auth: { user: { name: string; email: string; } };
    client: ClientData;
    orders?: Order[]; // Opcional porque puede no venir si no lo mandamos siempre, pero el controlador lo manda
    success?: string;
    error?: string;
}

// --- Subcomponentes de Pestañas ---
const ClientOrdersTab: React.FC<{ clientId: number; orders: Order[] }> = ({ clientId, orders }) => {

    // Polling Mechanism
    useEffect(() => {
        const interval = setInterval(() => {
            router.reload({
                only: ['orders'], // Solo recargar la prop 'orders'
            });
        }, 10000); // 10 segundos

        return () => clearInterval(interval);
    }, []);

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center border-b dark:border-gray-700 pb-4">
                <div>
                    <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Historial de Pedidos <span className="text-xs font-normal text-gray-500 dark:text-gray-400 ml-2 animate-pulse">• Actualización en tiempo real</span></h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                        Visualizando pedidos asociados al cliente #{clientId}
                    </p>
                </div>

                <Link
                    href={route('admin.orders.index')}
                    className="inline-flex items-center px-4 py-2 bg-indigo-600 border border-transparent rounded-md font-semibold text-xs text-white uppercase tracking-widest hover:bg-indigo-700 active:bg-indigo-900 focus:outline-none focus:border-indigo-900 focus:ring ring-indigo-300 disabled:opacity-25 transition ease-in-out duration-150"
                >
                    <ShoppingBag className="w-4 h-4 mr-2" />
                    Ir a Pedidos
                </Link>
            </div>

            {/* --- LISTA DE PEDIDOS --- */}
            <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden transition-colors">
                {orders.length === 0 ? (
                    <div className="p-12 text-center">
                        <div className="text-gray-400 dark:text-gray-500 mb-2 flex justify-center">
                            <ShoppingBag className="w-12 h-12 opacity-20" />
                        </div>
                        <h4 className="font-medium text-gray-900 dark:text-white">Sin historial reciente</h4>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                            Este cliente aún no ha realizado compras registradas.
                        </p>
                    </div>
                ) : (
                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                        <thead className="bg-gray-50 dark:bg-gray-700/50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider"># Pedido</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Fecha</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Total</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Estado</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Items</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                            {orders.map((order) => (
                                <tr key={order.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                                        #{order.id}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                                        {new Date(order.created_at).toLocaleDateString('es-MX', {
                                            year: 'numeric',
                                            month: 'short',
                                            day: 'numeric',
                                            hour: '2-digit',
                                            minute: '2-digit'
                                        })}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900 dark:text-white">
                                        ${Number(order.total).toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                                        ${order.estado === 'entregado' ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300' :
                                                order.estado === 'pagado' ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-800 dark:text-emerald-300' :
                                                    order.estado === 'en_camino' ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-300' :
                                                        order.estado === 'procesando' ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300' :
                                                            order.estado === 'pendiente' ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300' :
                                                                'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300' // cancelado
                                            }`}>
                                            {order.estado === 'en_camino' ? 'En Camino' : order.estado.charAt(0).toUpperCase() + order.estado.slice(1)}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                                        {order.items_count} producto(s)
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
};

const ClientPaymentsTab: React.FC<{ client: ClientData }> = ({ client }) => (
    <div>
        <h3 className="text-lg font-semibold mb-3 text-gray-800 dark:text-white">Información de Suscripción</h3>
        <div className="space-y-3 text-sm text-gray-600 dark:text-gray-300">
            <p><strong className="text-gray-900 dark:text-gray-200">ID de Stripe:</strong> {client.stripe_id || 'No registrado'}</p>
            <p><strong className="text-gray-900 dark:text-gray-200">Método de Pago:</strong> {client.pm_type ? `${client.pm_type.toUpperCase()} (**** ${client.pm_last_four})` : 'N/A'}</p>
        </div>
    </div>
);

// --- Componente Principal ---
export default function ClientShowEdit({ auth, client, orders = [], success, error }: ShowEditProps) {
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

            <div className="flex bg-gray-50 dark:bg-gray-950 min-h-screen transition-colors duration-300">
                <Sidebar />
                <main className="flex-1 p-3 sm:p-6 lg:p-8 min-w-0 w-full overflow-x-hidden">
                    <AdminHeader />

                    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700 p-4 sm:p-6 max-w-4xl mx-auto transition-colors">

                        {/* --- ENCABEZADO SUPERIOR --- */}
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 border-b dark:border-gray-700 pb-4">
                            <div>
                                <h1 className="text-xl sm:text-3xl font-bold text-gray-800 dark:text-white">
                                    {client.name}
                                </h1>
                                <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 flex items-center gap-2 mt-1">
                                    <span>ID: #{client.id}</span>
                                    <span className="text-gray-300 dark:text-gray-600">|</span>
                                    {isEditing ? (
                                        <span className="text-amber-600 dark:text-amber-400 font-bold bg-amber-50 dark:bg-amber-900/30 px-2 py-0.5 rounded text-xs">EDICIÓN HABILITADA</span>
                                    ) : (
                                        <span className="text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 px-2 py-0.5 rounded text-xs">Modo Lectura</span>
                                    )}
                                </p>
                            </div>

                            <div className="flex gap-2 sm:gap-3">
                                {/* Botón VOLVER (Siempre visible) */}
                                <Link
                                    href={route('admin.clients.index')}
                                    className="inline-flex items-center px-3 sm:px-4 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md font-semibold text-xs text-gray-700 dark:text-gray-200 uppercase tracking-widest shadow-sm hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none transition ease-in-out duration-150"
                                >
                                    <ArrowLeft className="w-4 h-4 mr-1 sm:mr-2" />
                                    Volver
                                </Link>

                                {/* Botón EDITAR (Solo visible si NO estamos editando) */}
                                {!isEditing && (
                                    <SecondaryButton onClick={() => setIsEditing(true)}>
                                        <Edit className="w-4 h-4 mr-1 sm:mr-2" />
                                        Editar Datos
                                    </SecondaryButton>
                                )}
                            </div>
                        </div>

                        {/* --- MENSAJES FLASH --- */}
                        {success && <div className="mb-4 bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 p-3 rounded text-sm font-medium">{success}</div>}
                        {error && <div className="mb-4 bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300 p-3 rounded text-sm font-medium">{error}</div>}

                        {/* --- PESTAÑAS --- */}
                        <div className="flex border-b dark:border-gray-700 mb-6">
                            <button
                                onClick={() => setActiveTab('details')}
                                className={`py-2 px-4 text-sm font-medium transition-colors ${activeTab === 'details' ? 'border-b-2 border-indigo-600 text-indigo-600 dark:text-indigo-400' : 'text-gray-500 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400'}`}
                            >
                                Detalles Personales
                            </button>
                            <button
                                onClick={() => setActiveTab('orders')}
                                className={`py-2 px-4 text-sm font-medium transition-colors ${activeTab === 'orders' ? 'border-b-2 border-indigo-600 text-indigo-600 dark:text-indigo-400' : 'text-gray-500 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400'}`}
                            >
                                Pedidos
                            </button>
                            <button
                                onClick={() => setActiveTab('payments')}
                                className={`py-2 px-4 text-sm font-medium transition-colors ${activeTab === 'payments' ? 'border-b-2 border-indigo-600 text-indigo-600 dark:text-indigo-400' : 'text-gray-500 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400'}`}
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
                                            <InputLabel htmlFor="name" value="Nombre Completo" className="dark:text-gray-300" />
                                            <TextInput
                                                id="name"
                                                value={data.name}
                                                onChange={(e) => setData('name', e.target.value)}
                                                className="mt-1 block w-full disabled:bg-gray-100 dark:disabled:bg-gray-700 disabled:text-gray-500 dark:disabled:text-gray-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white dark:focus:ring-indigo-500 dark:focus:border-indigo-500"
                                                disabled={!isEditing}
                                            />
                                            <InputError message={errors.name} className="mt-2" />
                                        </div>

                                        {/* 2. Email */}
                                        <div>
                                            <InputLabel htmlFor="email" value="Correo Electrónico" className="dark:text-gray-300" />
                                            <TextInput
                                                id="email"
                                                value={data.email}
                                                onChange={(e) => setData('email', e.target.value)}
                                                className="mt-1 block w-full disabled:bg-gray-100 dark:disabled:bg-gray-700 disabled:text-gray-500 dark:disabled:text-gray-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white dark:focus:ring-indigo-500 dark:focus:border-indigo-500"
                                                disabled={!isEditing}
                                            />
                                            <InputError message={errors.email} className="mt-2" />
                                        </div>

                                        {/* 3. Contraseña (Visible siempre, pero bloqueada en lectura) */}
                                        <div className="relative">
                                            <InputLabel
                                                htmlFor="password"
                                                value={isEditing ? "Nueva Contraseña (Opcional)" : "Contraseña"}
                                                className="dark:text-gray-300"
                                            />
                                            <div className="relative mt-1">
                                                <TextInput
                                                    id="password"
                                                    type={showPassword ? "text" : "password"}
                                                    value={isEditing ? data.password : "********"}
                                                    onChange={(e) => setData('password', e.target.value)}
                                                    className="block w-full pr-10 disabled:bg-gray-100 dark:disabled:bg-gray-700 disabled:text-gray-500 dark:disabled:text-gray-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white dark:focus:ring-indigo-500 dark:focus:border-indigo-500"
                                                    placeholder={isEditing ? "Dejar vacío para no cambiar" : ""}
                                                    disabled={!isEditing}
                                                    autoComplete="new-password"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => setShowPassword(!showPassword)}
                                                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-indigo-600 dark:text-gray-500 dark:hover:text-indigo-400"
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
                                                    className="dark:text-gray-300"
                                                />
                                                <TextInput
                                                    id="password_confirmation"
                                                    type={showPassword ? "text" : "password"}
                                                    value={data.password_confirmation}
                                                    onChange={(e) => setData('password_confirmation', e.target.value)}
                                                    className="mt-1 block w-full dark:bg-gray-700 dark:border-gray-600 dark:text-white dark:focus:ring-indigo-500 dark:focus:border-indigo-500"
                                                    placeholder="Repite la nueva contraseña"
                                                />
                                                {/* No necesitamos disabled={!isEditing} aquí porque el campo literalmente desaparece si no estás editando */}
                                            </div>
                                        )}
                                    </div>

                                    {/* Botones Guardar/Cancelar */}
                                    {isEditing && (
                                        <div className="flex items-center gap-4 pt-6 border-t dark:border-gray-700 mt-4 bg-yellow-50 dark:bg-yellow-900/10 p-4 rounded-lg">
                                            <PrimaryButton disabled={processing} className="dark:bg-indigo-600 dark:hover:bg-indigo-700">
                                                Guardar Cambios
                                            </PrimaryButton>

                                            <button
                                                type="button"
                                                onClick={cancelEdit}
                                                className="text-sm text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white underline font-medium"
                                            >
                                                Cancelar Edición
                                            </button>
                                        </div>
                                    )}
                                </form>
                            )}

                            {activeTab === 'orders' && <ClientOrdersTab clientId={client.id} orders={orders} />}
                            {activeTab === 'payments' && <ClientPaymentsTab client={client} />}
                        </div>
                    </div>
                </main>
            </div>
        </>
    );
}