import React, { useState, useEffect } from 'react';
import { Head, router, usePage } from '@inertiajs/react';
import Sidebar from '@/Components_Admin/Sidebar';
import AdminHeader from '@/Components_Admin/AdminHeader';
import { ClipboardList, CheckCircle } from 'lucide-react';
import { showAlert, showToast } from '@/Utils/Alert';

interface OrderDetails {
    id: number;
    customer_name: string;
    status: string;
    total: number;
    items: {
        name: string;
        quantity: number;
        price: number;
        image: string | null;
    }[];
}

export default function PickupVerification({ fetchedOrder }: { fetchedOrder?: OrderDetails }) {
    const [token, setToken] = useState('');
    const [loading, setLoading] = useState(false);
    const { flash } = usePage<any>().props;

    // Resetear token si la orden fue verificada exitosamente
    useEffect(() => {
        if (flash?.success && !fetchedOrder) {
            setToken('');
        }
    }, [flash, fetchedOrder]);

    const handleLookup = (e: React.FormEvent) => {
        e.preventDefault();
        if (!token || token.length !== 6) {
            showAlert({ icon: 'warning', title: 'Código Inválido', text: 'El código debe tener 6 caracteres.' });
            return;
        }

        setLoading(true);
        router.post(route('admin.orders.lookupToken'), { pickup_token: token }, {
            onFinish: () => setLoading(false),
            onError: (errors) => {
                showAlert({ icon: 'error', title: 'Error', text: errors.pickup_token || 'Código no encontrado.' });
            }
        });
    };

    const handleConfirm = () => {
        if (!fetchedOrder) return;
        setLoading(true);
        router.post(route('admin.orders.verifyToken'), { pickup_token: token }, { // Usamos el token del estado o de fetchedOrder? Mejor el del estado que es el input
            onSuccess: () => {
                showToast('¡Entregado! El pedido ha sido marcado como entregado.', 'success');
                // Redirigir o limpiar estado
                setToken('');
                // Al ser Inertia, onSuccess podría limpiar fetchedOrder si el backend redirige back().
                // Pero verifyToken retorna back() normal.
                // Para limpiar la vista, podemos navegar a la misma ruta sin props.
                router.get(route('admin.pickup-verification'));
            },
            onFinish: () => setLoading(false)
        });
    };

    const handleCancel = () => {
        setToken('');
        router.get(route('admin.pickup-verification'));
    };

    return (
        <div className="flex bg-gray-50 dark:bg-gray-950 min-h-screen transition-colors duration-300">
            <Head title="Entregas Pickup" />
            <Sidebar />

            <main className="flex-1 p-3 sm:p-6 lg:p-8 min-w-0 w-full overflow-x-hidden flex flex-col">
                <AdminHeader title="Entregas Pickup" />

                <div className="flex-1 flex items-center justify-center py-4">
                    {fetchedOrder ? (
                        <div className="bg-white dark:bg-gray-800 p-5 sm:p-8 rounded-xl sm:rounded-2xl shadow-xl max-w-2xl w-full border border-gray-100 dark:border-gray-700 animate-in fade-in zoom-in duration-300 transition-colors">
                            <div className="text-center mb-6">
                                <div className="bg-green-100 dark:bg-green-900/30 p-3 rounded-full w-14 h-14 sm:w-16 sm:h-16 mx-auto mb-4 flex items-center justify-center">
                                    <CheckCircle className="w-7 h-7 sm:w-8 sm:h-8 text-green-600 dark:text-green-400" />
                                </div>
                                <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">Verificar Pedido #{fetchedOrder.id}</h2>
                                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Confirma los detalles con el cliente antes de entregar.</p>
                            </div>

                            <div className="grid grid-cols-2 gap-4 sm:gap-6 mb-6 bg-gray-50 dark:bg-gray-700/50 p-4 sm:p-6 rounded-xl border border-gray-100 dark:border-gray-700 transition-colors">
                                <div>
                                    <p className="text-xs font-bold text-gray-400 dark:text-gray-400 uppercase tracking-wider mb-1">Cliente</p>
                                    <p className="text-base sm:text-lg font-bold text-gray-900 dark:text-white truncate">{fetchedOrder.customer_name}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-xs font-bold text-gray-400 dark:text-gray-400 uppercase tracking-wider mb-1">Total</p>
                                    <p className="text-base sm:text-lg font-bold text-blue-600 dark:text-blue-400">${Number(fetchedOrder.total).toLocaleString()}</p>
                                </div>
                                <div className="col-span-2">
                                    <p className="text-xs font-bold text-gray-400 dark:text-gray-400 uppercase tracking-wider mb-1">Estado Actual</p>
                                    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase inline-block ${fetchedOrder.status === 'pagado' ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300' :
                                        fetchedOrder.status === 'entregado' ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300' : 'bg-gray-100 dark:bg-gray-600 text-gray-700 dark:text-gray-300'
                                        }`}>
                                        {fetchedOrder.status}
                                    </span>
                                </div>
                            </div>

                            <div className="mb-6 sm:mb-8">
                                <p className="text-xs font-bold text-gray-400 dark:text-gray-400 uppercase tracking-wider mb-3">Productos ({fetchedOrder.items.length})</p>
                                <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                                    {fetchedOrder.items.map((item, idx) => (
                                        <div key={idx} className="flex items-center gap-3 sm:gap-4 p-3 bg-white dark:bg-gray-700/50 border border-gray-100 dark:border-gray-600 rounded-lg shadow-sm transition-colors">
                                            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gray-100 dark:bg-gray-600 rounded-lg flex-shrink-0 overflow-hidden">
                                                {item.image ? (
                                                    <img src={item.image} className="w-full h-full object-cover" alt={item.name} />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center text-gray-300 dark:text-gray-500 text-xs">Sin Foto</div>
                                                )}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="font-bold text-xs sm:text-sm text-gray-800 dark:text-gray-200 truncate">{item.name}</p>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">Cantidad: {item.quantity}</p>
                                            </div>
                                            <div className="font-bold text-xs sm:text-sm text-gray-900 dark:text-white flex-shrink-0">
                                                ${Number(item.price).toLocaleString()}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
                                <button
                                    onClick={handleCancel}
                                    className="flex-1 py-3 px-4 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 font-bold rounded-xl hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors text-sm"
                                >
                                    Cancelar
                                </button>
                                <button
                                    onClick={handleConfirm}
                                    disabled={loading || fetchedOrder.status === 'entregado'}
                                    className="flex-1 py-3 px-4 bg-blue-600 dark:bg-blue-500 text-white font-bold rounded-xl hover:bg-blue-700 dark:hover:bg-blue-600 shadow-lg hover:shadow-blue-500/30 transition-all active:scale-95 disabled:opacity-50 disabled:pointer-events-none text-sm"
                                >
                                    {loading ? 'Procesando...' : fetchedOrder.status === 'entregado' ? 'Pedido Ya Entregado' : 'Confirmar Entrega'}
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="bg-white dark:bg-gray-800 p-6 sm:p-10 rounded-xl sm:rounded-2xl shadow-xl max-w-lg w-full text-center border border-gray-100 dark:border-gray-700 animate-in fade-in zoom-in duration-300 transition-colors">
                            <div className="bg-blue-100 dark:bg-blue-900/30 p-3 sm:p-4 rounded-full w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-5 sm:mb-6 flex items-center justify-center">
                                <ClipboardList className="w-8 h-8 sm:w-10 sm:h-10 text-blue-600 dark:text-blue-400" />
                            </div>

                            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mb-2">Entregas Pickup</h1>
                            <p className="text-sm sm:text-base text-gray-500 dark:text-gray-400 mb-6 sm:mb-8">Ingresa el código único de 6 caracteres del cliente para verificar y entregar.</p>

                            <form onSubmit={handleLookup} className="space-y-4 sm:space-y-6">
                                <div>
                                    <input
                                        type="text"
                                        value={token}
                                        onChange={(e) => setToken(e.target.value.toUpperCase())}
                                        maxLength={6}
                                        placeholder="EJ: A1B2C3"
                                        className="w-full text-center text-2xl sm:text-3xl font-mono tracking-[0.3em] sm:tracking-[0.5em] font-bold p-3 sm:p-4 rounded-xl border-2 border-gray-200 dark:border-gray-600 focus:border-blue-600 dark:focus:border-blue-500 focus:ring-0 uppercase placeholder:text-gray-300 dark:placeholder:text-gray-600 placeholder:tracking-normal placeholder:font-normal placeholder:text-lg sm:placeholder:text-xl transition-all bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                        autoFocus
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={loading || token.length < 6}
                                    className="w-full bg-blue-600 dark:bg-blue-500 text-white font-bold py-3.5 sm:py-4 rounded-xl text-base sm:text-lg hover:bg-blue-700 dark:hover:bg-blue-600 active:scale-95 transition-all disabled:opacity-50 disabled:pointer-events-none shadow-lg flex items-center justify-center gap-2"
                                >
                                    {loading ? 'Verificando...' : (
                                        <>
                                            <ClipboardList className="w-5 h-5 sm:w-6 sm:h-6" />
                                            Verificar Código
                                        </>
                                    )}
                                </button>
                            </form>

                            <div className="mt-6 sm:mt-8 text-xs sm:text-sm text-gray-400 dark:text-gray-500">
                                Asegúrate de verificar la identificación oficial del cliente antes de entregar el paquete.
                            </div>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}
