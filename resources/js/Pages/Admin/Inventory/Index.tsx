import React, { useMemo, useState, useEffect, useRef } from 'react';
import { X, Boxes } from 'lucide-react';
import { router } from '@inertiajs/react';
import Sidebar from '@/Components_Admin/Sidebar';
import AdminHeader from '@/Components_Admin/AdminHeader';
import ProductCreateModal from '../Products/Create';
import SyncStockModal from './SyncStockModal';
import Paginator from '@/Components/Paginator';

interface Product {
    id: number;
    nombre: string;
    precio: string;
    stock: number;
    codigo: string;
    categoria: string;
    accent?: string; // tailwind color class for left border
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface InventoryProps {
    auth: { user: { name?: string; email?: string } };
    categories: Array<{ categoria_id: number; nombre: string }>;
    products?: {
        data: Product[];
        links: PaginationLink[];
    };
    filters?: { q?: string; category?: string };
    lastSyncInfo?: any;
}

export default function InventoryIndex({ auth, categories: serverCategories, products: serverProducts, filters = {}, lastSyncInfo }: InventoryProps) {
    const [showNewModal, setShowNewModal] = useState(false);
    const [showSyncModal, setShowSyncModal] = useState(false);
    const [currentSyncInfo, setCurrentSyncInfo] = useState<any>(lastSyncInfo);
    const [editInitial, setEditInitial] = useState<any | null>(null);
    const [showDetailModal, setShowDetailModal] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
    const [toastMessage, setToastMessage] = useState<string | null>(null);
    const [query, setQuery] = useState<string>((filters as any).q ?? '');
    const [categoryFilter, setCategoryFilter] = useState<string>((filters as any).category ?? 'Todas las Categorias');
    const debounceRef = useRef<number | null>(null);
    

    const [products, setProducts] = useState<Product[]>(
        serverProducts && Array.isArray(serverProducts.data) 
            ? serverProducts.data 
            : []
    );

    // Actualizar productos si el servidor envía nuevos props (Inertia navigations)
    useEffect(() => {
        if (serverProducts && Array.isArray(serverProducts.data)) {
            setProducts(serverProducts.data);
        }
    }, [serverProducts]);
    
    // Preferir categorías desde el servidor si existen
    const categories = useMemo(() => {
        if (serverCategories && serverCategories.length > 0) {
            return ['Todas las Categorias', ...serverCategories.map(c => c.nombre)];
        }
        const set = new Set<string>(products.map(p => p.categoria));
        return ['Todas las Categorias', ...Array.from(set)];
    }, [products, serverCategories]);

    const isInitialMount = useRef(true);

    useEffect(() => {
        setQuery((filters as any)?.q ?? '');
        setCategoryFilter((filters as any)?.category ?? 'Todas las Categorias');
    }, [(filters as any)?.q, (filters as any)?.category]);

    // Usamos búsqueda / filtrado server-side: cuando cambian `query` o `categoryFilter`
    // hacemos una petición Inertia al backend (debounced).
    useEffect(() => {
        if (isInitialMount.current) {
            isInitialMount.current = false;
            return;
        }

        // cancelar timer previo
        if (debounceRef.current) {
            window.clearTimeout(debounceRef.current);
        }

        debounceRef.current = window.setTimeout(() => {
            const currentParams = new URLSearchParams(window.location.search);
            const currentQ = currentParams.get('q') ?? '';
            const currentCategory = currentParams.get('category') ?? 'Todas las Categorias';

            if (
                query !== currentQ ||
                categoryFilter !== currentCategory
            ) {
                router.get('/admin/inventory', { q: query, category: categoryFilter }, { preserveState: true, replace: true });
            }
        }, 450);

        return () => {
            if (debounceRef.current) {
                window.clearTimeout(debounceRef.current);
            }
        };
    }, [query, categoryFilter]);

    // Los productos ya vienen filtrados desde el servidor; los mostramos tal cual
    const filtered = products;

    // Categories for modal (compute once to keep JSX simple)
    const modalCategories = (serverCategories && serverCategories.length > 0)
        ? serverCategories
        : categories.slice(1).map((c, i) => ({ categoria_id: i + 1, nombre: c }));

    // bloquear scroll del body cuando el modal está abierto (igual que Home_Admin)
    useEffect(() => {
        const originalOverflow = document.body.style.overflow;
        if (showNewModal) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = originalOverflow || '';
        }
        return () => {
            document.body.style.overflow = originalOverflow || '';
        };
    }, [showNewModal]);

    // bloquear scroll cuando el modal de detalle está abierto también
    useEffect(() => {
        if (showDetailModal) {
            document.body.style.overflow = 'hidden';
        } else if (!showNewModal) {
            document.body.style.overflow = '';
        }
        return () => { if (!showNewModal) document.body.style.overflow = ''; };
    }, [showDetailModal, showNewModal]);

    // auto-dismiss del toast después de 5 segundos
    useEffect(() => {
        if (!toastMessage) return;
        const t = setTimeout(() => setToastMessage(null), 5000);
        return () => clearTimeout(t);
    }, [toastMessage]);

    // Handlers para detalle / editar / eliminar
    const openProductDetail = (p: Product) => {
        setSelectedProduct(p);
        setShowDetailModal(true);
    };
    const closeProductDetail = () => {
        setSelectedProduct(null);
        setShowDetailModal(false);
    };

    const handleEditProduct = (p: Product) => {
        // Debug: log the product object being edited to help diagnose mapping issues
        try { console.debug('InventoryIndex handleEditProduct, product:', p); (window as any).__lastProduct = p; } catch (e) { /* noop */ }
        
        // prepare modal for edit
        setEditInitial(p as any);
        setShowNewModal(true);
        // close detail if open
        setShowDetailModal(false);
    };

    const handleDeleteProduct = (p: Product) => {
        if (!confirm(`Eliminar ${p.nombre}? Esta acción no se puede deshacer.`)) return;
        try {
            router.delete(route('admin.products.destroy', p.id), {
                onSuccess: () => {
                    setProducts(prev => prev.filter(x => x.id !== p.id));
                    setToastMessage('Producto eliminado correctamente');
                    setShowDetailModal(false);
                }
            });
        } catch (e) {
            // fallback: optimistically remove
            setProducts(prev => prev.filter(x => x.id !== p.id));
            setToastMessage('Producto eliminado (modo offline)');
            setShowDetailModal(false);
        }
    };

    return (
        <>
        <div className="flex bg-gray-50 min-h-screen">
            <Sidebar />

            <main className={`flex-1 p-3 sm:p-6 lg:p-8 min-w-0 w-full overflow-x-hidden ${showNewModal ? 'blur-sm pointer-events-none select-none' : ''}`}>
                <AdminHeader title="Inventario" />

                <div className="bg-white rounded-xl shadow-lg border border-gray-100 min-h-[600px] flex flex-col">
                <div className="p-4 sm:p-6 border-b border-gray-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                        <h2 className="text-lg sm:text-xl font-bold text-gray-800">Gestión de Inventario</h2>
                        {currentSyncInfo?.synced_at_formatted ? (
                            <p className="text-xs text-gray-500 mt-0.5">
                                Stock sincronizado: <span className="font-semibold text-emerald-600">{(currentSyncInfo.with_stock ?? 0).toLocaleString()} con stock</span> ({(currentSyncInfo.total_units ?? 0).toLocaleString()} unidades) el {currentSyncInfo.synced_at_formatted}
                            </p>
                        ) : (
                            <p className="text-xs text-gray-500 mt-0.5">
                                Existencias de productos sincronizadas con el reporte de inventario diario.
                            </p>
                        )}
                    </div>
                    <div className="flex items-center gap-3 w-full sm:w-auto">
                        <button
                            type="button"
                            onClick={() => setShowSyncModal(true)}
                            className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-lg transition-all font-medium text-sm text-center flex items-center justify-center gap-2 shadow-sm"
                        >
                            <Boxes className="w-4 h-4" />
                            Actualizar Stock Diario
                        </button>
                        <button
                            type="button"
                            onClick={() => setShowNewModal(true)}
                            className="w-full sm:w-auto bg-[#DF0A22] text-white px-4 py-2.5 rounded-lg hover:bg-[#C0091D] transition-colors font-medium text-sm text-center"
                        >
                            + Nuevo Producto
                        </button>
                    </div>
                </div>

                <div className="px-4 sm:px-6 py-4 sm:py-6">
                    <div className="bg-gray-100 rounded-lg p-4 sm:p-6 flex flex-col md:flex-row gap-4 sm:gap-6">
                        <div className="flex-1">
                            <label className="block text-xs sm:text-sm font-semibold text-gray-600 mb-1.5">Buscar Producto</label>
                            <div className="relative">
                                <input
                                    value={query}
                                    onChange={(e) => setQuery(e.target.value)}
                                    onKeyDown={(e) => { if (e.key === 'Enter') router.get('/admin/inventory', { q: query, category: categoryFilter }, { preserveState: true, replace: true }); }}
                                    type="text"
                                    placeholder="Nombre o SKU del producto"
                                    className="w-full pl-4 pr-10 py-2.5 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all text-sm bg-white"
                                />
                                <i className="fa-solid fa-magnifying-glass absolute right-3 top-3 text-gray-400" />
                            </div>
                        </div>
                        <div className="flex-1">
                            <label className="block text-xs sm:text-sm font-semibold text-gray-600 mb-1.5">Filtrar por categoría</label>
                            <div className="relative">
                                <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="w-full pl-4 pr-10 py-2.5 rounded-lg border border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all text-sm appearance-none bg-white cursor-pointer">
                                    {categories.map(cat => <option key={cat}>{cat}</option>)}
                                </select>
                                <i className="fa-solid fa-chevron-down absolute right-3 top-3 text-gray-400 pointer-events-none" />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="p-4 sm:p-6 pt-0 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                    {filtered.map(p => {
                        const s = Number(p.stock ?? 0);
                        // calcular clase de acento (barra izquierda) según stock
                        let accentClass = p.accent ?? 'bg-blue-500';
                        if (!p.accent) {
                            if (isNaN(s) || s >= 15) {
                                accentClass = 'bg-blue-500';
                            } else if (s >= 8 && s <= 14) {
                                accentClass = 'bg-yellow-400';
                            } else {
                                accentClass = 'bg-red-500';
                            }
                        }

                        return (
                        <div key={p.id} className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow relative group">
                            <div className={`absolute left-0 top-4 bottom-4 w-1 ${accentClass} rounded-r`} />
                            <div className="ml-2">
                            <div className="ml-2 cursor-pointer" onClick={() => openProductDetail(p)}>
                                <div className="flex justify-between items-start mb-4">
                                    <h3 className="font-medium text-gray-800 text-lg leading-tight w-2/3">{p.nombre}</h3>
                                    {/* Stock badge with color rules: >=15 gray, 8-14 yellow, 1-7 red, 0 agotado */}
                                    <div className="flex items-center">
                                        {(() => {
                                            const s = Number(p.stock ?? 0);
                                            if (isNaN(s)) return null;
                                            if (s <= 0) {
                                                return (
                                                    <span className="inline-flex items-center bg-red-600 text-white text-xs font-semibold px-2.5 py-1 rounded-md">
                                                        Agotado
                                                    </span>
                                                );
                                            }
                                            if (s >= 15) {
                                                return (
                                                    <span className="inline-flex flex-col items-center bg-gray-100 text-gray-700 text-xs font-semibold px-2.5 py-1 rounded-md min-w-[60px]">
                                                        <span className="text-[10px] uppercase font-normal mb-0.5">En stock:</span>
                                                        <span className="text-sm">{s}</span>
                                                    </span>
                                                );
                                            }
                                            if (s >= 8 && s <= 14) {
                                                return (
                                                    <span className="inline-flex flex-col items-center bg-yellow-400 text-black text-xs font-semibold px-2.5 py-1 rounded-md min-w-[60px]">
                                                        <span className="text-[10px] uppercase font-normal mb-0.5">En stock:</span>
                                                        <span className="text-sm">{s}</span>
                                                    </span>
                                                );
                                            }
                                            return (
                                                <span className="inline-flex flex-col items-center bg-red-500 text-white text-xs font-semibold px-2.5 py-1 rounded-md min-w-[60px]">
                                                    <span className="text-[10px] uppercase font-normal mb-0.5">En stock:</span>
                                                    <span className="text-sm">{s}</span>
                                                </span>
                                            );
                                        })()}
                                    </div>
                                </div>
                                <div className="mb-4">
                                    <span className="text-2xl font-bold text-gray-900">{p.precio}</span>
                                </div>
                                <div className="flex justify-between items-end">
                                    <div>
                                        <p className="text-xs text-gray-500 font-bold mb-0.5">SKU: <span className="text-gray-800">{p.codigo}</span></p>
                                        <p className="text-xs text-gray-500 font-bold">Categoría: <span className="text-gray-800">{p.categoria}</span></p>
                                    </div>
                                    <div className="flex gap-2">
                                        <button type="button" onClick={(e) => { e.stopPropagation(); handleEditProduct(p); }} className="text-gray-400 hover:text-blue-600 transition-colors"><i className="fa-regular fa-pen-to-square text-lg" /></button>
                                        <button type="button" onClick={(e) => { e.stopPropagation(); handleDeleteProduct(p); }} className="text-gray-400 hover:text-red-500 transition-colors"><i className="fa-regular fa-trash-can text-lg" /></button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                        );
                    })}
                </div>

                {serverProducts && serverProducts.links && (
                    <div className="px-6 pb-6 mt-auto">
                        <Paginator links={serverProducts.links} />
                    </div>
                )}
            </div>

            </main>

            {/* Modal: reutiliza el modal de creación ya existente (fuera de <main>, igual que Home_Admin) */}
            {showDetailModal && selectedProduct && (
                <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex items-center justify-center p-4 backdrop-blur-sm modal-transition">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden transform transition-all scale-100">
                        <div className="bg-gray-50 px-6 py-4 border-b border-gray-100 flex justify-between items-center">
                            <h3 className="text-lg font-bold text-gray-800">Detalle del Producto</h3>
                            <button
                                onClick={closeProductDetail}
                                className="text-gray-500 hover:text-gray-700 transition-colors focus:outline-none rounded-full p-2"
                                aria-label="Cerrar detalles"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <div className="p-8">
                            <div className="flex justify-between items-start mb-6">
                                <div>
                                    <h2 className="text-2xl font-bold text-gray-900 mb-1">{selectedProduct.nombre}</h2>
                                    <span className="inline-block bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded font-medium tracking-wide uppercase">{selectedProduct.categoria}</span>
                                </div>
                                <div className="text-right">
                                    <p className="text-3xl font-bold text-blue-900">{selectedProduct.precio}</p>
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4 mb-8 bg-gray-50 p-4 rounded-xl border border-gray-100">
                                <div className="col-span-1">
                                    <p className="text-xs text-gray-500 font-bold uppercase mb-1">Código de parte</p>
                                    <p className="text-gray-800 font-mono font-medium">{selectedProduct.codigo}</p>
                                </div>
                                <div className="col-span-1">
                                    <p className="text-xs text-gray-500 font-bold uppercase mb-1">Existencias</p>
                                    <div className="flex items-center gap-2">
                                         <span className="text-gray-800 font-bold">{selectedProduct.stock}</span>
                                         <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase" id="detail-stock-badge">{Number(selectedProduct.stock) <= 0 ? 'Agotado' : Number(selectedProduct.stock) < 8 ? 'Stock Crítico' : Number(selectedProduct.stock) < 15 ? 'Stock Medio' : 'En Stock'}</span>
                                    </div>
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <button onClick={() => handleEditProduct(selectedProduct)} className="flex items-center justify-center gap-2 w-full py-3 rounded-lg border-2 border-blue-900 text-blue-900 font-bold hover:bg-blue-50 transition-colors group">
                                    <i className="fa-regular fa-pen-to-square" /> Editar
                                </button>
                                <button onClick={() => handleDeleteProduct(selectedProduct)} className="flex items-center justify-center gap-2 w-full py-3 rounded-lg bg-red-600 text-white font-bold hover:bg-red-700 shadow-md hover:shadow-lg transition-all group">
                                    <i className="fa-regular fa-trash-can" /> Eliminar
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {showNewModal && (
                <ProductCreateModal
                    categories={modalCategories}
                    onClose={() => { setShowNewModal(false); setEditInitial(null); }}
                    onCreated={(name) => { setToastMessage(`Producto ${name} creado correctamente`); setShowNewModal(false); setEditInitial(null); window.location.reload(); }}
                />
            )}

            <SyncStockModal
                isOpen={showSyncModal}
                onClose={() => setShowSyncModal(false)}
                lastSyncInfo={currentSyncInfo}
                onSuccess={(stats) => {
                    setCurrentSyncInfo(stats);
                    setToastMessage('¡Stock diario sincronizado exitosamente!');
                }}
            />

            {toastMessage && (
                <div className="fixed bottom-4 right-4 z-50">
                    <div className="bg-green-600 text-white px-4 py-3 rounded shadow-lg flex items-center gap-3">
                        <div className="flex-1">{toastMessage}</div>
                        <button onClick={() => setToastMessage(null)} className="p-1 rounded hover:bg-green-700/60" aria-label="Cerrar notificación">
                            <X className="w-4 h-4 text-white" />
                        </button>
                    </div>
                </div>
            )}

        </div>
        </>
    );
}
