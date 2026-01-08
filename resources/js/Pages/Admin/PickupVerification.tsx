import React, { useState, useEffect } from 'react';
import { Head, router, usePage } from '@inertiajs/react';
import Sidebar from '@/Components_Admin/Sidebar';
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

            <main className="flex-1 flex flex-col items-center justify-center p-8">
                {fetchedOrder ? (
                    <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-xl max-w-2xl w-full border border-gray-100 dark:border-gray-700 animate-in fade-in zoom-in duration-300 transition-colors">
                        <div className="text-center mb-6">
                            <div className="bg-green-100 dark:bg-green-900/30 p-3 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                                <CheckCircle className="w-8 h-8 text-green-600 dark:text-green-400" />
                            </div>
                            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Verificar Pedido #{fetchedOrder.id}</h2>
                            <p className="text-gray-500 dark:text-gray-400">Confirma los detalles con el cliente antes de entregar.</p>
                        </div>

                        <div className="grid grid-cols-2 gap-6 mb-6 bg-gray-50 dark:bg-gray-700/50 p-6 rounded-xl border border-gray-100 dark:border-gray-700 transition-colors">
                            <div>
                                <p className="text-xs font-bold text-gray-400 dark:text-gray-400 uppercase tracking-wider mb-1">Cliente</p>
                                <p className="text-lg font-bold text-gray-900 dark:text-white">{fetchedOrder.customer_name}</p>
                            </div>
                            <div className="text-right">
                                <p className="text-xs font-bold text-gray-400 dark:text-gray-400 uppercase tracking-wider mb-1">Total</p>
                                <p className="text-lg font-bold text-blue-600 dark:text-blue-400">${Number(fetchedOrder.total).toLocaleString()}</p>
                            </div>
                            <div className="col-span-2">
                                <p className="text-xs font-bold text-gray-400 dark:text-gray-400 uppercase tracking-wider mb-1">Estado Actual</p>
                                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${fetchedOrder.status === 'pagado' ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300' :
                                    fetchedOrder.status === 'entregado' ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300' : 'bg-gray-100 dark:bg-gray-600 text-gray-700 dark:text-gray-300'
                                    }`}>
                                    {fetchedOrder.status}
                                </span>
                            </div>
                        </div>

                        <div className="mb-8">
                            <p className="text-xs font-bold text-gray-400 dark:text-gray-400 uppercase tracking-wider mb-3">Productos ({fetchedOrder.items.length})</p>
                            <div className="space-y-3 max-h-60 overflow-y-auto pr-2">
                                {fetchedOrder.items.map((item, idx) => (
                                    <div key={idx} className="flex items-center gap-4 p-3 bg-white dark:bg-gray-700/50 border border-gray-100 dark:border-gray-600 rounded-lg shadow-sm transition-colors">
                                        <div className="w-12 h-12 bg-gray-100 dark:bg-gray-600 rounded-lg flex-shrink-0 overflow-hidden">
                                            {item.image ? (
                                                <img src={item.image} className="w-full h-full object-cover" alt={item.name} />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center text-gray-300 dark:text-gray-500 text-xs">Sin Foto</div>
                                            )}
                                        </div>
                                        <div className="flex-1">
                                            <p className="font-bold text-sm text-gray-800 dark:text-gray-200 line-clamp-1">{item.name}</p>
                                            <p className="text-xs text-gray-500 dark:text-gray-400">Cantidad: {item.quantity}</p>
                                        </div>
                                        <div className="font-bold text-sm text-gray-900 dark:text-white">
                                            ${Number(item.price).toLocaleString()}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="flex gap-4">
                            <button
                                onClick={handleCancel}
                                className="flex-1 py-3 px-4 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 font-bold rounded-xl hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                            >
                                Cancelar
                            </button>
                            <button
                                onClick={handleConfirm}
                                disabled={loading || fetchedOrder.status === 'entregado'}
                                className="flex-1 py-3 px-4 bg-blue-600 dark:bg-blue-500 text-white font-bold rounded-xl hover:bg-blue-700 dark:hover:bg-blue-600 shadow-lg hover:shadow-blue-500/30 transition-all active:scale-95 disabled:opacity-50 disabled:pointer-events-none"
                            >
                                {loading ? 'Procesando...' : fetchedOrder.status === 'entregado' ? 'Pedido Ya Entregado' : 'Confirmar Entrega'}
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="bg-white dark:bg-gray-800 p-10 rounded-2xl shadow-xl max-w-lg w-full text-center border border-gray-100 dark:border-gray-700 animate-in fade-in zoom-in duration-300 transition-colors">
                        <div className="bg-blue-100 dark:bg-blue-900/30 p-4 rounded-full w-20 h-20 mx-auto mb-6 flex items-center justify-center">
                            <ClipboardList className="w-10 h-10 text-blue-600 dark:text-blue-400" />
                        </div>

                        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Entregas Pickup</h1>
                        <p className="text-gray-500 dark:text-gray-400 mb-8">Ingresa el código único de 6 caracteres del cliente para verificar y entregar.</p>

                        <form onSubmit={handleLookup} className="space-y-6">
                            <div>
                                <input
                                    type="text"
                                    value={token}
                                    onChange={(e) => setToken(e.target.value.toUpperCase())}
                                    maxLength={6}
                                    placeholder="EJ: A1B2C3"
                                    className="w-full text-center text-3xl font-mono tracking-[0.5em] font-bold p-4 rounded-xl border-2 border-gray-200 dark:border-gray-600 focus:border-blue-600 dark:focus:border-blue-500 focus:ring-0 uppercase placeholder:text-gray-300 dark:placeholder:text-gray-600 placeholder:tracking-normal placeholder:font-normal placeholder:text-xl transition-all bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                    autoFocus
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={loading || token.length < 6}
                                className="w-full bg-blue-600 dark:bg-blue-500 text-white font-bold py-4 rounded-xl text-lg hover:bg-blue-700 dark:hover:bg-blue-600 active:scale-95 transition-all disabled:opacity-50 disabled:pointer-events-none shadow-lg flex items-center justify-center gap-2"
                            >
                                {loading ? 'Verificando...' : (
                                    <>
                                        <ClipboardList className="w-6 h-6" />
                                        Verificar Código
                                    </>
                                )}
                            </button>
                        </form>

                        <div className="mt-8 text-sm text-gray-400 dark:text-gray-500">
                            Asegúrate de verificar la identificación oficial del cliente antes de entregar el paquete.
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}
