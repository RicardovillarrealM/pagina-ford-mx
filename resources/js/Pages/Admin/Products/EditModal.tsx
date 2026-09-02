import React, { useEffect, useState, useRef } from 'react';
import { useForm, usePage, router } from '@inertiajs/react';
import { X, Trash2, Camera, Smartphone } from 'lucide-react';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import CompatibilityInput from './CompatibilityInput';
import BarcodeScannerModal from '@/Components_Admin/BarcodeScannerModal';

interface Category {
    categoria_id: number;
    nombre: string;
}

interface Product {
    producto_id: number;
    sku: string;
    nombre: string;
    descripcion: string;
    precio: number;
    stock: number;
    categoria_id: number;
    marca_producto?: string | null;
    image_url?: string | null;
    imagenes?: string[] | null;
    gallery_urls?: string[] | null;
    atributos?: any;
    compatibilidad?: any;
}

interface GalleryImage {
    url: string;
    isNew: boolean;
    file?: File;
}

interface Props {
    product: Product;
    categories: Category[];
    onClose: () => void;
    onUpdated?: () => void;
}

export default function ProductEditModal({ product, categories, onClose, onUpdated }: Props) {
    const [showScannerModal, setShowScannerModal] = useState(false);
    const { data, setData, post, processing, errors, reset } = useForm({
        _method: 'put' as const,
        sku: product.sku || '',
        nombre: product.nombre || '',
        descripcion: product.descripcion || '',
        precio: product.precio || 0,
        stock: product.stock || 0,
        categoria_id: product.categoria_id || '',
        marca_producto: product.marca_producto || 'Ford',
        imagenes: [] as File[],
        atributos: (product.atributos as any[]) || [],
        compatibilidad: (product.compatibilidad as any[]) || [],
    });

    const [galleryImages, setGalleryImages] = useState<GalleryImage[]>(
        ((product.gallery_urls as string[] | undefined) || []).map(url => ({ url, isNew: false }))
    );
    const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const dropRef = useRef<HTMLDivElement | null>(null);

    console.log('Product data:', product);
    console.log('Gallery URLs:', product.gallery_urls);
    console.log('Atributos:', product.atributos);
    console.log('Initial gallery images:', galleryImages);

    useEffect(() => {
        const initialGallery = ((product.gallery_urls as string[] | undefined) || []).map(url => ({
            url,
            isNew: false
        }));

        console.log('Setting initial gallery:', initialGallery);

        setData({
            _method: 'put',
            sku: product.sku || '',
            nombre: product.nombre || '',
            descripcion: product.descripcion || '',
            precio: product.precio || 0,
            stock: product.stock || 0,
            categoria_id: product.categoria_id || '',
            marca_producto: product.marca_producto || 'Ford',
            imagenes: [],
            atributos: Array.isArray(product.atributos) ? product.atributos : [],
            compatibilidad: Array.isArray(product.compatibilidad) ? product.compatibilidad : [],
        });
        setGalleryImages(initialGallery);
    }, [product]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (files) {
            const newImages: GalleryImage[] = [];
            for (let i = 0; i < files.length; i++) {
                const file = files[i];
                const url = URL.createObjectURL(file);
                newImages.push({ url, isNew: true, file });
            }
            setGalleryImages([...galleryImages, ...newImages]);
        }
    };

    const handleDropUpload = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
        const files = e.dataTransfer.files;
        if (files) {
            const newImages: GalleryImage[] = [];
            for (let i = 0; i < files.length; i++) {
                const file = files[i];
                if (file.type.startsWith('image/')) {
                    const url = URL.createObjectURL(file);
                    newImages.push({ url, isNew: true, file });
                }
            }
            setGalleryImages([...galleryImages, ...newImages]);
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
        setGalleryImages(galleryImages.filter((_, i) => i !== index));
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

        const newImages = [...galleryImages];
        const draggedImage = newImages[draggedIndex];
        newImages.splice(draggedIndex, 1);
        newImages.splice(dropIndex, 0, draggedImage);
        setGalleryImages(newImages);
        setDraggedIndex(null);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        // Preparar solo las imágenes nuevas para subir
        const newFiles = galleryImages.filter(img => img.isNew && img.file).map(img => img.file!);

        // Obtener URLs de imágenes existentes que se mantienen (en orden)
        const existingUrls = galleryImages
            .filter(img => !img.isNew)
            .map(img => {
                // Extraer solo el path relativo (sin la URL base)
                const url = img.url;
                if (url.includes('/storage/')) {
                    return url.split('/storage/')[1];
                }
                return url;
            });

        const formData = new FormData();
        formData.append('_method', 'put');
        formData.append('sku', data.sku);
        formData.append('nombre', data.nombre);
        formData.append('descripcion', data.descripcion);
        formData.append('precio', String(data.precio));
        formData.append('stock', String(data.stock));
        formData.append('categoria_id', String(data.categoria_id));
        formData.append('marca_producto', String(data.marca_producto));
        formData.append('atributos', JSON.stringify(data.atributos));
        formData.append('compatibilidad', JSON.stringify(data.compatibilidad));

        // Agregar URLs existentes que se mantienen
        formData.append('existing_images', JSON.stringify(existingUrls));

        // Agregar nuevas imágenes
        newFiles.forEach((file, index) => {
            formData.append(`imagenes[${index}]`, file);
        });

        // Usamos router.post en lugar de put del useForm o fetch manual
        // para manejar correctamente FormData con _method: put y el token CSRF
        router.post(route('admin.products.update', product.producto_id), formData, {
            forceFormData: true,
            onSuccess: () => {
                if (onUpdated) onUpdated();
                onClose();
            },
            onError: (errors) => {
                console.error('Error al actualizar producto:', errors);
                // Inertia mostrará los errores de validación automáticamente si hay UI para ello,
                // pero si es un error fatal (como 500) lo mostrará en un modal.
                // Si queremos mostrar un alert para errores específicos:
                if (Object.keys(errors).length > 0) {
                    // Solo como feedback adicional si se desea
                }
            }
        });
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg w-full max-w-4xl max-h-[90vh] flex flex-col transition-colors">
                <div className="flex items-center justify-between border-b dark:border-gray-700 px-6 py-4 flex-shrink-0">
                    <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Editar producto</h3>
                    <button onClick={onClose} className="p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-700">
                        <X className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <div className="flex items-center justify-between mb-1">
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">No. de parte (SKU)</label>
                                <button
                                    type="button"
                                    onClick={() => setShowScannerModal(true)}
                                    className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 transition"
                                >
                                    <Camera className="w-3.5 h-3.5" />
                                    Escanear
                                </button>
                            </div>
                            <input
                                type="text"
                                value={data.sku}
                                onChange={(e) => setData('sku', e.target.value)}
                                className="w-full border rounded-md px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                            />
                            {errors.sku && <p className="text-xs text-red-600 dark:text-red-400 mt-1">{errors.sku}</p>}
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Nombre</label>
                            <input
                                type="text"
                                value={data.nombre}
                                onChange={(e) => setData('nombre', e.target.value)}
                                className="mt-1 w-full border rounded-md px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                            />
                            {errors.nombre && <p className="text-xs text-red-600 dark:text-red-400 mt-1">{errors.nombre}</p>}
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Descripción</label>
                        <div className="prose-editor-container bg-white dark:bg-gray-700 rounded-md">
                            <ReactQuill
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
                            />
                        </div>
                        {errors.descripcion && <p className="text-xs text-red-600 mt-1">{errors.descripcion}</p>}
                        {errors.descripcion && <p className="text-xs text-red-600 mt-1">{errors.descripcion}</p>}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Marca</label>
                            <select
                                value={data.marca_producto}
                                onChange={(e) => setData('marca_producto', e.target.value)}
                                className="mt-1 w-full border rounded-md px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                            >
                                <option value="Ford">Ford</option>
                                <option value="Motorcraft">Motorcraft</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Precio</label>
                            <input
                                type="text"
                                inputMode="decimal"
                                placeholder="0.00"
                                value={data.precio}
                                onFocus={(e) => e.target.select()}
                                onChange={(e) => {
                                    const value = e.target.value;
                                    if (value === '' || /^\d*\.?\d*$/.test(value)) {
                                        setData('precio', value === '' ? '' as any : (parseFloat(value) || 0));
                                    }
                                }}
                                className="mt-1 w-full border rounded-md px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                            />
                            {errors.precio && <p className="text-xs text-red-600 dark:text-red-400 mt-1">{errors.precio}</p>}
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Stock</label>
                            <input
                                type="number"
                                value={data.stock}
                                onFocus={(e) => e.target.select()}
                                onChange={(e) => {
                                    const val = e.target.value;
                                    setData('stock', val === '' ? '' as any : (parseInt(val) || 0));
                                }}
                                className="mt-1 w-full border rounded-md px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                            />
                            {errors.stock && <p className="text-xs text-red-600 dark:text-red-400 mt-1">{errors.stock}</p>}
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Categoría</label>
                            <select
                                value={data.categoria_id}
                                onChange={(e) => setData('categoria_id', Number(e.target.value))}
                                className="mt-1 w-full border rounded-md px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                            >
                                <option value="">Selecciona una categoría</option>
                                {categories.map((cat) => (
                                    <option key={cat.categoria_id} value={cat.categoria_id}>
                                        {cat.nombre}
                                    </option>
                                ))}
                            </select>
                            {errors.categoria_id && <p className="text-xs text-red-600 mt-1">{errors.categoria_id}</p>}
                        </div>
                    </div>

                    {/* Galería de Imágenes */}
                    <div>
                        <label className="block text-sm font-medium text-gray-800 dark:text-gray-300 mb-2">Galería (puedes agregar más)</label>
                        <div
                            ref={dropRef}
                            onDrop={handleDropUpload}
                            onDragOver={handleDragOverUpload}
                            onDragLeave={handleDragLeaveUpload}
                            className={`flex flex-col items-center justify-center w-full rounded-xl border-2 border-dashed ${isDragging ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20' : 'border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/50'} p-6 text-center transition-colors`}
                        >
                            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Arrastra y suelta imágenes aquí, o</p>
                            <label htmlFor="imagenes" className="cursor-pointer px-3 py-1.5 rounded-md bg-indigo-600 text-white text-sm hover:bg-indigo-700">
                                Selecciona archivos
                            </label>
                            <input id="imagenes" type="file" onChange={handleFileChange} className="hidden" accept="image/*" multiple />
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">La primera imagen será la principal. Arrastra para reordenar.</p>
                        </div>

                        {/* Galería de imágenes */}
                        {galleryImages.length > 0 && (
                            <div className="mt-4">
                                <p className="text-sm font-medium text-gray-800 dark:text-gray-300 mb-3">Imágenes ({galleryImages.length})</p>
                                <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-8 gap-2">
                                    {galleryImages.map((img, index) => (
                                        <div
                                            key={index}
                                            draggable
                                            onDragStart={(e) => handleDragStart(e, index)}
                                            onDragOver={(e) => handleDragOver(e, index)}
                                            onDrop={(e) => handleDropImage(e, index)}
                                            className={`relative group cursor-move ${draggedIndex === index ? 'opacity-50' : ''}`}
                                        >
                                            <img
                                                src={img.url}
                                                alt={`Imagen ${index + 1}`}
                                                className="w-full h-20 object-cover rounded-lg border-2 border-gray-200 dark:border-gray-600 hover:border-indigo-500 transition"
                                            />
                                            {/* Badge "Principal" - Esquina superior izquierda */}
                                            {index === 0 && (
                                                <span className="absolute top-1 left-1 bg-indigo-600 text-white text-xs px-2 py-0.5 rounded-full font-medium shadow">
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
                                                className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 shadow hover:bg-red-600 transition"
                                                aria-label="Eliminar imagen"
                                                title="Eliminar imagen"
                                            >
                                                <X className="w-3 h-3" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                        {errors.imagenes && <p className="text-xs text-red-600 dark:text-red-400 mt-1">{errors.imagenes}</p>}
                    </div>

                    <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
                        <p className="text-md font-medium text-gray-900 dark:text-white mb-2">Atributos del Producto</p>
                        <button
                            type="button"
                            onClick={() => {
                                const current = (data.atributos as any[]) || [];
                                setData('atributos', [...current, { atributo_id: Date.now(), valor: ':' }]);
                            }}
                            className="text-sm text-indigo-600 hover:text-indigo-900 dark:text-indigo-400 dark:hover:text-indigo-300"
                        >
                            + Añadir Atributo
                        </button>

                        {(data.atributos as any[])?.length > 0 ? (
                            <div className="space-y-4 mt-3">
                                {(data.atributos as any[]).map((attr, index) => {
                                    const [nombre, ...valorParts] = String(attr.valor || '').split(':');
                                    const valor = valorParts.join(':');
                                    return (
                                        <div key={attr.atributo_id || index} className="flex gap-4 items-start pb-3 border-b border-gray-100 dark:border-gray-700 last:border-b-0 last:pb-0">
                                            <div className="flex-1">
                                                <input
                                                    type="text"
                                                    placeholder="Nombre (ej: Garantía, Peso, Color)"
                                                    value={nombre}
                                                    onChange={(e) => {
                                                        const newAtributos = [...(data.atributos as any[])];
                                                        newAtributos[index] = {
                                                            ...attr,
                                                            valor: `${e.target.value}:${valor}`
                                                        };
                                                        setData('atributos', newAtributos);
                                                    }}
                                                    className="w-full rounded-md border border-gray-300 px-3 py-2.5 text-sm focus:border-indigo-500 focus:ring-indigo-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                                />
                                            </div>
                                            <div className="flex-1">
                                                <input
                                                    type="text"
                                                    placeholder="Valor (ej: 6 m lbs, Negro)"
                                                    value={valor}
                                                    onChange={(e) => {
                                                        const newAtributos = [...(data.atributos as any[])];
                                                        newAtributos[index] = {
                                                            ...attr,
                                                            valor: `${nombre}:${e.target.value}`
                                                        };
                                                        setData('atributos', newAtributos);
                                                    }}
                                                    className="w-full rounded-md border border-gray-300 px-3 py-2.5 text-sm focus:border-indigo-500 focus:ring-indigo-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                                />
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => setData('atributos', (data.atributos as any[]).filter((_, i) => i !== index))}
                                                className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300 text-sm px-3 py-2.5 rounded-md hover:bg-red-50 dark:hover:bg-red-900/20"
                                            >
                                                Eliminar
                                            </button>
                                        </div>
                                    );
                                })}

                                {(data.atributos as any[]).some(a => {
                                    const [n, v] = String(a.valor || '').split(':');
                                    return n && v;
                                }) && (
                                        <div className="mt-2 border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
                                            <div className="bg-gray-100 dark:bg-gray-700/50 px-4 py-2">
                                                <p className="text-xs font-medium text-gray-600 dark:text-gray-300">Vista previa:</p>
                                            </div>
                                            <table className="w-full">
                                                <tbody>
                                                    {(data.atributos as any[])
                                                        .filter(a => {
                                                            const [n, v] = String(a.valor || '').split(':');
                                                            return n && v;
                                                        })
                                                        .map((attr, idx) => {
                                                            const [nombre, ...valorParts] = String(attr.valor || '').split(':');
                                                            const valor = valorParts.join(':').trim();
                                                            return (
                                                                <tr key={attr.atributo_id || idx} className={idx % 2 === 0 ? 'bg-gray-50 dark:bg-gray-800' : 'bg-white dark:bg-gray-700/30'}>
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
                            <p className="text-xs text-gray-500 mt-1">(Ej: Garantía, Peso, Color, Material, etc.)</p>
                        )}
                    </div>

                    {/* COMPATIBILIDAD */}
                    <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
                        <CompatibilityInput
                            value={data.compatibilidad}
                            onChange={(newItems) => setData('compatibilidad', newItems as any)}
                        />
                    </div>

                    <div className="flex justify-end gap-3 pt-4 border-t dark:border-gray-700 mt-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 rounded-md border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            disabled={processing}
                            className="px-4 py-2 rounded-md bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-60"
                        >
                            Guardar cambios
                        </button>
                    </div>
                </form>
            </div>

            {/* Modal de Escáner de Código de Barras */}
            <BarcodeScannerModal
                isOpen={showScannerModal}
                onClose={() => setShowScannerModal(false)}
                onScanSuccess={(scannedSku) => setData('sku', scannedSku)}
            />
        </div>
    );
}
