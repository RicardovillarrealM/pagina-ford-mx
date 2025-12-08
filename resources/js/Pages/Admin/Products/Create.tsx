import React, { useState, useRef, useEffect } from 'react';
import { useForm } from '@inertiajs/react';
import { Inertia } from '@inertiajs/inertia';
import { Plus, X } from 'lucide-react';

interface Category {
    categoria_id: number;
    nombre: string;
}

interface ProductCreateModalProps {
    categories: Category[];
    onClose: () => void;
    onCreated?: (productName: string) => void;
    initial?: any;
}

export default function ProductCreateModal({ categories, onClose, onCreated, initial }: ProductCreateModalProps) {
    const initialValues = {
        sku: initial?.sku ?? '',
        nombre: initial?.nombre ?? '',
        descripcion: initial?.descripcion ?? '',
        precio: (initial && typeof initial.precio !== 'undefined') ? String(initial.precio) : '0',
        stock: (initial && typeof initial.stock !== 'undefined') ? String(initial.stock) : '0',
        categoria_id: initial?.categoria_id ?? '',
        imagenes: [] as File[],
        compatibilidad: initial?.compatibilidad ?? [] as { marca: string; modelo: string; ano: string }[],
        atributos: initial?.atributos ?? [] as { nombre: string; valor: string }[],
    };

    const { data, setData, post, put, processing, errors, reset } = useForm(initialValues);

    const [isDragging, setIsDragging] = useState(false);
    const dropRef = useRef<HTMLDivElement | null>(null);
    const [images, setImages] = useState<Array<{ file: File; url: string }>>([]);
    const [dragIndex, setDragIndex] = useState<number | null>(null);
    const imagesRef = useRef<typeof images>(images);

    useEffect(() => {
        imagesRef.current = images;
    }, [images]);

    useEffect(() => {
        return () => {
            imagesRef.current.forEach(img => URL.revokeObjectURL(img.url));
        };
    }, []);
    const [result, setResult] = useState<null | { type: 'success' | 'error'; message: string; details?: string[] }>(null);
    const [submitting, setSubmitting] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const selectedCategoryName = React.useMemo(() => {
        const id = Number(data.categoria_id);
        const cat = categories.find(c => Number(c.categoria_id) === id);
        return cat ? cat.nombre : '';
    }, [data.categoria_id, categories]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setShowConfirm(true);
    };

    const confirmSubmit = () => {
        setShowConfirm(false);
        setResult(null);
        setSubmitting(true);
        const isEdit = !!(initial && (initial as any).id);

        const onSuccessCommon = (createdName: string, successMessage: string) => {
            setResult({ type: 'success', message: successMessage, details: [`Nombre: ${createdName}`] });
            images.forEach(img => URL.revokeObjectURL(img.url));
            reset();
            setImages([]);
            setData('imagenes', []);
            if (onCreated) onCreated(createdName);
            setSubmitting(false);
        };

        if (isEdit) {
            // Edit (PUT)
            put(route('admin.products.update', (initial as any).id), {
                forceFormData: true,
                onSuccess: () => {
                    const createdName = data.nombre;
                    onSuccessCommon(createdName, 'Producto actualizado exitosamente');
                },
                onError: (errs) => {
                    const list = Object.values(errs).map(v => String(v));
                    setResult({ type: 'error', message: 'Error: producto no actualizado', details: list });
                    setSubmitting(false);
                }
            });
            return;
        }

        // Create (POST)
        post(route('admin.products.store'), {
            forceFormData: true,
            onSuccess: () => {
                const createdName = data.nombre;
                onSuccessCommon(createdName, 'Producto agregado exitosamente');
                // Refrescar solo las props relevantes del dashboard para actualizar el contador.
                try {
                    Inertia.get(route('admin.home'), {}, { preserveState: false, preserveScroll: false });
                } catch (e) {
                    try { Inertia.reload(); } catch (er) { /* noop */ }
                }

                try {
                    const statsUrl = (typeof route === 'function') ? route('admin.stats') : '/admin/stats';
                    fetch(statsUrl, { credentials: 'same-origin', headers: { 'Accept': 'application/json' } })
                        .then(res => res.ok ? res.json() : Promise.reject(res))
                        .then((json) => {
                            try {
                                window.dispatchEvent(new CustomEvent('admin:stats-updated', { detail: json }));
                            } catch (e) {
                                (window as any).page = (window as any).page || {};
                                (window as any).page.props = (window as any).page.props || {};
                                (window as any).page.props.productsInStock = json.productsInStock || json.productsWithStockCount || 0;
                                (window as any).page.props.productsWithStockCount = json.productsWithStockCount || 0;
                                (window as any).page.props.productsAddedThisWeek = json.productsAddedThisWeek || 0;
                            }
                        })
                        .catch(() => {
                            const adminUrl = (typeof route === 'function') ? route('admin.home') : '/admin';
                            if (typeof window !== 'undefined') window.location.href = adminUrl;
                        });
                } catch (e) {
                    try { window.location.href = (typeof route === 'function') ? route('admin.home') : '/admin'; } catch (err) { window.location.href = '/admin'; }
                }
            },
            onError: (errs) => {
                const list = Object.values(errs).map(v => String(v));
                setResult({ type: 'error', message: 'Error: producto no agregado', details: list });
                setSubmitting(false);
            }
        });
    };

    const handleFiles = (fileList: FileList | null) => {
        if (!fileList || fileList.length === 0) return;
        const files = Array.from(fileList);
        const newImgs = files.map((f) => ({ file: f, url: URL.createObjectURL(f) }));
        setImages((prev) => {
            const merged = [...prev, ...newImgs];
            // actualizar form data como File[]
            setData('imagenes', merged.map(i => i.file));
            return merged;
        });
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
        handleFiles(e.dataTransfer.files);
    };

    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);
    };

    const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
    };

    const removeImageAt = (index: number) => {
        setImages((prev) => {
            const next = prev.slice();
            // revoke url
            URL.revokeObjectURL(next[index].url);
            next.splice(index, 1);
            setData('imagenes', next.map(i => i.file));
            return next;
        });
    };

    const onThumbDragStart = (e: React.DragEvent, index: number) => {
        setDragIndex(index);
        e.dataTransfer.effectAllowed = 'move';
    };

    const onThumbDragOver = (e: React.DragEvent, index: number) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
    };

    const onThumbDrop = (e: React.DragEvent, index: number) => {
        e.preventDefault();
        if (dragIndex === null) return;
        setImages((prev) => {
            const arr = prev.slice();
            const [moved] = arr.splice(dragIndex, 1);
            arr.splice(index, 0, moved);
            setData('imagenes', arr.map(i => i.file));
            return arr;
        });
        setDragIndex(null);
    };

    const [newCompat, setNewCompat] = useState({ marca: '', modelo: '', ano: '' });
    const [newAttr, setNewAttr] = useState({ nombre: '', valor: '' });

    const addCompatibility = () => {
        if (!newCompat.marca.trim() && !newCompat.modelo.trim() && !newCompat.ano.trim()) return;
        const next = [...(data.compatibilidad || []), { ...newCompat }];
        setData('compatibilidad', next);
        setNewCompat({ marca: '', modelo: '', ano: '' });
    };

    const removeCompatibility = (index: number) => {
        const next = (data.compatibilidad || []).slice();
        next.splice(index, 1);
        setData('compatibilidad', next);
    };

    const addAttribute = () => {
        if (!newAttr.nombre.trim() || !newAttr.valor.trim()) return;
        const next = [...(data.atributos || []), { ...newAttr }];
        setData('atributos', next);
        setNewAttr({ nombre: '', valor: '' });
    };

    const removeAttribute = (index: number) => {
        const next = (data.atributos || []).slice();
        next.splice(index, 1);
        setData('atributos', next);
    };

    // Escape key handling: close result overlay first, else modal
    useEffect(() => {
        const handler = (ev: KeyboardEvent) => {
            if (ev.key === 'Escape') {
                if (result) {
                    setResult(null);
                } else {
                    onClose();
                }
            }
        };
        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    }, [result, onClose]);

    // Auto-dismiss de mensajes (éxito/error) después de 5 segundos
    useEffect(() => {
        if (!result) return;
        const id = setTimeout(() => setResult(null), 5000); // 5s
        return () => clearTimeout(id);
    }, [result]);

    return (
        <div className="fixed inset-0 z-50 flex items-start justify-center p-4 sm:p-6 overflow-y-auto">
            <div className="fixed inset-0 bg-black/10 backdrop-blur-sm" onClick={onClose} />
            <div className="relative bg-white w-full max-w-4xl rounded-2xl shadow-xl border border-gray-200 max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between p-4 border-b">
                    <h2 className="font-semibold text-xl text-gray-800">Crear Nuevo Producto</h2>
                    <button onClick={onClose} className="rounded-lg p-2 text-gray-500 hover:bg-gray-100" aria-label="Cerrar">
                        <X className="w-5 h-5" />
                    </button>
                </div>
                <div className={`p-6 ${submitting ? 'pointer-events-none select-none' : ''}`}>
                    <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-6">
                        <div>
                            <label htmlFor="sku" className="block text-sm font-medium text-gray-700">No. de parte (SKU)</label>
                            <input
                                id="sku"
                                type="text"
                                value={data.sku}
                                onChange={(e) => setData('sku', e.target.value)}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                                required
                            />
                            {errors.sku && <p className="text-sm text-red-600 mt-1">{errors.sku}</p>}
                        </div>
                        <div>
                            <label htmlFor="nombre" className="block text-sm font-medium text-gray-700">Nombre</label>
                            <input
                                id="nombre"
                                type="text"
                                value={data.nombre}
                                onChange={(e) => setData('nombre', e.target.value)}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                                required
                            />
                            {errors.nombre && <p className="text-sm text-red-600 mt-1">{errors.nombre}</p>}
                        </div>
                        <div>
                            <label htmlFor="categoria_id" className="block text-sm font-medium text-gray-700">Categoría</label>
                            <select
                                id="categoria_id"
                                value={data.categoria_id}
                                onChange={(e) => setData('categoria_id', e.target.value)}
                                className="mt-1 block w-full rounded-md border-gray-300 bg-white shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                                required
                            >
                                <option value="">Selecciona una categoría</option>
                                {categories.map(c => (
                                    <option key={c.categoria_id} value={c.categoria_id}>{c.nombre}</option>
                                ))}
                            </select>
                            {errors.categoria_id && <p className="text-sm text-red-600 mt-1">{errors.categoria_id}</p>}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label htmlFor="precio" className="block text-sm font-medium text-gray-700">Precio ($)</label>
                                <input
                                    id="precio"
                                    type="number"
                                    step="0.01"
                                    value={data.precio}
                                    onFocus={() => { if (String(data.precio) === '0') setData('precio', ''); }}
                                    onChange={(e) => setData('precio', e.target.value)}
                                    onBlur={(e) => { if (String(e.target.value).trim() === '') setData('precio', '0'); }}
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                                    required
                                />
                                {errors.precio && <p className="text-sm text-red-600 mt-1">{errors.precio}</p>}
                            </div>
                            <div>
                                <label htmlFor="stock" className="block text-sm font-medium text-gray-700">Stock</label>
                                <input
                                    id="stock"
                                    type="number"
                                    value={data.stock}
                                    onFocus={() => { if (String(data.stock) === '0') setData('stock', ''); }}
                                    onChange={(e) => setData('stock', e.target.value)}
                                    onBlur={(e) => { if (String(e.target.value).trim() === '') setData('stock', '0'); }}
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                                    required
                                />
                                {errors.stock && <p className="text-sm text-red-600 mt-1">{errors.stock}</p>}
                            </div>
                        </div>

                        <div>
                            <label htmlFor="descripcion" className="block text-sm font-medium text-gray-700">Descripción</label>
                            <textarea
                                id="descripcion"
                                value={data.descripcion}
                                onChange={(e) => setData('descripcion', e.target.value)}
                                rows={4}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                            />
                            {errors.descripcion && <p className="text-sm text-red-600 mt-1">{errors.descripcion}</p>}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Imágenes del Producto</label>
                            <div
                                ref={dropRef}
                                onDrop={handleDrop}
                                onDragOver={handleDragOver}
                                onDragLeave={handleDragLeave}
                                className={`mt-1 flex flex-col items-center justify-center w-full rounded-xl border-2 border-dashed ${isDragging ? 'border-indigo-500 bg-indigo-50' : 'border-gray-300 bg-gray-50'} p-6 text-center transition-colors`}
                            >
                                <p className="text-sm text-gray-600">Arrastra y suelta imágenes aquí, o</p>
                                <label htmlFor="imagenes" className="mt-2 inline-block cursor-pointer px-3 py-1.5 rounded-md bg-indigo-600 text-white text-sm hover:bg-indigo-700">
                                    Selecciona archivos
                                </label>
                                <input id="imagenes" type="file" onChange={(e) => handleFiles(e.target.files)} className="hidden" accept="image/*" multiple />
                                <div className="mt-3 text-xs text-gray-700">Puedes subir varias imágenes. Arrastra para reordenar. La primera será la principal.</div>
                            </div>
                            {errors.imagenes && <p className="text-sm text-red-600 mt-1">{errors.imagenes}</p>}

                            {images.length > 0 && (
                                <div className="mt-4 grid grid-cols-3 sm:grid-cols-4 gap-3">
                                    {images.map((img, idx) => (
                                        <div
                                            key={img.url}
                                            draggable
                                            onDragStart={(e) => onThumbDragStart(e, idx)}
                                            onDragOver={(e) => onThumbDragOver(e, idx)}
                                            onDrop={(e) => onThumbDrop(e, idx)}
                                            className="relative bg-white rounded overflow-hidden border"
                                        >
                                            {idx === 0 && (
                                                <span className="absolute top-1 left-1 bg-blue-600 text-white text-xs px-2 py-0.5 rounded">Principal</span>
                                            )}
                                            <img src={img.url} alt={`img-${idx}`} className="w-full h-28 object-cover" />
                                            <button type="button" onClick={() => removeImageAt(idx)} className="absolute top-1 right-1 bg-white rounded-full p-1 shadow">
                                                <X className="w-4 h-4 text-gray-700" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="border-t border-gray-200 pt-4">
                            <h4 className="text-md font-medium text-gray-900 mb-2">Compatibilidad</h4>
                            <div className="space-y-2 mb-3">
                                { (data.compatibilidad || []).length === 0 && (
                                    <p className="text-xs text-gray-500">No hay vehículos compatibles agregados.</p>
                                )}
                                { (data.compatibilidad || []).map((c: any, i: number) => (
                                    <div key={i} className="flex items-center justify-between bg-gray-50 p-2 rounded">
                                        <div className="text-sm text-gray-700">
                                            <div><span className="font-medium">Marca:</span> {c.marca || '-'}</div>
                                            <div><span className="font-medium">Modelo:</span> {c.modelo || '-'}</div>
                                            <div><span className="font-medium">Año:</span> {c.ano || '-'}</div>
                                        </div>
                                        <div>
                                            <button type="button" onClick={() => removeCompatibility(i)} className="text-sm text-red-600 px-2 py-1 rounded hover:bg-red-50">Eliminar</button>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-end mb-4">
                                <div>
                                    <label className="block text-xs text-gray-600">Marca</label>
                                    <input type="text" value={newCompat.marca} onChange={(e) => setNewCompat(prev => ({ ...prev, marca: e.target.value }))} className="mt-1 block w-full rounded-md border-gray-300 sm:text-sm" />
                                </div>
                                <div>
                                    <label className="block text-xs text-gray-600">Modelo</label>
                                    <input type="text" value={newCompat.modelo} onChange={(e) => setNewCompat(prev => ({ ...prev, modelo: e.target.value }))} className="mt-1 block w-full rounded-md border-gray-300 sm:text-sm" />
                                </div>
                                <div>
                                    <label className="block text-xs text-gray-600">Año</label>
                                    <input type="text" value={newCompat.ano} onChange={(e) => setNewCompat(prev => ({ ...prev, ano: e.target.value }))} className="mt-1 block w-full rounded-md border-gray-300 sm:text-sm" />
                                </div>
                            </div>
                            <div className="mb-4">
                                <button type="button" onClick={addCompatibility} className="text-sm text-indigo-600 hover:text-indigo-900 flex items-center gap-1"><Plus className="w-4 h-4" /> Añadir Vehículo Compatible</button>
                            </div>

                            <h4 className="text-md font-medium text-gray-900 mb-2">Atributos</h4>
                            <div className="space-y-2 mb-3">
                                { (data.atributos || []).length === 0 && (
                                    <p className="text-xs text-gray-500">No hay atributos agregados.</p>
                                )}
                                { (data.atributos || []).map((a: any, i: number) => (
                                    <div key={i} className="flex items-center justify-between bg-gray-50 p-2 rounded">
                                        <div className="text-sm text-gray-700">
                                            <div><span className="font-medium">{a.nombre || '-'}</span>: {a.valor || '-'}</div>
                                        </div>
                                        <div>
                                            <button type="button" onClick={() => removeAttribute(i)} className="text-sm text-red-600 px-2 py-1 rounded hover:bg-red-50">Eliminar</button>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-end mb-4">
                                <div>
                                    <label className="block text-xs text-gray-600">Nombre</label>
                                    <input type="text" value={newAttr.nombre} onChange={(e) => setNewAttr(prev => ({ ...prev, nombre: e.target.value }))} className="mt-1 block w-full rounded-md border-gray-300 sm:text-sm" />
                                </div>
                                <div className="sm:col-span-2">
                                    <label className="block text-xs text-gray-600">Valor</label>
                                    <input type="text" value={newAttr.valor} onChange={(e) => setNewAttr(prev => ({ ...prev, valor: e.target.value }))} className="mt-1 block w-full rounded-md border-gray-300 sm:text-sm" />
                                </div>
                            </div>
                            <div>
                                <button type="button" onClick={addAttribute} className="text-sm text-indigo-600 hover:text-indigo-900 flex items-center gap-1"><Plus className="w-4 h-4" /> Añadir Atributo</button>
                            </div>
                        </div>

                        <div className="flex justify-end gap-4 border-t border-gray-200 pt-6">
                            <button type="button" onClick={() => {
                                // limpiar imágenes y form
                                images.forEach(img => URL.revokeObjectURL(img.url));
                                reset();
                                setImages([]);
                                setData('imagenes', []);
                                const input = document.getElementById('imagenes') as HTMLInputElement | null;
                                if (input) input.value = '';
                            }} className="rounded-md border border-gray-300 bg-white py-2 px-4 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50">
                                Limpiar
                            </button>
                            <button
                                type="submit"
                                disabled={processing || submitting}
                                className="flex items-center justify-center rounded-md bg-indigo-600 py-2 px-4 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50 min-w-[160px]"
                            >
                                {(processing || submitting) && (
                                    <span className="inline-block w-4 h-4 mr-2 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                )}
                                {processing || submitting ? 'Guardando...' : 'Guardar Producto'}
                            </button>
                            <button type="button" onClick={onClose} className="rounded-md bg-gray-100 py-2 px-4 text-sm font-medium text-gray-700 hover:bg-gray-200">
                                Cancelar
                            </button>
                        </div>
                    </form>
                </div>
                {showConfirm && !result && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm animate-fadeIn" onClick={() => setShowConfirm(false)}>
                        <div className="relative w-full max-w-md rounded-xl shadow-lg border p-6 bg-white transform animate-scaleIn" onClick={(e) => e.stopPropagation()}>
                            <h3 className="text-lg font-semibold text-gray-800 mb-2">Confirmar creación de producto</h3>
                            <p className="text-sm text-gray-600">¿Confirmas que deseas agregar este producto?</p>
                            <div className="mt-4 rounded-lg border bg-gray-50 p-4">
                                <dl className="grid grid-cols-1 gap-y-2 text-sm text-gray-700">
                                    <div className="flex items-start justify-between">
                                        <dt className="font-medium text-gray-800">SKU</dt>
                                        <dd className="text-gray-700">{data.sku || '-'}
                                        </dd>
                                    </div>
                                    <div className="flex items-start justify-between">
                                        <dt className="font-medium text-gray-800">Nombre</dt>
                                        <dd className="text-gray-700">{data.nombre || '-'}</dd>
                                    </div>
                                    <div className="flex items-start justify-between">
                                        <dt className="font-medium text-gray-800">Categoría</dt>
                                        <dd className="text-gray-700">{selectedCategoryName || '-'}</dd>
                                    </div>
                                    <div className="flex items-start justify-between">
                                        <dt className="font-medium text-gray-800">Precio</dt>
                                        <dd className="text-gray-700">{Number.isFinite(Number(data.precio)) ? `$${Number(Number(data.precio)).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : '-'}</dd>
                                    </div>
                                    <div className="flex items-start justify-between">
                                        <dt className="font-medium text-gray-800">Stock</dt>
                                        <dd className="text-gray-700">{Number.isFinite(Number(data.stock)) ? Number(data.stock) : '-'}</dd>
                                    </div>
                                </dl>
                                {images.length > 0 && (
                                    <div className="mt-3">
                                        <p className="text-xs text-gray-500 mb-1">Vista previa de imagen principal</p>
                                        <img src={images[0].url} alt="Vista previa" className="max-h-28 rounded border object-contain mx-auto" />
                                    </div>
                                )}
                                {(data.compatibilidad && data.compatibilidad.length > 0) && (
                                    <div className="mt-3">
                                        <p className="text-xs text-gray-500 mb-1">Compatibilidades</p>
                                        <ul className="text-sm text-gray-700 list-disc list-inside">
                                            {data.compatibilidad.map((c: any, i: number) => (
                                                <li key={i}>{c.marca || '-'} {c.modelo ? `- ${c.modelo}` : ''} {c.ano ? `(${c.ano})` : ''}</li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                                {(data.atributos && data.atributos.length > 0) && (
                                    <div className="mt-3">
                                        <p className="text-xs text-gray-500 mb-1">Atributos</p>
                                        <ul className="text-sm text-gray-700 list-disc list-inside">
                                            {data.atributos.map((a: any, i: number) => (
                                                <li key={i}>{a.nombre}: {a.valor}</li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </div>
                            <div className="flex justify-end gap-3">
                                <button type="button" onClick={() => setShowConfirm(false)} className="px-4 py-2 rounded-md bg-gray-100 text-gray-800 text-sm hover:bg-gray-200">Cancelar</button>
                                <button type="button" onClick={confirmSubmit} className="px-4 py-2 rounded-md bg-indigo-600 text-white text-sm hover:bg-indigo-700">Confirmar</button>
                            </div>
                            <button type="button" onClick={() => setShowConfirm(false)} className="absolute top-3 right-3 p-1 rounded hover:bg-gray-100" aria-label="Cerrar">
                                <X className="w-5 h-5 text-gray-700" />
                            </button>
                        </div>
                    </div>
                )}
                {(processing || submitting) && !result && !showConfirm && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/70 backdrop-blur-sm">
                        <div className="flex flex-col items-center gap-3">
                            <span className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                            <p className="text-sm text-indigo-700 font-medium">Procesando...</p>
                        </div>
                    </div>
                )}
                {result && (
                    <div
                        className="fixed inset-0 z-50 flex items-center justify-center bg-white/80 backdrop-blur-sm animate-fadeIn"
                        onClick={() => setResult(null)}
                    >
                        <div
                            className={`relative w-full max-w-md rounded-xl shadow-lg border p-6 transform animate-scaleIn ${result.type === 'success' ? 'border-green-300 bg-green-50' : 'border-red-300 bg-red-50'}`}
                            onClick={(e) => e.stopPropagation()}
                        >
                            <button
                                type="button"
                                onClick={() => setResult(null)}
                                className="absolute top-3 right-3 p-1 rounded hover:bg-gray-100"
                                aria-label="Cerrar"
                            >
                                <X className="w-5 h-5 text-gray-700" />
                            </button>
                            <h3 className={`text-lg font-semibold mb-2 ${result.type === 'success' ? 'text-green-700' : 'text-red-700'}`}>{result.message}</h3>
                            {result.details && result.details.length > 0 && (
                                <ul className="mb-4 list-disc list-inside text-sm text-gray-700 space-y-1 max-h-40 overflow-y-auto">
                                    {result.details.map((d, i) => <li key={i}>{d}</li>)}
                                </ul>
                            )}
                            <div className="flex justify-end gap-3">
                                {result.type === 'error' && (
                                    <>
                                        <button
                                            type="button"
                                            onClick={() => setResult(null)}
                                            className="px-4 py-2 rounded-md bg-gray-200 text-gray-800 text-sm hover:bg-gray-300"
                                        >
                                            Volver al formulario
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => { setResult(null); onClose(); }}
                                            className="px-4 py-2 rounded-md bg-red-600 text-white text-sm font-medium hover:bg-red-700"
                                        >
                                            Cerrar todo
                                        </button>
                                    </>
                                )}
                                {result.type === 'success' && (
                                    <button
                                        type="button"
                                        onClick={() => { setResult(null); onClose(); }}
                                        className="px-4 py-2 rounded-md bg-green-600 text-white text-sm font-medium hover:bg-green-700"
                                    >
                                        Cerrar
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}