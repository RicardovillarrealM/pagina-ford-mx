import React, { useState, useMemo, useEffect, useRef } from 'react';
import { usePage, router, Head } from '@inertiajs/react';
import Sidebar from '@/Components_Admin/Sidebar';
import AdminHeader from '@/Components_Admin/AdminHeader';
import ProductCreateModal from './Create';
import ProductEditModal from './EditModal';
import SyncStockModal from '../Inventory/SyncStockModal';
import Paginator from '@/Components/Paginator';
import { Plus, Edit, Trash, Search, AlertCircle, PauseCircle, PlayCircle, Package, CheckCircle, Boxes } from 'lucide-react';

interface Product {
    producto_id: number;
    sku: string;
    nombre: string;
    descripcion: string;
    precio: number;
    stock: number;
    categoria_id: number;
    category: { nombre: string } | null;
    imagen_url: string | null;
    image_url: string | null;
    imagenes?: string[] | null;
    gallery_urls?: string[] | null;
    atributos?: any;
    compatibilidad?: string[] | null;
    status: 'active' | 'paused' | 'inactive';
    deleted_at?: string | null;
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface Props {
    auth: any;
    products: {
        data: Product[];
        links: PaginationLink[];
        total: number;
    };
    categories: any[];
    stats: {
        total: number;
        active: number;
        paused: number;
        deleted: number;
    };
    filters?: { q?: string; category?: string; status?: string };
    lastSyncInfo?: any;
}

const getStockColor = (stock: number) => {
    if (stock >= 15) {
        return { bg: 'bg-gray-200 dark:bg-gray-700', text: 'text-gray-700 dark:text-gray-200', label: 'En Stock' };
    } else if (stock >= 8 && stock <= 14) {
        return { bg: 'bg-yellow-400 dark:bg-yellow-600', text: 'text-black dark:text-white', label: 'Bajo Stock' };
    } else if (stock > 0) {
        return { bg: 'bg-red-500 dark:bg-red-700', text: 'text-white', label: 'Muy Bajo Stock' };
    } else {
        return { bg: 'bg-red-500 dark:bg-red-800', text: 'text-white', label: 'Sin Stock' };
    }
};

export default function ProductIndex({ auth, products: serverProducts, categories = [], stats, filters = {}, lastSyncInfo }: Props) {
    const { flash }: any = usePage().props as any;
    const [showCreate, setShowCreate] = useState(false);
    const [showSyncModal, setShowSyncModal] = useState(false);
    const [currentSyncInfo, setCurrentSyncInfo] = useState<any>(lastSyncInfo);
    
    // Server-side filters state
    const [searchTerm, setSearchTerm] = useState(filters?.q ?? '');
    const [selectedCategory, setSelectedCategory] = useState(filters?.category ?? 'all');
    const [selectedStatus, setSelectedStatus] = useState(filters?.status ?? 'all');

    const [editProduct, setEditProduct] = useState<Product | null>(null);
    const [toastMessage, setToastMessage] = useState<string | null>(flash?.success ?? null);
    const [toastType, setToastType] = useState<'success' | 'error'>('success');
    const [deleteConfirm, setDeleteConfirm] = useState<Product | null>(null);
    const [pauseConfirm, setPauseConfirm] = useState<Product | null>(null);
    const debounceRef = useRef<number | null>(null);

    // Actualizar toast cuando cambian los flashes de Inertia
    useEffect(() => {
        if (flash?.success) {
            setToastType('success');
            setToastMessage(flash.success);
        } else if (flash?.error) {
            setToastType('error');
            setToastMessage(flash.error);
        }
    }, [flash?.success, flash?.error]);

    // Auto-cierre del toast
    useEffect(() => {
        if (!toastMessage) return;
        const t = setTimeout(() => setToastMessage(null), 30000);
        return () => clearTimeout(t);
    }, [toastMessage]);

    const isInitialMount = useRef(true);

    // Sincronizar estados locales cuando cambian los props del servidor (ej. al navegar entre páginas)
    useEffect(() => {
        setSearchTerm(filters?.q ?? '');
        setSelectedCategory(filters?.category ?? 'all');
        setSelectedStatus(filters?.status ?? 'all');
    }, [filters?.q, filters?.category, filters?.status]);

    // Usar búsqueda y filtros server-side debounced
    useEffect(() => {
        if (isInitialMount.current) {
            isInitialMount.current = false;
            return;
        }

        if (debounceRef.current) {
            window.clearTimeout(debounceRef.current);
        }

        debounceRef.current = window.setTimeout(() => {
            const currentParams = new URLSearchParams(window.location.search);
            const currentQ = currentParams.get('q') ?? '';
            const currentCategory = currentParams.get('category') ?? 'all';
            const currentStatus = currentParams.get('status') ?? 'all';

            // Solo recargar si el usuario realmente alteró los filtros
            if (
                searchTerm !== currentQ ||
                selectedCategory !== currentCategory ||
                selectedStatus !== currentStatus
            ) {
                router.get('/admin/products', {
                    q: searchTerm,
                    category: selectedCategory,
                    status: selectedStatus,
                    page: 1
                }, { preserveState: true, replace: true });
            }
        }, 450);

        return () => {
            if (debounceRef.current) {
                window.clearTimeout(debounceRef.current);
            }
        };
    }, [searchTerm, selectedCategory, selectedStatus]);

    const productsList = serverProducts?.data || [];

    const executeToggleStatus = () => {
        if (!pauseConfirm) return;

        router.patch(route('admin.products.toggle-status', pauseConfirm.producto_id), {}, {
            preserveScroll: true,
            onSuccess: () => {
                setPauseConfirm(null);
                setToastType('success');
                // Inertia handles flash messages automatically via props
            },
            onError: () => {
                setPauseConfirm(null);
                setToastType('error');
                setToastMessage('Error al actualizar el estado del producto');
            }
        });
    };


    return (
        <div className="flex bg-gray-50 dark:bg-gray-950 min-h-screen transition-colors duration-300">
            <Head title="Inventario" />
            <Sidebar />
            <main className="flex-1 p-3 sm:p-6 lg:p-8 min-w-0 w-full overflow-x-hidden transition-colors duration-300">
                <AdminHeader title="Inventario" />

                {/* Dashboard Stats Cards */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6 mt-2">
                    {/* Total Inventario */}
                    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 transition hover:shadow-md flex flex-col items-center justify-center text-center">
                        <div className="p-2 bg-gray-100 dark:bg-gray-700 rounded-full mb-2">
                            <Package className="w-4 h-4 sm:w-5 sm:h-5 text-gray-600 dark:text-gray-300" />
                        </div>
                        <div>
                            <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">Total</p>
                            <p className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-gray-100 mt-0.5">{stats.total}</p>
                        </div>
                    </div>

                    {/* Activos */}
                    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 transition hover:shadow-md flex flex-col items-center justify-center text-center">
                        <div className="p-2 bg-green-50 dark:bg-green-900/30 rounded-full mb-2">
                            <CheckCircle className="w-4 h-4 sm:w-5 sm:h-5 text-green-600 dark:text-green-400" />
                        </div>
                        <div>
                            <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">Activos</p>
                            <p className="text-xl sm:text-2xl font-bold text-green-600 dark:text-green-400 mt-0.5">
                                {stats.active}
                            </p>
                        </div>
                    </div>

                    {/* Pausados */}
                    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 transition hover:shadow-md flex flex-col items-center justify-center text-center">
                        <div className="p-2 bg-yellow-50 dark:bg-yellow-900/30 rounded-full mb-2">
                            <PauseCircle className="w-4 h-4 sm:w-5 sm:h-5 text-yellow-600 dark:text-yellow-400" />
                        </div>
                        <div>
                            <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">Pausados</p>
                            <p className="text-xl sm:text-2xl font-bold text-yellow-600 dark:text-yellow-400 mt-0.5">
                                {stats.paused}
                            </p>
                        </div>
                    </div>

                    {/* Eliminados */}
                    <div className="bg-white dark:bg-gray-800 p-3 sm:p-4 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 transition hover:shadow-md flex flex-col items-center justify-center text-center">
                        <div className="p-2 bg-red-50 dark:bg-red-900/30 rounded-full mb-2">
                            <Trash className="w-4 h-4 sm:w-5 sm:h-5 text-red-600 dark:text-red-400" />
                        </div>
                        <div>
                            <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">Eliminados</p>
                            <p className="text-xl sm:text-2xl font-bold text-red-600 dark:text-red-400 mt-0.5">
                                {stats.deleted}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Header Section (Buttons) */}
                <div className="flex flex-col sm:flex-row justify-end items-center gap-3 mb-6">
                    <button
                        type="button"
                        onClick={() => setShowSyncModal(true)}
                        className="w-full sm:w-auto flex items-center justify-center gap-2 bg-emerald-600 text-white px-4 py-2.5 rounded-lg hover:bg-emerald-700 transition shadow-sm font-medium text-sm"
                    >
                        <Boxes className="w-5 h-5" /> Actualizar Stock Diario
                    </button>
                    <button
                        onClick={() => setShowCreate(true)}
                        className="w-full sm:w-auto flex items-center justify-center gap-2 bg-[#DF0A22] text-white px-4 py-2.5 rounded-lg hover:bg-[#C0091D] transition shadow-sm font-medium text-sm"
                    >
                        <Plus className="w-5 h-5" /> Nuevo Producto
                    </button>
                </div>

                {/* Gestion de Inventario Box */}
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-4 sm:p-6 mb-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
                        <h2 className="text-base sm:text-lg font-bold text-gray-800 dark:text-gray-100">Gestión de Inventario</h2>
                        {searchTerm || selectedCategory !== 'all' || selectedStatus !== 'all' ? (
                            <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">
                                Mostrando <span className="font-semibold text-[#DF0A22] dark:text-red-400">{productsList.length}</span> de {serverProducts?.total ?? 0} productos
                            </p>
                        ) : null}
                    </div>

                    {/* Search and Filter Section */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Search Bar */}
                        <div>
                            <label className="block text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Buscar Producto</label>
                            <div className="relative">
                                <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                                <input
                                    type="text"
                                    placeholder="Nombre o Código del producto"
                                    className="w-full pl-9 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-[#DF0A22] focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 text-sm"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>
                        </div>

                        {/* Category Filter */}
                        <div>
                            <label className="block text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Filtrar por categoría</label>
                            <select
                                value={selectedCategory}
                                onChange={(e) => setSelectedCategory(e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-[#DF0A22] focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm"
                            >
                                <option value="all">Todas las Categorías</option>
                                {categories.map((cat) => (
                                    <option key={cat.categoria_id} value={cat.nombre}>
                                        {cat.nombre}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Status Filter */}
                        <div className="md:col-span-2">
                            <label className="block text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Estado</label>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                                <button
                                    onClick={() => {
                                        setSelectedStatus('all');
                                        router.get('/admin/products', { q: searchTerm, category: selectedCategory, status: 'all', page: 1 }, { preserveState: true, replace: true });
                                    }}
                                    className={`py-2 px-3 rounded-lg border text-xs sm:text-sm font-medium transition text-center ${selectedStatus === 'all' ? 'bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-800 text-[#DF0A22] dark:text-red-400 font-semibold' : 'border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'}`}
                                >
                                    Todos
                                </button>
                                <button
                                    onClick={() => {
                                        setSelectedStatus('active');
                                        router.get('/admin/products', { q: searchTerm, category: selectedCategory, status: 'active', page: 1 }, { preserveState: true, replace: true });
                                    }}
                                    className={`py-2 px-3 rounded-lg border text-xs sm:text-sm font-medium transition text-center ${selectedStatus === 'active' ? 'bg-green-50 dark:bg-green-900/30 border-green-200 dark:border-green-800 text-green-700 dark:text-green-300 font-semibold' : 'border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'}`}
                                >
                                    Activos
                                </button>
                                <button
                                    onClick={() => {
                                        setSelectedStatus('paused');
                                        router.get('/admin/products', { q: searchTerm, category: selectedCategory, status: 'paused', page: 1 }, { preserveState: true, replace: true });
                                    }}
                                    className={`py-2 px-3 rounded-lg border text-xs sm:text-sm font-medium transition text-center ${selectedStatus === 'paused' ? 'bg-yellow-50 dark:bg-yellow-900/30 border-yellow-200 dark:border-yellow-800 text-yellow-700 dark:text-yellow-300 font-semibold' : 'border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'}`}
                                >
                                    Pausados
                                </button>
                                <button
                                    onClick={() => {
                                        setSelectedStatus('deleted');
                                        router.get('/admin/products', { q: searchTerm, category: selectedCategory, status: 'deleted', page: 1 }, { preserveState: true, replace: true });
                                    }}
                                    className={`py-2 px-3 rounded-lg border text-xs sm:text-sm font-medium transition text-center ${selectedStatus === 'deleted' ? 'bg-red-50 dark:bg-red-900/30 border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 font-semibold' : 'border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'}`}
                                >
                                    Eliminados
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Products Grid */}
                {
                    productsList.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                            {productsList.map((product) => {
                                const stockInfo = getStockColor(product.stock);
                                return (
                                    <div key={product.producto_id} className="bg-white dark:bg-gray-800 rounded-lg shadow-md border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-lg transition relative">
                                        {/* Stock Badge - Top Right Corner */}
                                        <div className={`absolute top-3 right-3 ${stockInfo.bg} ${stockInfo.text} px-3 py-1 rounded-full text-xs font-semibold z-10 flex items-center gap-1`}>
                                            <span>Stock:</span>
                                            <span>{product.stock > 0 ? product.stock : '0'}</span>
                                        </div>

                                        {/* Status Badge */}
                                        {product.status === 'paused' && (
                                            <div className="absolute top-3 left-3 bg-yellow-400 text-black px-3 py-1 rounded-full text-xs font-bold z-10 flex items-center gap-1 shadow-sm">
                                                <PauseCircle className="w-3 h-3" />
                                                <span>PAUSADO</span>
                                            </div>
                                        )}

                                        <div className="flex">
                                            {/* Product Image - Left Side */}
                                            <div className="relative w-32 h-32 bg-gray-100 dark:bg-gray-700 flex-shrink-0">
                                                {product.image_url ? (
                                                    <img
                                                        src={product.image_url}
                                                        alt={product.nombre}
                                                        className="w-full h-full object-cover"
                                                    />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center bg-gray-200 dark:bg-gray-600">
                                                        <AlertCircle className="w-6 h-6 text-gray-400 dark:text-gray-300" />
                                                    </div>
                                                )}
                                            </div>

                                            {/* Product Info - Right Side */}
                                            <div className="flex-1 p-3 flex flex-col justify-between">
                                                <div>
                                                    <h3 className="text-sm font-bold text-gray-800 dark:text-gray-100 mb-1 line-clamp-2">{product.nombre}</h3>
                                                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Código: {product.sku}</p>
                                                    {product.category && (
                                                        <p className="text-xs text-gray-600 dark:text-gray-400 mb-2">Categoría: {product.category.nombre}</p>
                                                    )}

                                                    {/* Price */}
                                                    <p className="text-lg font-bold text-gray-900 dark:text-white mb-2">${Number(product.precio).toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                                                </div>

                                                {/* Actions */}
                                                {product.deleted_at ? (
                                                    <div className="mt-2 text-center text-red-600 dark:text-red-400 text-sm font-semibold border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/30 rounded py-2">
                                                        Producto Eliminado
                                                    </div>
                                                ) : (
                                                    <div className="flex gap-2">
                                                        <button
                                                            className={`flex-1 flex items-center justify-center gap-1 py-1.5 rounded transition text-xs font-medium ${product.status === 'active' ? 'bg-yellow-50 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400 hover:bg-yellow-100 dark:hover:bg-yellow-900/50' : 'bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-400 hover:bg-green-100 dark:hover:bg-green-900/50'}`}
                                                            onClick={() => setPauseConfirm(product)}
                                                            title={product.status === 'active' ? "Pausar producto" : "Activar producto"}
                                                        >
                                                            {product.status === 'active' ? (
                                                                <> <PauseCircle className="w-3 h-3" /> Pausar </>
                                                            ) : (
                                                                <> <PlayCircle className="w-3 h-3" /> Activar </>
                                                            )}
                                                        </button>
                                                        <button
                                                            className="flex-1 flex items-center justify-center gap-1 bg-red-50 dark:bg-red-950/40 text-[#DF0A22] dark:text-red-400 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 py-1.5 rounded transition text-xs font-medium"
                                                            onClick={() => setEditProduct(product)}
                                                        >
                                                            <Edit className="w-3 h-3" /> Editar
                                                        </button>
                                                        <button
                                                            className="flex-1 flex items-center justify-center gap-1 bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/50 py-1.5 rounded transition text-xs font-medium"
                                                            onClick={() => setDeleteConfirm(product)}
                                                        >
                                                            <Trash className="w-3 h-3" /> Borrar
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-8 text-center transition-colors">
                            <AlertCircle className="w-12 h-12 text-gray-400 dark:text-gray-500 mx-auto mb-4" />
                            <p className="text-gray-500 dark:text-gray-400">No se encontraron productos con los filtros seleccionados.</p>
                        </div>
                    )
                }

                {serverProducts && serverProducts.links && (
                    <div className="mt-6 flex justify-end">
                        <Paginator links={serverProducts.links} />
                    </div>
                )}

                {
                    toastMessage && (
                        <div className="fixed bottom-4 right-4 z-50">
                            <div className={`${toastType === 'success' ? 'bg-green-600' : 'bg-red-600'} text-white px-4 py-3 rounded shadow-lg flex items-center gap-3 transition-transform duration-300 translate-y-0`}>
                                <div className="flex-1 text-sm">{toastMessage}</div>
                                <button onClick={() => setToastMessage(null)} className="p-1 rounded hover:bg-white/10" aria-label="Cerrar notificación">
                                    ×
                                </button>
                            </div>
                        </div>
                    )
                }

                {
                    deleteConfirm && (
                        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-md w-full p-6 animate-in fade-in zoom-in duration-200 transition-colors">
                                <div className="flex items-start gap-4">
                                    <div className="flex-shrink-0 w-12 h-12 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
                                        <AlertCircle className="w-6 h-6 text-red-600 dark:text-red-400" />
                                    </div>
                                    <div className="flex-1">
                                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                                            ¿Eliminar producto?
                                        </h3>
                                        <p className="text-sm text-gray-600 dark:text-gray-300 mb-1">
                                            ¿Estás seguro que deseas eliminar <span className="font-semibold text-gray-900 dark:text-white">"{deleteConfirm.nombre}"</span>?
                                        </p>
                                        <p className="text-sm text-gray-500 dark:text-gray-400">
                                            Esta acción no se puede deshacer.
                                        </p>
                                    </div>
                                </div>
                                <div className="flex gap-3 mt-6">
                                    <button
                                        onClick={() => setDeleteConfirm(null)}
                                        className="flex-1 px-4 py-2.5 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg font-medium hover:bg-gray-200 dark:hover:bg-gray-600 transition"
                                    >
                                        Cancelar
                                    </button>
                                    <button
                                        onClick={() => {
                                            router.delete(route('admin.products.destroy', deleteConfirm.producto_id), {
                                                preserveScroll: true,
                                                onSuccess: () => {
                                                    setDeleteConfirm(null);
                                                    setToastType('success');
                                                    setToastMessage('Producto eliminado correctamente');
                                                    router.visit(route('admin.products.index'), { only: ['products'], preserveScroll: true });
                                                },
                                                onError: () => {
                                                    setDeleteConfirm(null);
                                                    setToastType('error');
                                                    setToastMessage('No se pudo eliminar el producto');
                                                }
                                            });
                                        }}
                                        className="flex-1 px-4 py-2.5 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 transition shadow-sm"
                                    >
                                        Eliminar
                                    </button>
                                </div>
                            </div>
                        </div>
                    )
                }

                {
                    pauseConfirm && (
                        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-md w-full p-6 animate-in fade-in zoom-in duration-200 transition-colors">
                                <div className="flex items-start gap-4">
                                    <div className={`flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center ${pauseConfirm.status === 'active' ? 'bg-yellow-100 dark:bg-yellow-900/30' : 'bg-green-100 dark:bg-green-900/30'}`}>
                                        {pauseConfirm.status === 'active' ? (
                                            <PauseCircle className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
                                        ) : (
                                            <PlayCircle className="w-6 h-6 text-green-600 dark:text-green-400" />
                                        )}
                                    </div>
                                    <div className="flex-1">
                                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                                            {pauseConfirm.status === 'active' ? '¿Pausar producto?' : '¿Reactivar producto?'}
                                        </h3>
                                        <p className="text-sm text-gray-600 dark:text-gray-300 mb-1">
                                            {pauseConfirm.status === 'active'
                                                ? <span>¿Estás seguro que deseas pausar <span className="font-semibold">"{pauseConfirm.nombre}"</span>? El producto dejará de estar disponible para compra, pero seguirá visible en el catálogo.</span>
                                                : <span>¿Deseas reactivar <span className="font-semibold">"{pauseConfirm.nombre}"</span>? El producto estará disponible para compra nuevamente.</span>
                                            }
                                        </p>
                                    </div>
                                </div>
                                <div className="flex gap-3 mt-6">
                                    <button
                                        onClick={() => setPauseConfirm(null)}
                                        className="flex-1 px-4 py-2.5 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg font-medium hover:bg-gray-200 dark:hover:bg-gray-600 transition"
                                    >
                                        Cancelar
                                    </button>
                                    <button
                                        onClick={executeToggleStatus}
                                        className={`flex-1 px-4 py-2.5 text-white rounded-lg font-medium transition shadow-sm ${pauseConfirm.status === 'active' ? 'bg-yellow-600 hover:bg-yellow-700' : 'bg-green-600 hover:bg-green-700'}`}
                                    >
                                        {pauseConfirm.status === 'active' ? 'Pausar Producto' : 'Reactivar Producto'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    )
                }

                {
                    showCreate && (
                        <ProductCreateModal
                            categories={categories}
                            onClose={() => setShowCreate(false)}
                            onCreated={() => {
                                router.visit(route('admin.products.index'), { only: ['products'], preserveScroll: true });
                            }}
                            onEdit={(product) => {
                                setShowCreate(false);
                                setEditProduct(product);
                            }}
                        />
                    )
                }

                {
                    editProduct && (
                        <ProductEditModal
                            product={{
                                ...editProduct,
                                gallery_urls: editProduct.gallery_urls || [],
                                atributos: editProduct.atributos || [],
                                compatibilidad: editProduct.compatibilidad || [],
                            }}
                            categories={categories}
                            onClose={() => setEditProduct(null)}
                            onUpdated={() => {
                                router.visit(route('admin.products.index'), { only: ['products'], preserveScroll: true });
                            }}
                        />
                    )
                }

                <SyncStockModal
                    isOpen={showSyncModal}
                    onClose={() => setShowSyncModal(false)}
                    lastSyncInfo={currentSyncInfo}
                    onSuccess={(stats) => {
                        setCurrentSyncInfo(stats);
                        router.visit(route('admin.products.index'), { preserveScroll: true });
                    }}
                />
            </main >
        </div >
    );
}