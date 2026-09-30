import React, { useState, useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import Sidebar from '@/Components_Admin/Sidebar';
import AdminHeader from '@/Components_Admin/AdminHeader';
import { 
    Package, 
    CheckCircle2, 
    Search, 
    User, 
    Phone, 
    ShoppingBag, 
    KeyRound, 
    X, 
    History, 
    AlertCircle, 
    Clock, 
    Sparkles,
    ArrowRight
} from 'lucide-react';
import { showAlert, showToast } from '@/Utils/Alert';

interface PickupItem {
    name: string;
    sku?: string;
    quantity: number;
    price: number;
    image?: string | null;
}

interface PendingPickup {
    id: number;
    customer_name: string;
    customer_phone: string;
    customer_email?: string;
    status: string;
    total: number;
    created_at: string;
    created_at_raw: string;
    pickup_token: string;
    items: PickupItem[];
}

interface DeliveredPickup {
    id: number;
    customer_name: string;
    customer_phone: string;
    status: string;
    total: number;
    delivered_at: string;
    pickup_token?: string;
    items_count: number;
    items: {
        name: string;
        sku?: string;
        quantity: number;
        price: number;
    }[];
}

interface Props {
    pendingPickups: PendingPickup[];
    deliveredPickups: DeliveredPickup[];
}

const getProductImageUrl = (url?: string | null) => {
    if (!url) return null;
    if (url.startsWith('http://') || url.startsWith('https://')) return url;
    if (url.startsWith('/storage/') || url.startsWith('storage/')) {
        return url.startsWith('/') ? url : `/${url}`;
    }
    return `/storage/${url}`;
};

export default function PickupVerification({ pendingPickups = [], deliveredPickups = [] }: Props) {
    const [activeTab, setActiveTab] = useState<'pending' | 'delivered'>('pending');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedOrder, setSelectedOrder] = useState<PendingPickup | null>(null);
    const [tokenInput, setTokenInput] = useState('');
    const [loading, setLoading] = useState(false);

    // Filtrado de pedidos pendientes
    const filteredPending = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();
        if (!query) return pendingPickups;

        return pendingPickups.filter(order => {
            const matchId = String(order.id).includes(query);
            const matchCustomer = order.customer_name?.toLowerCase().includes(query);
            const matchPhone = order.customer_phone?.toLowerCase().includes(query);
            const matchToken = order.pickup_token?.toLowerCase().includes(query);
            const matchProducts = order.items.some(item => 
                item.name.toLowerCase().includes(query) || (item.sku && item.sku.toLowerCase().includes(query))
            );
            return matchId || matchCustomer || matchPhone || matchToken || matchProducts;
        });
    }, [pendingPickups, searchQuery]);

    // Filtrado de historial de entregados
    const filteredDelivered = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();
        if (!query) return deliveredPickups;

        return deliveredPickups.filter(order => {
            const matchId = String(order.id).includes(query);
            const matchCustomer = order.customer_name?.toLowerCase().includes(query);
            const matchPhone = order.customer_phone?.toLowerCase().includes(query);
            return matchId || matchCustomer || matchPhone;
        });
    }, [deliveredPickups, searchQuery]);

    // Abrir modal de entrega para un pedido específico
    const handleOpenDeliverModal = (order: PendingPickup) => {
        setSelectedOrder(order);
        setTokenInput('');
    };

    // Cerrar modal
    const handleCloseModal = () => {
        setSelectedOrder(null);
        setTokenInput('');
    };

    // Confirmar entrega con código para un pedido específico
    const handleConfirmOrderPickup = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedOrder) return;

        const cleanToken = tokenInput.trim().toUpperCase();
        if (!cleanToken || cleanToken.length !== 6) {
            showAlert({
                icon: 'warning',
                title: 'Código Inválido',
                text: 'El código de recolección debe tener exactamente 6 caracteres.'
            });
            return;
        }

        setLoading(true);
        router.put(route('admin.orders.verifyPickup', selectedOrder.id), {
            pickup_token: cleanToken
        }, {
            preserveScroll: true,
            onSuccess: () => {
                showToast(`¡Pedido #${selectedOrder.id} entregado con éxito!`, 'success');
                handleCloseModal();
            },
            onError: (errors) => {
                showAlert({
                    icon: 'error',
                    title: 'Código Incorrecto',
                    text: errors.pickup_token || 'El código ingresado no coincide con este pedido.'
                });
            },
            onFinish: () => setLoading(false)
        });
    };

    // Búsqueda directa y rápida por token global desde la barra de búsqueda
    const handleQuickTokenSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const cleanToken = searchQuery.trim().toUpperCase();
        if (cleanToken.length !== 6) {
            return;
        }

        setLoading(true);
        router.post(route('admin.orders.verifyToken'), {
            pickup_token: cleanToken
        }, {
            preserveScroll: true,
            onSuccess: () => {
                showToast('¡Entrega verificada correctamente!', 'success');
                setSearchQuery('');
            },
            onError: (errors) => {
                showAlert({
                    icon: 'error',
                    title: 'Verificación de Código',
                    text: errors.pickup_token || 'Código no encontrado o pedido no listo para entrega.'
                });
            },
            onFinish: () => setLoading(false)
        });
    };

    const isSearchExactToken = searchQuery.trim().length === 6;

    return (
        <div className="flex bg-gray-50 dark:bg-gray-950 min-h-screen transition-colors duration-300">
            <Head title="Entregas Pickup - Administrador" />
            <Sidebar />

            <main className="flex-1 p-3 sm:p-6 lg:p-8 min-w-0 w-full overflow-x-hidden flex flex-col">
                <AdminHeader title="Entregas Pickup en Tienda" />

                {/* Métricas superiores */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                    <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 flex items-center justify-between transition-colors">
                        <div>
                            <p className="text-xs font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                                <Clock className="w-4 h-4" />
                                Por Despachar / En Mostrador
                            </p>
                            <h3 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white">
                                {pendingPickups.length} {pendingPickups.length === 1 ? 'pedido' : 'pedidos'}
                            </h3>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                                Refacciones listas para entrega al cliente
                            </p>
                        </div>
                        <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold">
                            <Package className="w-6 h-6" />
                        </div>
                    </div>

                    <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 flex items-center justify-between transition-colors">
                        <div>
                            <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                                <CheckCircle2 className="w-4 h-4" />
                                Entregas Completadas
                            </p>
                            <h3 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white">
                                {deliveredPickups.length} {deliveredPickups.length === 1 ? 'pedido' : 'pedidos'}
                            </h3>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                                Historial reciente en sucursal
                            </p>
                        </div>
                        <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold">
                            <CheckCircle2 className="w-6 h-6" />
                        </div>
                    </div>
                </div>

                {/* Barra de Búsqueda y Validación Rápida */}
                <div className="bg-white dark:bg-gray-800 p-4 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 mb-6 transition-colors">
                    <form onSubmit={isSearchExactToken ? handleQuickTokenSubmit : (e) => e.preventDefault()} className="flex flex-col sm:flex-row gap-3 items-center">
                        <div className="relative flex-1 w-full">
                            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Buscar por # pedido, nombre del cliente o ingresar código de 6 letras..."
                                className="w-full pl-10 pr-10 py-3 bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600 rounded-xl text-sm focus:ring-2 focus:ring-[#DF0A22] dark:focus:ring-blue-500 text-gray-900 dark:text-white placeholder-gray-400 transition"
                            />
                            {searchQuery && (
                                <button
                                    type="button"
                                    onClick={() => setSearchQuery('')}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 p-1"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            )}
                        </div>

                        {isSearchExactToken && (
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full sm:w-auto px-5 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl shadow-md transition flex items-center justify-center gap-2 flex-shrink-0 animate-in fade-in"
                            >
                                <KeyRound className="w-4 h-4" />
                                {loading ? 'Validando...' : `Validar "${searchQuery.toUpperCase()}"`}
                            </button>
                        )}
                    </form>
                </div>

                {/* Selector de Pestañas */}
                <div className="flex items-center gap-2 border-b border-gray-200 dark:border-gray-700 pb-3 mb-6">
                    <button
                        onClick={() => setActiveTab('pending')}
                        className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all ${
                            activeTab === 'pending'
                                ? 'bg-[#DF0A22] text-white shadow-sm dark:bg-blue-600'
                                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
                        }`}
                    >
                        <Package className="w-4 h-4" />
                        Por Despachar ({pendingPickups.length})
                    </button>

                    <button
                        onClick={() => setActiveTab('delivered')}
                        className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all ${
                            activeTab === 'delivered'
                                ? 'bg-[#DF0A22] text-white shadow-sm dark:bg-blue-600'
                                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
                        }`}
                    >
                        <History className="w-4 h-4" />
                        Historial de Entregados ({deliveredPickups.length})
                    </button>
                </div>

                {/* CONTENIDO PESTAÑA: PEDIDOS PENDIENTES */}
                {activeTab === 'pending' && (
                    <div>
                        {filteredPending.length === 0 ? (
                            <div className="bg-white dark:bg-gray-800 rounded-2xl p-12 text-center border border-gray-100 dark:border-gray-700 shadow-sm">
                                <div className="w-16 h-16 rounded-full bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto mb-4">
                                    <Sparkles className="w-8 h-8" />
                                </div>
                                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">
                                    {searchQuery ? 'No se encontraron pedidos con ese criterio' : '¡Todo despejado en mostrador!'}
                                </h3>
                                <p className="text-sm text-gray-500 dark:text-gray-400 max-w-md mx-auto">
                                    {searchQuery 
                                        ? 'Verifica el número de pedido, el nombre o escribe los 6 dígitos del código.' 
                                        : 'No hay pedidos pendientes de recolección en este momento. Los nuevos pedidos pagados aparecerán aquí automáticamente.'}
                                </p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                                {filteredPending.map((order) => (
                                    <div 
                                        key={order.id} 
                                        className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden flex flex-col hover:border-blue-400 dark:hover:border-blue-500 transition duration-200"
                                    >
                                        {/* Encabezado de la Tarjeta */}
                                        <div className="p-4 bg-gray-50 dark:bg-gray-700/50 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between flex-wrap gap-2">
                                            <div className="flex items-center gap-2.5">
                                                <span className="px-2.5 py-1 bg-[#DF0A22] text-white text-xs font-black rounded-lg">
                                                    #{order.id}
                                                </span>
                                                <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 flex items-center gap-1">
                                                    <Clock className="w-3.5 h-3.5" />
                                                    {order.created_at}
                                                </span>
                                            </div>
                                            <div className="text-right">
                                                <span className="text-sm font-black text-blue-600 dark:text-blue-400">
                                                    ${order.total.toLocaleString('es-MX', { minimumFractionDigits: 2 })} MXN
                                                </span>
                                            </div>
                                        </div>

                                        {/* Información del Cliente */}
                                        <div className="p-4 border-b border-gray-100 dark:border-gray-700/70">
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center font-black text-sm shrink-0">
                                                        {(order.customer_name || 'C').charAt(0).toUpperCase()}
                                                    </div>
                                                    <div>
                                                        <h4 className="font-bold text-sm text-gray-900 dark:text-white leading-tight">
                                                            {order.customer_name}
                                                        </h4>
                                                        <div className="flex items-center gap-3 text-xs text-gray-500 dark:text-gray-400 mt-1">
                                                            {order.customer_phone && (
                                                                <span className="flex items-center gap-1">
                                                                    <Phone className="w-3 h-3" />
                                                                    {order.customer_phone}
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>

                                                <span className="px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-300">
                                                    Por Entregar
                                                </span>
                                            </div>
                                        </div>

                                        {/* Lista de Refacciones a Despachar */}
                                        <div className="p-4 flex-1">
                                            <p className="text-[11px] font-bold text-gray-400 dark:text-gray-400 uppercase tracking-wider mb-2.5 flex items-center gap-1">
                                                <ShoppingBag className="w-3.5 h-3.5" />
                                                Refacciones a Preparar ({order.items.reduce((sum, item) => sum + item.quantity, 0)} piezas)
                                            </p>

                                            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                                                {order.items.map((item, idx) => {
                                                    const imgUrl = getProductImageUrl(item.image);
                                                    return (
                                                        <div key={idx} className="flex items-center gap-3 p-2 rounded-xl bg-gray-50 dark:bg-gray-700/40 border border-gray-100 dark:border-gray-600/50">
                                                            <div className="w-11 h-11 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 flex items-center justify-center shrink-0 overflow-hidden">
                                                                {imgUrl ? (
                                                                    <img src={imgUrl} alt={item.name} className="w-full h-full object-cover" />
                                                                ) : (
                                                                    <ShoppingBag className="w-5 h-5 text-gray-400" />
                                                                )}
                                                            </div>
                                                            <div className="flex-1 min-w-0">
                                                                <p className="font-bold text-xs text-gray-900 dark:text-white truncate">
                                                                    {item.name}
                                                                </p>
                                                                <div className="flex items-center gap-2 mt-0.5">
                                                                    {item.sku && (
                                                                        <span className="text-[10px] bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300 px-1.5 py-0.5 rounded font-mono font-bold">
                                                                            SKU: {item.sku}
                                                                        </span>
                                                                    )}
                                                                    <span className="text-xs font-bold text-blue-600 dark:text-blue-400">
                                                                        Cant: {item.quantity}
                                                                    </span>
                                                                </div>
                                                            </div>
                                                            <div className="text-right text-xs font-semibold text-gray-700 dark:text-gray-300 shrink-0">
                                                                ${(item.price * item.quantity).toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>

                                        {/* Botón de Acción / Entregar */}
                                        <div className="p-4 bg-gray-50/50 dark:bg-gray-700/20 border-t border-gray-100 dark:border-gray-700">
                                            <button
                                                onClick={() => handleOpenDeliverModal(order)}
                                                className="w-full py-3 px-4 bg-[#DF0A22] hover:bg-[#C0091D] dark:bg-blue-600 dark:hover:bg-blue-700 text-white font-bold text-sm rounded-xl shadow-md transition flex items-center justify-center gap-2 active:scale-[0.99]"
                                            >
                                                <KeyRound className="w-4 h-4" />
                                                Entregar / Validar Código del Cliente
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* CONTENIDO PESTAÑA: HISTORIAL DE ENTREGADOS */}
                {activeTab === 'delivered' && (
                    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
                        {filteredDelivered.length === 0 ? (
                            <div className="p-12 text-center">
                                <History className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                                <h3 className="text-base font-bold text-gray-900 dark:text-white mb-1">
                                    No hay entregas registradas en el historial
                                </h3>
                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                    Los pedidos que entregues quedarán guardados aquí con su hora y fecha.
                                </p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-gray-50 dark:bg-gray-700/50 text-gray-500 dark:text-gray-400 uppercase text-[11px] font-bold tracking-wider border-b border-gray-100 dark:border-gray-700">
                                        <tr>
                                            <th className="py-3.5 px-4"># Pedido</th>
                                            <th className="py-3.5 px-4">Fecha de Entrega</th>
                                            <th className="py-3.5 px-4">Cliente</th>
                                            <th className="py-3.5 px-4">Refacciones</th>
                                            <th className="py-3.5 px-4">Total</th>
                                            <th className="py-3.5 px-4 text-center">Estado</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                                        {filteredDelivered.map((order) => (
                                            <tr key={order.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-700/30 transition">
                                                <td className="py-3.5 px-4 font-black text-gray-900 dark:text-white">
                                                    #{order.id}
                                                </td>
                                                <td className="py-3.5 px-4 text-gray-600 dark:text-gray-300 font-medium text-xs">
                                                    {order.delivered_at}
                                                </td>
                                                <td className="py-3.5 px-4">
                                                    <div className="font-bold text-gray-900 dark:text-white text-xs">
                                                        {order.customer_name}
                                                    </div>
                                                    {order.customer_phone && (
                                                        <div className="text-[11px] text-gray-400">
                                                            {order.customer_phone}
                                                        </div>
                                                    )}
                                                </td>
                                                <td className="py-3.5 px-4 text-xs text-gray-600 dark:text-gray-300">
                                                    <span className="font-bold">{order.items_count} piezas</span>
                                                    <p className="text-[11px] text-gray-400 truncate max-w-[200px]">
                                                        {order.items.map(i => `${i.quantity}x ${i.name}`).join(', ')}
                                                    </p>
                                                </td>
                                                <td className="py-3.5 px-4 font-bold text-blue-600 dark:text-blue-400">
                                                    ${order.total.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                                                </td>
                                                <td className="py-3.5 px-4 text-center">
                                                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-300">
                                                        <CheckCircle2 className="w-3.5 h-3.5" />
                                                        Entregado
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                )}

                {/* MODAL DE ENTREGA Y VALIDACIÓN DE CÓDIGO */}
                {selectedOrder && (
                    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
                        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-lg w-full p-6 border border-gray-100 dark:border-gray-700 animate-in zoom-in-95 duration-200">
                            {/* Modal Header */}
                            <div className="flex items-center justify-between pb-4 border-b border-gray-100 dark:border-gray-700 mb-5">
                                <div className="flex items-center gap-2.5">
                                    <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-900/40 text-[#DF0A22] dark:text-blue-300 flex items-center justify-center font-bold">
                                        <KeyRound className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-base text-gray-900 dark:text-white">
                                            Confirmar Entrega de Pedido #{selectedOrder.id}
                                        </h3>
                                        <p className="text-xs text-gray-500 dark:text-gray-400">
                                            Cliente: <span className="font-bold text-gray-700 dark:text-gray-200">{selectedOrder.customer_name}</span>
                                        </p>
                                    </div>
                                </div>
                                <button 
                                    onClick={handleCloseModal}
                                    className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            </div>

                            {/* Resumen de piezas a entregar */}
                            <div className="mb-5 bg-gray-50 dark:bg-gray-700/40 p-3.5 rounded-xl border border-gray-100 dark:border-gray-600/50">
                                <p className="text-[11px] font-bold text-gray-400 dark:text-gray-400 uppercase tracking-wider mb-2">
                                    Piezas a entregar en mano:
                                </p>
                                <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                                    {selectedOrder.items.map((item, idx) => (
                                        <div key={idx} className="flex justify-between items-center text-xs">
                                            <span className="font-semibold text-gray-800 dark:text-gray-200 truncate mr-2">
                                                {item.quantity}x {item.name}
                                            </span>
                                            <span className="font-bold text-gray-600 dark:text-gray-400 shrink-0">
                                                ${(item.price * item.quantity).toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Formulario de Código de 6 Letras */}
                            <form onSubmit={handleConfirmOrderPickup} className="space-y-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-1.5 text-center">
                                        Pídele al cliente su Código de Recolección (6 caracteres)
                                    </label>
                                    <input
                                        type="text"
                                        value={tokenInput}
                                        onChange={(e) => setTokenInput(e.target.value.toUpperCase())}
                                        maxLength={6}
                                        placeholder="EJ: K4AJWL"
                                        autoFocus
                                        className="w-full text-center text-2xl sm:text-3xl font-mono tracking-[0.35em] font-black p-3.5 rounded-xl border-2 border-blue-500 focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20 uppercase bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition shadow-inner"
                                    />
                                    <p className="text-[11px] text-gray-400 dark:text-gray-500 text-center mt-1.5">
                                        Este código lo tiene el cliente en la pantalla de su pedido.
                                    </p>
                                </div>

                                <div className="flex gap-3 pt-2">
                                    <button
                                        type="button"
                                        onClick={handleCloseModal}
                                        disabled={loading}
                                        className="flex-1 py-3 px-4 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 font-bold text-sm rounded-xl transition"
                                    >
                                        Cancelar
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={loading || tokenInput.trim().length !== 6}
                                        className="flex-1 py-3 px-4 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-sm rounded-xl shadow-lg transition flex items-center justify-center gap-2"
                                    >
                                        <CheckCircle2 className="w-4 h-4" />
                                        {loading ? 'Verificando...' : 'Confirmar Entrega'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}
