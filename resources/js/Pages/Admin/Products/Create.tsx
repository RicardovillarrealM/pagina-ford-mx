import React, { useState, useRef, useEffect } from 'react';
import { useForm, router } from '@inertiajs/react';
import { Plus, X, Trash2, AlertCircle, Camera, Smartphone, Sparkles, Wand2 } from 'lucide-react';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import CompatibilityInput from './CompatibilityInput';
import BarcodeScannerModal from '@/Components_Admin/BarcodeScannerModal';

interface Category {
    categoria_id: number;
    nombre: string;
    parent_categoria_id?: number | null;
}

interface ProductImage {
    file: File;
    preview: string;
}

interface ProductCreateModalProps {
    categories: Category[];
    onClose: () => void;
    onCreated?: (productName: string) => void;
    onEdit?: (product: any) => void;
}

export default function ProductCreateModal({ categories, onClose, onCreated, onEdit }: ProductCreateModalProps) {
    const { data, setData, post, processing, errors, reset } = useForm({
        sku: '',
        nombre: '',
        descripcion: '',
        precio: 0,
        stock: 0,
        categoria_id: '',
        marca_producto: 'Ford',
        compatibilidad: [] as { vehiculo_id: number }[],
        atributos: [] as { atributo_id: number; valor: string }[],
    });

    const [images, setImages] = useState<ProductImage[]>([]);
    const [isDragging, setIsDragging] = useState(false);
    const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
    const dropRef = useRef<HTMLDivElement | null>(null);
    const [result, setResult] = useState<null | { type: 'success' | 'error'; message: string; details?: string[] }>(null);
    const [submitting, setSubmitting] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [validationError, setValidationError] = useState<string | null>(null);
    const [errorField, setErrorField] = useState<string | null>(null);
    const [expandedSections, setExpandedSections] = useState({
        compatibilidad: false,
        atributos: false,
    });

    const [showScannerModal, setShowScannerModal] = useState(false);
    const [foundProduct, setFoundProduct] = useState<any>(null);
    const [restoring, setRestoring] = useState(false);

    // Plantillas de descripción inteligente
    const insertDescriptionTemplate = () => {
        const marca = data.marca_producto || 'Ford / Motorcraft';
        const categoria = selectedCategoryName || 'Refacción';
        const nombre = data.nombre || 'Refacción Automotriz';

        const template = `<p><strong>${nombre} - ${marca} Original</strong></p>
<p>Refacción de equipo original fabricada con los más altos estándares de calidad, durabilidad y precisión para garantizar el rendimiento óptimo de tu vehículo.</p>
<ul>
    <li><strong>Categoría:</strong> ${categoria}</li>
    <li><strong>Calidad:</strong> Ajuste directo OEM garantizado.</li>
    <li><strong>Material:</strong> Alta resistencia y durabilidad comprobada.</li>
    <li><strong>Instalación:</strong> Cumple con especificaciones directas del fabricante.</li>
    <li><strong>Garantía:</strong> Respaldo oficial de la agencia Ford Zapata Pachuca.</li>
</ul>`;

        setData('descripcion', template);
    };

    // Sugerencia rápida de atributos
    const insertSuggestedAttributes = () => {
        const marca = data.marca_producto || 'Ford';
        const baseAttrs = [
            { atributo_id: Date.now(), valor: 'Garantía:12 meses o 20,000 km' },
            { atributo_id: Date.now() + 1, valor: `Origen:Original ${marca}` },
            { atributo_id: Date.now() + 2, valor: 'Condición:Nuevo y Sellado' },
        ];
        setData('atributos', baseAttrs);
    };

    const selectedCategoryName = React.useMemo(() => {
        const id = Number(data.categoria_id);
        const cat = categories.find(c => Number(c.categoria_id) === id);
        return cat ? cat.nombre : '';
    }, [data.categoria_id, categories]);

    const lookupSku = async (sku: string) => {
        const normalizedSku = sku.trim();
        if (normalizedSku.length < 2) return;

        try {
            const response = await fetch(route('admin.products.check-sku', { sku: normalizedSku }));
            const res = await response.json();

            if (!res.exists) {
                setFoundProduct(null);
                setResult({
                    type: 'success',
                    message: 'SKU nuevo',
                    details: ['No existe en el catálogo. Puedes completar los datos manualmente.'],
                });
                return;
            }

            if (res.deleted) {
                setFoundProduct(res.product);
                return;
            }

            const product = res.product;
            setFoundProduct({ ...product, already_active: true });
            setData('nombre', product.nombre || '');
            setData('marca_producto', product.marca_producto || 'Ford');
            setData('categoria_id', product.categoria_id ? String(product.categoria_id) : '');
            setData('precio', Number(product.precio || 0));
            setData('stock', Number(product.stock || 0));
            setData('descripcion', product.descripcion || '');
            setData('atributos', Array.isArray(product.atributos) ? product.atributos : []);
            setData('compatibilidad', Array.isArray(product.compatibilidad) ? product.compatibilidad : []);
            setFoundProduct(null);
            setResult({
                type: 'success',
                message: 'Datos cargados desde el catálogo',
                details: [
                    'Nombre, marca, categoría, precio, stock y descripción fueron completados.',
                    Array.isArray(product.compatibilidad) && product.compatibilidad.length > 0
                        ? 'Las compatibilidades registradas también fueron cargadas.'
                        : 'Este producto no tiene compatibilidades registradas.',
                ],
            });
        } catch (error) {
            console.error(error);
        }
    };

    // Lógica para filtrar categorías (Simplificada: Mostrar todas)
    const filteredCategories = React.useMemo(() => {
        return categories;
    }, [categories]);

    // Resetear categoría si cambia la marca y la actual ya no es válida
    useEffect(() => {
        if (data.categoria_id) {
            const isValid = filteredCategories.some(c => String(c.categoria_id) === String(data.categoria_id));
            if (!isValid) {
                setData('categoria_id', '');
            }
        }
    }, [data.marca_producto, filteredCategories]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        // Validación de campos requeridos
        const fieldLabels: { [key: string]: string } = {
            sku: 'No. de parte (SKU)',
            nombre: 'Nombre',
            categoria_id: 'Categoría',
            marca_producto: 'Marca',
            precio: 'Precio',
            stock: 'Stock',
            descripcion: 'Descripción',
        };

        // Verificar campos vacíos
        for (const [field, label] of Object.entries(fieldLabels)) {
            const value = data[field as keyof typeof data];
            if (!value || (typeof value === 'string' && value.trim() === '') || (typeof value === 'number' && field !== 'stock' && value === 0)) {
                setValidationError(`Completa ${label}`);
                setErrorField(field);
                return;
            }
        }

        // Validar que haya al menos una imagen
        if (images.length === 0) {
            setValidationError('Completa Imágenes del Producto');
            setErrorField('imagenes');
            return;
        }

        // Validar que haya al menos un atributo con nombre y valor completo
        const hasValidAttribute = data.atributos.some(attr => {
            const [nombre, ...valorParts] = attr.valor.split(':');
            const valor = valorParts.join(':').trim();
            return nombre && nombre.trim() && valor && valor.trim();
        });

        if (!hasValidAttribute) {
            setValidationError('Completa Atributos del Producto');
            setErrorField('atributos');
            return;
        }

        setValidationError(null);
        setErrorField(null);
        setShowConfirm(true);
    };

    const confirmSubmit = () => {
        setShowConfirm(false);
        setResult(null);
        setSubmitting(true);

        const formData = new FormData();

        // formData.append('_token', ...); // No necesario con Inertia router

        formData.append('sku', data.sku);
        formData.append('nombre', data.nombre);
        formData.append('descripcion', data.descripcion);
        formData.append('precio', String(data.precio));
        formData.append('stock', String(data.stock));
        formData.append('categoria_id', data.categoria_id);
        formData.append('marca_producto', data.marca_producto);

        // Agregar la primera imagen como imagen principal
        if (images.length > 0) {
            formData.append('imagen', images[0].file);
        }

        // Agregar todas las imágenes
        images.forEach((img, index) => {
            formData.append(`imagenes[${index}]`, img.file);
        });

        // Agregar compatibilidad y atributos si están presentes
        if (data.compatibilidad.length > 0) {
            formData.append('compatibilidad', JSON.stringify(data.compatibilidad));
        }
        if (data.atributos.length > 0) {
            formData.append('atributos', JSON.stringify(data.atributos));
        }

        router.post(route('admin.products.store'), formData, {
            forceFormData: true,
            onSuccess: () => {
                reset();
                setImages([]);
                setSubmitting(false);

                // Solicitar estadísticas actualizadas y emitir evento para el Dashboard
                fetch(route('admin.stats'), { credentials: 'same-origin' })
                    .then(r => r.json())
                    .then(stats => {
                        const ev = new CustomEvent('admin:stats-updated', { detail: stats });
                        window.dispatchEvent(ev);
                    })
                    .catch(() => { });

                // Si existe onCreated, lo llamamos (aunque el redirect cerrará el modal)
                if (onCreated) onCreated(data.nombre);

                // Forzamos el cierre si no se ha cerrado por el redirect (edge case)
                onClose();
            },
            onError: (errors) => {
                console.error('Error al guardar producto:', errors);
                // Convertir objeto de errores a array de mensajes
                const errorMessages = Object.values(errors).flat();
                setResult({
                    type: 'error',
                    message: 'Error: producto no agregado',
                    details: errorMessages.length > 0 ? errorMessages : ['Ocurrió un error inesperado al procesar la solicitud.']
                });
                setSubmitting(false);
            },
            onFinish: () => {
                // Se ejecuta siempre al final
                setSubmitting(false);
            }
        });
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (files) {
            const newImages: ProductImage[] = [];
            for (let i = 0; i < files.length; i++) {
                const file = files[i];
                const preview = URL.createObjectURL(file);
                newImages.push({ file, preview });
            }
            setImages([...images, ...newImages]);
        }
    };

    const handleDropUpload = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
        const files = e.dataTransfer.files;
        if (files) {
            const newImages: ProductImage[] = [];
            for (let i = 0; i < files.length; i++) {
                const file = files[i];
                if (file.type.startsWith('image/')) {
                    const preview = URL.createObjectURL(file);
                    newImages.push({ file, preview });
                }
            }
            setImages([...images, ...newImages]);
        }
    };

    const handleDragOverUpload = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);
    };

    const handleDragLeaveUpload = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
    };

    const removeImage = (index: number) => {
        setImages(images.filter((_, i) => i !== index));
    };

    const handleDragStart = (e: React.DragEvent<HTMLDivElement>, index: number) => {
        setDraggedIndex(index);
        e.dataTransfer.effectAllowed = 'move';
    };

    const handleDragOver = (e: React.DragEvent<HTMLDivElement>, index: number) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
    };

    const handleDropImage = (e: React.DragEvent<HTMLDivElement>, dropIndex: number) => {
        e.preventDefault();
        if (draggedIndex === null || draggedIndex === dropIndex) return;

        const newImages = [...images];
        const draggedImage = newImages[draggedIndex];
        newImages.splice(draggedIndex, 1);
        newImages.splice(dropIndex, 0, draggedImage);
        setImages(newImages);
        setDraggedIndex(null);
    };

    const toggleSection = (section: 'compatibilidad' | 'atributos') => {
        setExpandedSections(prev => ({
            ...prev,
            [section]: !prev[section]
        }));
    };

    // Escape key handling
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
            <div className="relative bg-white dark:bg-gray-800 w-full max-w-4xl rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 max-h-[90vh] overflow-y-auto transition-colors">
                <div className="flex items-center justify-between p-4 border-b dark:border-gray-700 sticky top-0 bg-white dark:bg-gray-800 z-10">
                    <h2 className="font-semibold text-xl text-gray-800 dark:text-white">Crear Nuevo Producto</h2>
                    <button onClick={onClose} className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 dark:text-gray-400" aria-label="Cerrar">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Alerta de validación */}
                {validationError && (
                    <div className="flex justify-center items-center gap-2 mx-6 mt-4">
                        <div className="flex items-center gap-2 px-3 py-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg shadow-sm w-fit">
                            <div className="flex-shrink-0 w-5 h-5 rounded-full bg-red-500 flex items-center justify-center">
                                <X className="w-3 h-3 text-white" />
                            </div>
                            <p className="text-sm text-gray-700 dark:text-gray-300">{validationError}</p>
                        </div>
                    </div>
                )}

                <div className={`p-6 ${submitting ? 'pointer-events-none select-none' : ''}`}>
                    <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-6">
                        {/* SKU con botón de escáner */}
                        <div>
                            <div className="flex items-center justify-between mb-1">
                                <label htmlFor="sku" className="block text-sm font-bold text-gray-800 dark:text-gray-200">
                                    No. de parte (SKU) *
                                </label>
                                <button
                                    type="button"
                                    onClick={() => setShowScannerModal(true)}
                                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-50 dark:bg-blue-950/50 hover:bg-blue-100 dark:hover:bg-blue-900/50 text-[#DF0A22] dark:text-blue-300 font-bold text-xs border border-blue-200 dark:border-blue-800 shadow-sm transition"
                                >
                                    <Camera className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                                    <Smartphone className="w-3 h-3 text-[#DF0A22] dark:text-red-400" />
                                    Escanear Código / Celular
                                </button>
                            </div>
                            <input
                                id="sku"
                                autoFocus
                                type="text"
                                placeholder="Escribe el número de parte o escanéalo con el botón"
                                value={data.sku}
                                onChange={(e) => setData('sku', e.target.value)}
                                onBlur={() => lookupSku(data.sku)}
                                className={`mt-1 block w-full rounded-xl border px-3.5 py-2.5 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white ${errorField === 'sku' ? 'border-red-500 bg-red-50 dark:bg-red-900/10' : 'border-gray-300'
                                    }`}
                            />
                            {errors.sku && <p className="text-sm text-red-600 dark:text-red-400 mt-1">{errors.sku}</p>}
                        </div>

                        {/* Nombre */}
                        <div>
                            <label htmlFor="nombre" className="block text-sm font-medium text-gray-800 dark:text-gray-300">Nombre *</label>
                            <input
                                id="nombre"
                                type="text"
                                value={data.nombre}
                                onChange={(e) => setData('nombre', e.target.value)}
                                className={`mt-1 block w-full rounded-md border px-3 py-2 shadow-sm focus:border-[#DF0A22] focus:ring-[#DF0A22] sm:text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white ${errorField === 'nombre' ? 'border-red-500 bg-red-50 dark:bg-red-900/10' : 'border-gray-300'
                                    }`}
                            />
                            {errors.nombre && <p className="text-sm text-red-600 dark:text-red-400 mt-1">{errors.nombre}</p>}
                        </div>

                        {/* Marca */}
                        <div>
                            <label htmlFor="marca_producto" className="block text-sm font-medium text-gray-800 dark:text-gray-300">Marca *</label>
                            <select
                                id="marca_producto"
                                value={data.marca_producto}
                                onChange={(e) => setData('marca_producto', e.target.value)}
                                className={`mt-1 block w-full rounded-md border px-3 py-2 shadow-sm focus:border-[#DF0A22] focus:ring-[#DF0A22] sm:text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white ${errorField === 'marca_producto' ? 'border-red-500 bg-red-50 dark:bg-red-900/10' : 'border-gray-300 bg-white'
                                    }`}
                            >
                                <option value="Ford">Ford</option>
                                <option value="Motorcraft">Motorcraft</option>
                            </select>
                        </div>

                        {/* Categoría */}
                        <div>
                            <label htmlFor="categoria_id" className="block text-sm font-medium text-gray-800 dark:text-gray-300">Categoría *</label>
                            <select
                                id="categoria_id"
                                value={data.categoria_id}
                                onChange={(e) => setData('categoria_id', e.target.value)}
                                className={`mt-1 block w-full rounded-md border px-3 py-2 shadow-sm focus:border-[#DF0A22] focus:ring-[#DF0A22] sm:text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white ${errorField === 'categoria_id' ? 'border-red-500 bg-red-50 dark:bg-red-900/10' : 'border-gray-300 bg-white'
                                    }`}
                            >
                                <option value="">Selecciona una categoría</option>
                                {categories
                                    .filter(c => !c.parent_categoria_id)
                                    .map(parent => {
                                        const children = categories.filter(c => c.parent_categoria_id === parent.categoria_id);
                                        if (children.length === 0) return null;

                                        return (
                                            <optgroup key={parent.categoria_id} label={parent.nombre}>
                                                {children.map(child => (
                                                    <option key={child.categoria_id} value={child.categoria_id}>
                                                        {child.nombre}
                                                    </option>
                                                ))}
                                            </optgroup>
                                        );
                                    })}
                            </select>
                            {errors.categoria_id && <p className="text-sm text-red-600 mt-1">{errors.categoria_id}</p>}
                        </div>

                        {/* Precio y Stock */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label htmlFor="precio" className="block text-sm font-medium text-gray-800 dark:text-gray-300">Precio ($) *</label>
                                <input
                                    id="precio"
                                    type="number"
                                    step="0.01"
                                    value={data.precio}
                                    onFocus={(e) => e.target.select()}
                                    onChange={(e) => {
                                        const val = e.target.value;
                                        setData('precio', val === '' ? '' as any : (parseFloat(val) || 0));
                                    }}
                                    className={`mt-1 block w-full rounded-md border px-3 py-2 shadow-sm focus:border-[#DF0A22] focus:ring-[#DF0A22] sm:text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white ${errorField === 'precio' ? 'border-red-500 bg-red-50 dark:bg-red-900/10' : 'border-gray-300'
                                        }`}
                                />
                                {errors.precio && <p className="text-sm text-red-600 dark:text-red-400 mt-1">{errors.precio}</p>}
                            </div>
                            <div>
                                <label htmlFor="stock" className="block text-sm font-medium text-gray-800 dark:text-gray-300">Stock *</label>
                                <input
                                    id="stock"
                                    type="number"
                                    value={data.stock}
                                    onFocus={(e) => e.target.select()}
                                    onChange={(e) => {
                                        const val = e.target.value;
                                        setData('stock', val === '' ? '' as any : (parseInt(val) || 0));
                                    }}
                                    className={`mt-1 block w-full rounded-md border px-3 py-2 shadow-sm focus:border-[#DF0A22] focus:ring-[#DF0A22] sm:text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white ${errorField === 'stock' ? 'border-red-500 bg-red-50 dark:bg-red-900/10' : 'border-gray-300'
                                        }`}
                                />
                                {errors.stock && <p className="text-sm text-red-600 dark:text-red-400 mt-1">{errors.stock}</p>}
                            </div>
                        </div>

                        {/* Descripción con botón de plantilla inteligente */}
                        <div>
                            <div className="flex items-center justify-between mb-1">
                                <label htmlFor="descripcion" className="block text-sm font-medium text-gray-800 dark:text-gray-300">
                                    Descripción *
                                </label>
                                <button
                                    type="button"
                                    onClick={insertDescriptionTemplate}
                                    className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 transition"
                                >
                                    <Sparkles className="w-3.5 h-3.5" />
                                    Insertar Plantilla Profesional
                                </button>
                            </div>
                            <div className="prose-editor-container bg-white dark:bg-gray-700 rounded-md">
                                <ReactQuill
                                    id="descripcion"
                                    theme="snow"
                                    value={data.descripcion}
                                    onChange={(content) => setData('descripcion', content)}
                                    modules={{
                                        toolbar: [
                                            [{ 'font': [] }],
                                            ['bold', 'italic', 'underline', 'strike'],
                                            [{ 'list': 'ordered' }, { 'list': 'bullet' }],
                                            ['clean']
                                        ]
                                    }}
                                    className={`mt-1 block w-full bg-white dark:bg-gray-700 dark:text-white rounded-md ${errorField === 'descripcion' ? 'border-red-500' : ''}`}
                                />
                            </div>
                            {errors.descripcion && <p className="text-sm text-red-600 dark:text-red-400 mt-1">{errors.descripcion}</p>}
                        </div>

                        {/* Imágenes del Producto */}
                        <div>
                            <label className="block text-sm font-medium text-gray-800 dark:text-gray-300 mb-2">Imágenes del Producto *</label>
                            <div
                                ref={dropRef}
                                onDrop={handleDropUpload}
                                onDragOver={handleDragOverUpload}
                                onDragLeave={handleDragLeaveUpload}
                                className={`flex flex-col items-center justify-center w-full rounded-xl border-2 border-dashed ${isDragging ? 'border-[#DF0A22] bg-red-50 dark:bg-red-950/30' : 'border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/50'} p-6 text-center transition-colors`}
                            >
                                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Arrastra y suelta imágenes aquí, o</p>
                                <label
                                    htmlFor="imagenes"
                                    className="cursor-pointer px-3 py-1.5 rounded-md bg-[#DF0A22] text-white text-sm hover:bg-[#C0091D] outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#DF0A22]"
                                    tabIndex={0}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter' || e.key === ' ') {
                                            e.preventDefault();
                                            document.getElementById('imagenes')?.click();
                                        }
                                    }}
                                >
                                    Selecciona archivos
                                </label>
                                <input id="imagenes" type="file" onChange={handleFileChange} className="hidden" accept="image/*" multiple />
                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">La primera imagen será la principal. Arrastra para reordenar.</p>
                            </div>

                            {/* Galería de imágenes */}
                            {images.length > 0 && (
                                <div className="mt-4">
                                    <p className="text-sm font-medium text-gray-800 dark:text-gray-200 mb-3">Imágenes subidas ({images.length})</p>
                                    <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-8 gap-2">
                                        {images.map((img, index) => (
                                            <div
                                                key={index}
                                                draggable
                                                onDragStart={(e) => handleDragStart(e, index)}
                                                onDragOver={(e) => handleDragOver(e, index)}
                                                onDrop={(e) => handleDropImage(e, index)}
                                                className={`relative group cursor-move ${draggedIndex === index ? 'opacity-50' : ''}`}
                                            >
                                                <img
                                                    src={img.preview}
                                                    alt={`Imagen ${index + 1}`}
                                                    className="w-full h-20 object-cover rounded-lg border-2 border-gray-200 dark:border-gray-600 hover:border-[#DF0A22] transition"
                                                />
                                                {/* Badge "Principal" - Esquina superior izquierda */}
                                                {index === 0 && (
                                                    <span className="absolute top-2 left-2 bg-[#DF0A22] text-white text-xs px-2 py-1 rounded-full font-medium shadow">
                                                        Principal
                                                    </span>
                                                )}
                                                {/* Botón eliminar - Esquina superior derecha */}
                                                <button
                                                    type="button"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        removeImage(index);
                                                    }}
                                                    className="absolute top-2 right-2 bg-red-500 text-white text-xs px-2 py-1 rounded-full font-medium shadow hover:bg-red-600 transition"
                                                    aria-label="Eliminar imagen"
                                                    title="Eliminar imagen"
                                                >
                                                    <X className="w-3 h-3 inline" />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* ATRIBUTOS (separado) */}
                        <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
                            <div className="flex items-center justify-between mb-2">
                                <p className="text-md font-bold text-gray-900 dark:text-white">Atributos del Producto</p>
                                <button
                                    type="button"
                                    onClick={insertSuggestedAttributes}
                                    className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 transition"
                                >
                                    <Sparkles className="w-3.5 h-3.5" />
                                    Sugerir Atributos Básicos
                                </button>
                            </div>
                            {data.atributos.length > 0 ? (
                                <div className="space-y-4">
                                    {data.atributos.map((attr, index) => {
                                        const [nombre, ...valorParts] = attr.valor.split(':');
                                        const valor = valorParts.join(':');
                                        return (
                                            <div key={attr.atributo_id} className="flex gap-4 items-start pb-3 border-b border-gray-100 dark:border-gray-700 last:border-b-0 last:pb-0">
                                                <div className="flex-1">
                                                    <input
                                                        type="text"
                                                        autoFocus={index === data.atributos.length - 1}
                                                        placeholder="Nombre (ej: Garantía, Peso, Color)"
                                                        value={nombre}
                                                        onChange={(e) => {
                                                            const newAtributos = [...data.atributos];
                                                            newAtributos[index] = {
                                                                ...attr,
                                                                valor: `${e.target.value}:${valor}`
                                                            };
                                                            setData('atributos', newAtributos);
                                                        }}
                                                        className="w-full rounded-md border border-gray-300 dark:border-gray-600 px-3 py-2.5 text-sm focus:border-[#DF0A22] focus:ring-[#DF0A22] dark:bg-gray-700 dark:text-white"
                                                    />
                                                </div>
                                                <div className="flex-1">
                                                    <input
                                                        type="text"
                                                        placeholder="Valor (ej: 6 m lbs, Negro)"
                                                        value={valor}
                                                        onKeyDown={(e) => {
                                                            if (e.key === 'Enter') {
                                                                e.preventDefault();
                                                                setData('atributos', [...data.atributos, { atributo_id: Date.now(), valor: ':' }]);
                                                            }
                                                        }}
                                                        onChange={(e) => {
                                                            const newAtributos = [...data.atributos];
                                                            newAtributos[index] = {
                                                                ...attr,
                                                                valor: `${nombre}:${e.target.value}`
                                                            };
                                                            setData('atributos', newAtributos);
                                                        }}
                                                        className="w-full rounded-md border border-gray-300 dark:border-gray-600 px-3 py-2.5 text-sm focus:border-[#DF0A22] focus:ring-[#DF0A22] dark:bg-gray-700 dark:text-white"
                                                    />
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => setData('atributos', data.atributos.filter(a => a.atributo_id !== attr.atributo_id))}
                                                    className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300 text-sm px-3 py-2.5 rounded-md hover:bg-red-50 dark:hover:bg-red-900/20"
                                                >
                                                    Eliminar
                                                </button>
                                            </div>
                                        );
                                    })}

                                    {/* Vista previa en tabla */}
                                    {data.atributos.some(a => a.valor.includes(':') && a.valor.split(':')[0] && a.valor.split(':')[1]) && (
                                        <div className="mt-4 border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
                                            <div className="bg-gray-100 dark:bg-gray-700/50 px-4 py-2">
                                                <p className="text-xs font-medium text-gray-600 dark:text-gray-300">Vista previa:</p>
                                            </div>
                                            <table className="w-full">
                                                <tbody>
                                                    {data.atributos.filter(a => {
                                                        const [nombre, valor] = a.valor.split(':');
                                                        return nombre && valor;
                                                    }).map((attr, index) => {
                                                        const [nombre, ...valorParts] = attr.valor.split(':');
                                                        const valor = valorParts.join(':').trim();
                                                        return (
                                                            <tr key={attr.atributo_id} className={index % 2 === 0 ? 'bg-gray-50 dark:bg-gray-800' : 'bg-white dark:bg-gray-700/30'}>
                                                                <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300 font-medium w-1/3">{nombre}</td>
                                                                <td className="px-4 py-3 text-sm text-gray-900 dark:text-white font-semibold">{valor}</td>
                                                            </tr>
                                                        );
                                                    })}
                                                </tbody>
                                            </table>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <p className="text-xs text-gray-500 mb-4">(Ej: Garantía, Peso, Color, Material, etc.)</p>
                            )}

                            <button
                                type="button"
                                onClick={() => {
                                    setData('atributos', [...data.atributos, { atributo_id: Date.now(), valor: ':' }]);
                                }}
                                className="mt-2 text-sm text-[#DF0A22] hover:text-[#9B0515] dark:text-red-400 dark:hover:text-indigo-300 font-medium flex items-center gap-1"
                            >
                                <Plus className="w-4 h-4" /> Añadir Atributo
                            </button>
                        </div>

                        {/* COMPATIBILIDAD (separado) */}
                        <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
                            <CompatibilityInput
                                value={data.compatibilidad}
                                onChange={(newItems) => setData('compatibilidad', newItems as any)}
                            />
                        </div>

                        {/* Botones de acción */}
                        <div className="flex justify-end gap-4 border-t border-gray-200 dark:border-gray-700 pt-6">
                            <button
                                type="button"
                                onClick={() => {
                                    reset();
                                    setImages([]);
                                }}
                                className="rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 py-2 px-4 text-sm font-medium text-gray-700 dark:text-gray-200 shadow-sm hover:bg-gray-50 dark:hover:bg-gray-600"
                            >
                                Limpiar
                            </button>
                            <button
                                type="submit"
                                disabled={processing || submitting}
                                className="flex items-center justify-center rounded-md bg-[#DF0A22] py-2 px-4 text-sm font-medium text-white shadow-sm hover:bg-[#C0091D] disabled:opacity-50 min-w-[160px]"
                            >
                                {(processing || submitting) && (
                                    <span className="inline-block w-4 h-4 mr-2 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                )}
                                {processing || submitting ? 'Guardando...' : 'Guardar Producto'}
                            </button>
                            <button
                                type="button"
                                onClick={onClose}
                                className="rounded-md bg-gray-100 dark:bg-gray-700 py-2 px-4 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
                            >
                                Cancelar
                            </button>
                        </div>
                    </form>
                </div>

                {/* Modal de confirmación */}
                {showConfirm && !result && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm animate-fadeIn" onClick={() => setShowConfirm(false)}>
                        <div className="relative w-full max-w-md rounded-xl shadow-lg border dark:border-gray-700 p-6 bg-white dark:bg-gray-800 transform animate-scaleIn mx-4" onClick={(e) => e.stopPropagation()}>
                            <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-2">Confirmar creación de producto</h3>
                            <p className="text-sm text-gray-600 dark:text-gray-300">¿Confirmas que deseas agregar este producto?</p>
                            <div className="mt-4 rounded-lg border dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50 p-4 max-h-48 overflow-y-auto">
                                <dl className="grid grid-cols-1 gap-y-2 text-sm text-gray-700 dark:text-gray-300">
                                    <div className="flex items-start justify-between">
                                        <dt className="font-medium text-gray-800 dark:text-gray-200">SKU</dt>
                                        <dd className="text-gray-700 dark:text-gray-400">{data.sku || '-'}</dd>
                                    </div>
                                    <div className="flex items-start justify-between">
                                        <dt className="font-medium text-gray-800 dark:text-gray-200">Nombre</dt>
                                        <dd className="text-gray-700 dark:text-gray-400">{data.nombre || '-'}</dd>
                                    </div>
                                    <div className="flex items-start justify-between">
                                        <dt className="font-medium text-gray-800 dark:text-gray-200">Categoría</dt>
                                        <dd className="text-gray-700 dark:text-gray-400">{selectedCategoryName || '-'}</dd>
                                    </div>
                                    <div className="flex items-start justify-between">
                                        <dt className="font-medium text-gray-800 dark:text-gray-200">Marca</dt>
                                        <dd className="text-gray-700 dark:text-gray-400">{data.marca_producto}</dd>
                                    </div>
                                    <div className="flex items-start justify-between">
                                        <dt className="font-medium text-gray-800 dark:text-gray-200">Precio</dt>
                                        <dd className="text-gray-700 dark:text-gray-400">${Number(data.precio).toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</dd>
                                    </div>
                                    <div className="flex items-start justify-between">
                                        <dt className="font-medium text-gray-800 dark:text-gray-200">Stock</dt>
                                        <dd className="text-gray-700 dark:text-gray-400">{data.stock}</dd>
                                    </div>
                                    <div className="flex items-start justify-between">
                                        <dt className="font-medium text-gray-800 dark:text-gray-200">Imágenes</dt>
                                        <dd className="text-gray-700 dark:text-gray-400">{images.length}</dd>
                                    </div>
                                </dl>
                                {images.length > 0 && (
                                    <div className="mt-3 border-t dark:border-gray-700 pt-3">
                                        <p className="text-xs text-gray-600 dark:text-gray-400 mb-2">Imagen principal:</p>
                                        <img src={images[0].preview} alt="Principal" className="max-h-24 rounded border dark:border-gray-600 object-contain bg-white dark:bg-gray-700" />
                                    </div>
                                )}
                            </div>
                            <div className="flex justify-end gap-3 mt-4">
                                <button type="button" onClick={() => setShowConfirm(false)} className="px-4 py-2 rounded-md bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200 text-sm hover:bg-gray-200 dark:hover:bg-gray-600">Cancelar</button>
                                <button type="button" onClick={confirmSubmit} autoFocus className="px-4 py-2 rounded-md bg-[#DF0A22] text-white text-sm hover:bg-[#C0091D]">Confirmar</button>
                            </div>
                            <button type="button" onClick={() => setShowConfirm(false)} className="absolute top-3 right-3 p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700" aria-label="Cerrar">
                                <X className="w-5 h-5 text-gray-700 dark:text-gray-400" />
                            </button>
                        </div>
                    </div>
                )}

                {/* Loading overlay */}
                {(processing || submitting) && !result && !showConfirm && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/70 backdrop-blur-sm">
                        <div className="flex flex-col items-center gap-3">
                            <span className="w-10 h-10 border-4 border-[#DF0A22] border-t-transparent rounded-full animate-spin" />
                            <p className="text-sm text-[#DF0A22] font-medium">Procesando...</p>
                        </div>
                    </div>
                )}

                {/* Result modal */}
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

            {/* Modal de Producto Encontrado (Soft Deleted) */}
            {foundProduct && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 backdrop-blur-sm animate-fadeIn" onClick={() => setFoundProduct(null)}>
                    <div className="relative w-full max-w-lg bg-white rounded-xl shadow-2xl p-6 transform animate-scaleIn border border-orange-200" onClick={e => e.stopPropagation()}>
                        <div className="flex items-start gap-4 mb-4">
                            <div className="p-3 bg-orange-100 rounded-full">
                                <AlertCircle className="w-6 h-6 text-orange-600" />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-gray-900">¡Producto encontrado!</h3>
                                <p className="text-sm text-gray-600 mt-1">
                                    El SKU <span className="font-mono font-semibold text-gray-800 bg-gray-100 px-1 rounded">{foundProduct.sku}</span>{' '}
                                    {foundProduct.already_active
                                        ? 'ya está registrado en el catálogo activo.'
                                        : 'pertenece a un producto que fue eliminado anteriormente.'}
                                </p>
                            </div>
                        </div>

                        <div className="bg-gray-50 rounded-lg p-4 mb-6 border border-gray-100 text-sm">
                            <div className="grid grid-cols-2 gap-y-2">
                                <span className="text-gray-500">Nombre:</span>
                                <span className="font-medium text-gray-800">{foundProduct.nombre}</span>

                                <span className="text-gray-500">Precio:</span>
                                <span className="font-medium text-gray-800">${foundProduct.precio}</span>

                                <span className="text-gray-500">Marca:</span>
                                <span className="font-medium text-gray-800">{foundProduct.marca_producto}</span>

                                <span className="text-gray-500">Eliminado el:</span>
                                <span className="font-medium text-red-600 font-mono text-xs">
                                    {foundProduct.deleted_at ? new Date(foundProduct.deleted_at).toLocaleDateString() : 'N/A'}
                                </span>
                            </div>
                            {foundProduct.imagen_url && (
                                <div className="mt-3 pt-3 border-t border-gray-200">
                                    <p className="text-xs text-gray-500 mb-1">Imagen guardada:</p>
                                    <img
                                        src={foundProduct.imagen_url.startsWith('http') ? foundProduct.imagen_url : `/storage/${foundProduct.imagen_url}`}
                                        alt="Preview"
                                        className="h-16 w-auto object-contain rounded border bg-white"
                                    />
                                </div>
                            )}
                        </div>

                        <div className="flex flex-col gap-3">
                            {!foundProduct.already_active && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setRestoring(true);
                                        router.post(route('admin.products.restore', foundProduct.producto_id), {}, {
                                            onSuccess: () => {
                                                setRestoring(false);
                                                setFoundProduct(null);
                                                onClose();
                                            },
                                            onError: () => setRestoring(false)
                                        });
                                    }}
                                    disabled={restoring}
                                    className="w-full flex items-center justify-center gap-2 bg-green-600 text-white font-medium py-2.5 rounded-lg hover:bg-green-700 transition"
                                >
                                    {restoring ? 'Restaurando...' : 'Restaurar Producto Original'}
                                </button>
                            )}

                            <div className="grid grid-cols-2 gap-3">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setFoundProduct(null);
                                        if (onEdit) onEdit(foundProduct);
                                    }}
                                    className="flex items-center justify-center gap-2 bg-white border border-[#DF0A22] text-[#DF0A22] font-medium py-2 rounded-lg hover:bg-red-50 transition"
                                >
                                    Editar Información
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setFoundProduct(null)}
                                    className="flex items-center justify-center gap-2 bg-gray-100 text-gray-700 font-medium py-2 rounded-lg hover:bg-gray-200 transition"
                                >
                                    Cancelar y Seguir
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal de Escáner de Código de Barras (Cámara y Celular) */}
            <BarcodeScannerModal
                isOpen={showScannerModal}
                onClose={() => setShowScannerModal(false)}
                onScanSuccess={(scannedSku) => {
                    setData('sku', scannedSku);
                    lookupSku(scannedSku);
                }}
            />
        </div>
    );
}
