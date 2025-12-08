import React, { useState, useRef, useEffect } from 'react';
import { useForm } from '@inertiajs/react';
import { Plus, X } from 'lucide-react';

interface Category {
    categoria_id: number;
    nombre: string;
}

interface ProductCreateModalProps {
    categories: Category[];
    onClose: () => void;
    onCreated?: (productName: string) => void;
}

<<<<<<< Updated upstream
export default function ProductCreateModal({ categories, onClose, onCreated }: ProductCreateModalProps) {
    const { data, setData, post, processing, errors, reset } = useForm({
        sku: '',
        nombre: '',
        descripcion: '',
        precio: 0,
        stock: 0,
        categoria_id: '',
        imagen: null as File | null,
        compatibilidad: [] as { vehiculo_id: number }[],
        atributos: [] as { atributo_id: number; valor: string }[],
    });
=======
export default function ProductCreateModal({ categories, onClose, onCreated, initial }: ProductCreateModalProps) {
    // Map initial prop flexibly: accept 'codigo' as sku and try to resolve categoria name -> id
    const resolveCategoriaId = (catName: any) => {
        if (!catName) return '';
        const found = categories.find(c => String(c.nombre).toLowerCase() === String(catName).toLowerCase());
        return found ? String(found.categoria_id) : '';
    };

    const mappedInitial = {
        sku: initial?.sku ?? initial?.codigo ?? '',
        nombre: initial?.nombre ?? '',
        descripcion: initial?.descripcion ?? '',
        precio: (initial && typeof initial.precio !== 'undefined') ? String(initial.precio) : '0',
        stock: (initial && typeof initial.stock !== 'undefined') ? String(initial.stock) : '0',
        categoria_id: initial?.categoria_id ?? resolveCategoriaId(initial?.categoria),
        imagenes: [] as File[],
        compatibilidad: initial?.compatibilidad ?? [] as { marca: string; modelo: string; ano: string }[],
        atributos: initial?.atributos ?? [] as { nombre: string; valor: string }[],
    };

    const { data, setData, post, processing, errors, reset } = useForm(mappedInitial);

    // If `initial` changes after mount (editing an existing product), sync the form values
    useEffect(() => {
        if (!initial) return;

        // Debug: mostrar la forma de `initial` para adaptar si vienen otras claves
        try { console.log('ProductCreateModal initial:', initial); (window as any).__lastModalInitial = initial; } catch (e) { /* ignore */ }

        const skuVal = initial?.sku ?? initial?.codigo ?? initial?.code ?? '';
        const nombreVal = initial?.nombre ?? initial?.name ?? '';
        const descripcionVal = initial?.descripcion ?? initial?.description ?? '';

        // Precio: aceptar varios alias y limpiar formato si viene con símbolos
        let precioRaw = initial?.precio ?? initial?.price ?? initial?.precio_formatted ?? '';
        if (typeof precioRaw === 'string') {
            // eliminar símbolos y comas, pero conservar decimales
            const cleaned = precioRaw.replace(/[^0-9\.\-]/g, '');
            precioRaw = cleaned === '' ? '' : cleaned;
        }
        const precioVal = (typeof precioRaw !== 'undefined' && precioRaw !== null) ? String(precioRaw) : '';

        const stockVal = (initial && typeof initial.stock !== 'undefined') ? String(initial.stock) : (initial && typeof initial.qty !== 'undefined') ? String(initial.qty) : '';
        const categoriaVal = initial?.categoria_id ?? resolveCategoriaId(initial?.categoria ?? initial?.category ?? '');

        // Compatibilidad: normalizar objetos con distintos nombres de campos
        let compatRaw = initial?.compatibilidad ?? initial?.compatibilities ?? initial?.compatibility ?? [];
        // If compat comes as JSON string, try to parse
        if (typeof compatRaw === 'string') {
            try { compatRaw = JSON.parse(compatRaw); } catch (e) { compatRaw = []; }
        }
        const compat = Array.isArray(compatRaw) ? compatRaw.map((c: any) => ({
            marca: c?.marca ?? c?.brand ?? c?.make ?? c?.Marca ?? '',
            modelo: c?.modelo ?? c?.model ?? c?.Model ?? '',
            ano: c?.ano ?? c?.year ?? c?.anio ?? c?.Año ?? ''
        })) : [];

        // Atributos: normalizar
        let attrsRaw = initial?.atributos ?? initial?.attributes ?? initial?.atributo ?? [];
        if (typeof attrsRaw === 'string') {
            try { attrsRaw = JSON.parse(attrsRaw); } catch (e) { attrsRaw = []; }
        }
        const attrs = Array.isArray(attrsRaw) ? attrsRaw.map((a: any) => ({
            nombre: a?.nombre ?? a?.name ?? a?.key ?? ' ',
            valor: a?.valor ?? a?.value ?? a?.val ?? ''
        })) : [];

        setData('sku', skuVal);
        setData('nombre', nombreVal);
        setData('descripcion', descripcionVal);
        setData('precio', precioVal);
        setData('stock', stockVal);
        setData('categoria_id', categoriaVal);
        setData('compatibilidad', compat);
        setData('atributos', attrs);
        // Nota: imágenes no se mapean aquí; si tus productos guardan URLs, puedo añadir la previsualización.
    }, [initial]);
<<<<<<< Updated upstream
>>>>>>> Stashed changes
=======
>>>>>>> Stashed changes

    const [isDragging, setIsDragging] = useState(false);
    const dropRef = useRef<HTMLDivElement | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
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
<<<<<<< Updated upstream
=======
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
            // Edit (PUT) - enviar sólo campos que cambiaron (delta)
            const payload: any = {};
            try {
                Object.keys(data).forEach((k) => {
                    const cur: any = (data as any)[k];
                    let orig: any = initial ? (initial as any)[k] : undefined;
                    // Normalizar alias conocidos
                    if (initial) {
                        if (k === 'sku') {
                            orig = orig ?? (initial as any).codigo ?? (initial as any).code ?? (initial as any).sku;
                        }
                        if (k === 'precio') {
                            orig = orig ?? (initial as any).precio ?? (initial as any).precio_raw ?? (initial as any).price;
                        }
                    }
                    const sCur = (cur === undefined || cur === null) ? '' : (typeof cur === 'object' ? JSON.stringify(cur) : String(cur));
                    const sOrig = (orig === undefined || orig === null) ? '' : (typeof orig === 'object' ? JSON.stringify(orig) : String(orig));
                    if (sCur !== sOrig) {
                        payload[k] = cur;
                    }
                });
            } catch (e) { /* noop */ }

            try { (window as any).__lastProductEditPayload = payload; } catch (e) { /* noop */ }
            console.log('Product edit payload (preview):', payload);

            // Si el delta quedó vacío (p. ej. por diferencias de alias/formato),
            // enviar todo el formulario `data` para garantizar que el update se aplique.
            const payloadToSend = (payload && Object.keys(payload).length > 0) ? payload : (data as any);

            // =====================================================================
            // CORRECCIÓN APLICADA AQUÍ
            // Usamos Inertia.post directamente para poder enviar _method: 'put'
            // en el cuerpo de la petición y así Laravel procese las imágenes.
            // =====================================================================
            Inertia.post(route('admin.products.update', (initial as any).id), {
                ...payloadToSend,
                _method: 'put' // <-- EL TRUCO PARA QUE FUNCIONE EL UPDATE CON IMÁGENES
            }, {
                forceFormData: true,
                onSuccess: () => {
                    const createdName = data.nombre;
                    onSuccessCommon(createdName, 'Producto actualizado exitosamente');
                    try { Inertia.reload(); } catch (e) { /* noop */ }
                },
                onError: (errs: any) => {
                    try { console.error('Product edit onError (raw):', errs); } catch (e) { /* noop */ }
                    const list = Object.values(errs || {}).map((v: any) => String(v));
                    setResult({ type: 'error', message: 'Error: producto no actualizado', details: list });
                    setSubmitting(false);
                }
            });

            return;
        }

        // Create (POST)
>>>>>>> Stashed changes
        post(route('admin.products.store'), {
            forceFormData: true,
            onSuccess: () => {
                const createdName = data.nombre;
                setResult({ type: 'success', message: 'Producto agregado exitosamente', details: [`Nombre: ${createdName}`] });
                reset();
                if (onCreated) onCreated(createdName);
                setSubmitting(false);
                setTimeout(() => { setResult(null); onClose(); }, 5000);
            },
            onError: (errs) => {
                const list = Object.values(errs).map(v => String(v));
                setResult({ type: 'error', message: 'Error: producto no agregado', details: list });
                setSubmitting(false);
            }
        });
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files ? e.target.files[0] : null;
        setData('imagen', file);
        if (file) {
            const url = URL.createObjectURL(file);
            setPreviewUrl(url);
        } else {
            setPreviewUrl(null);
        }
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
        const file = e.dataTransfer.files && e.dataTransfer.files[0] ? e.dataTransfer.files[0] : null;
        if (file) {
            setData('imagen', file);
            const url = URL.createObjectURL(file);
            setPreviewUrl(url);
        }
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

    const addCompatibility = () => {
        alert('Compatibilidad pendiente de implementación.');
    };

    const addAttribute = () => {
        alert('Atributos pendientes de implementación.');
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

    return (
        <div className="fixed inset-0 z-50 flex items-start justify-center p-4 sm:p-6 overflow-y-auto">
            <div className="fixed inset-0 bg-black/10 backdrop-blur-sm" onClick={onClose} />
            <div className="relative bg-white w-full max-w-4xl rounded-2xl shadow-xl border border-gray-200 max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between p-4 border-b">
                    <h2 className="font-semibold text-xl text-gray-800">{initial ? 'Edición de Producto' : 'Crear Nuevo Producto'}</h2>
                    <button onClick={onClose} className="rounded-lg p-2 text-gray-500 hover:bg-gray-100" aria-label="Cerrar">
                        <X className="w-5 h-5" />
                    </button>
                </div>
                <div className={`p-6 ${submitting ? 'pointer-events-none select-none' : ''}`}>
                    {/* DEBUG: mostrar initial y data para diagnóstico (temporal) */}
                    <div className="mb-4">
                        <details className="text-xs text-gray-500">
                            <summary className="cursor-pointer">DEBUG: mostrar `initial` y `data` (clic para expandir)</summary>
                            <pre className="mt-2 p-2 bg-gray-100 rounded text-xs overflow-auto max-h-48">{JSON.stringify({ initial: initial ?? null, data: data ?? null }, null, 2)}</pre>
                        </details>
                    </div>
                    <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-6">
                        <div>
                            <label htmlFor="sku" className="block text-sm font-medium text-gray-700">No. de parte (SKU)</label>
                                <input
                                id="sku"
                                type="text"
                                value={data.sku}
                                onChange={(e) => {
                                    setData('sku', e.target.value);
                                    try {
                                        (window as any).__lastProductEditPayload = {
                                            ...( (window as any).__lastProductEditPayload || {} ),
                                            sku: e.target.value,
                                        };
                                    } catch (err) { /* noop */ }
                                }}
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
                                    onChange={(e) => setData('precio', parseFloat(e.target.value))}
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
                                    onChange={(e) => setData('stock', parseInt(e.target.value))}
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
                            <label className="block text-sm font-medium text-gray-700">Imagen del Producto</label>
                            <div
                                ref={dropRef}
                                onDrop={handleDrop}
                                onDragOver={handleDragOver}
                                onDragLeave={handleDragLeave}
                                className={`mt-1 flex flex-col items-center justify-center w-full rounded-xl border-2 border-dashed ${isDragging ? 'border-indigo-500 bg-indigo-50' : 'border-gray-300 bg-gray-50'} p-6 text-center transition-colors`}
                            >
                                <p className="text-sm text-gray-600">Arrastra y suelta una imagen aquí, o</p>
                                <label htmlFor="imagen" className="mt-2 inline-block cursor-pointer px-3 py-1.5 rounded-md bg-indigo-600 text-white text-sm hover:bg-indigo-700">
                                    Selecciona un archivo
                                </label>
                                <input id="imagen" type="file" onChange={handleFileChange} className="hidden" accept="image/*" />
                                {data.imagen && <div className="mt-3 text-xs text-gray-700">Archivo: {(data.imagen as File).name}</div>}
                            </div>
                            {errors.imagen && <p className="text-sm text-red-600 mt-1">{errors.imagen}</p>}
                            {previewUrl && (
                                <div className="mt-4 flex flex-col items-center">
                                    <p className="text-sm text-gray-600 mb-2">Vista previa:</p>
                                    <div className="relative">
                                        <img src={previewUrl} alt="Vista previa" className="max-h-60 rounded-md border object-contain" />
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setData('imagen', null);
                                                setPreviewUrl(null);
                                                const input = document.getElementById('imagen') as HTMLInputElement | null;
                                                if (input) input.value = '';
                                            }}
                                            className="absolute -top-2 -right-2 bg-white border rounded-full p-1 shadow hover:bg-gray-100"
                                            aria-label="Eliminar imagen"
                                        >
                                            <X className="w-4 h-4 text-gray-700" />
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="border-t border-gray-200 pt-4">
                            <h4 className="text-md font-medium text-gray-900 mb-2">Compatibilidad y Atributos</h4>
                            <button type="button" onClick={addCompatibility} className="text-sm text-indigo-600 hover:text-indigo-900 flex items-center gap-1">
                                <Plus className="w-4 h-4" /> Añadir Vehículo Compatible
                            </button>
                            <button type="button" onClick={addAttribute} className="ml-4 text-sm text-indigo-600 hover:text-indigo-900 flex items-center gap-1">
                                <Plus className="w-4 h-4" /> Añadir Atributo
                            </button>
                            <p className="text-xs text-gray-500 mt-2">(Pendiente de datos adicionales: Marcas, Modelos, Atributos)</p>
                        </div>

                        <div className="flex justify-end gap-4 border-t border-gray-200 pt-6">
                            <button type="button" onClick={() => reset()} className="rounded-md border border-gray-300 bg-white py-2 px-4 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50">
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
                            <h3 className="text-lg font-semibold text-gray-800 mb-2">{initial ? 'Confirmar edición de producto' : 'Confirmar creación de producto'}</h3>
                            <p className="text-sm text-gray-600">{initial ? '¿Confirmas que deseas actualizar este producto?' : '¿Confirmas que deseas agregar este producto?'}</p>
                            <div className="mt-4 rounded-lg border bg-gray-50 p-4">
                                <dl className="grid grid-cols-1 gap-y-2 text-sm text-gray-700">
                                    <div className="flex items-start justify-between">
                                        <dt className="font-medium text-gray-800">SKU</dt>
                                        <dd className="text-gray-700">{data.sku || '-'}</dd>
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
                                        <dd className="text-gray-700">{Number.isFinite(data.precio) ? `$${data.precio.toFixed(2)}` : '-'}</dd>
                                    </div>
                                    <div className="flex items-start justify-between">
                                        <dt className="font-medium text-gray-800">Stock</dt>
                                        <dd className="text-gray-700">{Number.isFinite(data.stock) ? data.stock : '-'}</dd>
                                    </div>
                                </dl>
                                {previewUrl && (
                                    <div className="mt-3">
                                        <p className="text-xs text-gray-500 mb-1">Vista previa de imagen</p>
                                        <img src={previewUrl} alt="Vista previa" className="max-h-28 rounded border object-contain mx-auto" />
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