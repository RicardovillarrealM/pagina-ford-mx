import { useState, useEffect } from 'react';
import { useForm } from '@inertiajs/react';
import Modal from '@/Components/Modal'; // Assuming generic Modal exists, or I'll use a simple fixed div if not sure. I'll build a custom one to be safe and fast.
import StarRating from './StarRating';
import { X } from 'lucide-react';

interface Props {
    isOpen: boolean;
    onClose: () => void;
    product: {
        producto_id: number;
        nombre: string;
        imagen_url: string;
    };
    pedidoId: number;
    initialReview?: any;
}

export default function ReviewModal({ isOpen, onClose, product, pedidoId, initialReview }: Props) {
    const { data, setData, post, processing, reset, errors, clearErrors } = useForm({
        producto_id: product.producto_id,
        pedido_id: pedidoId,
        rating: 5,
        comment: '',
        images: [] as File[],
        keep_images: [] as string[],
    });

    const [imagePreviews, setImagePreviews] = useState<string[]>([]);
    const [existingImages, setExistingImages] = useState<string[]>([]);

    useEffect(() => {
        if (isOpen) {
            if (initialReview) {
                setData({
                    producto_id: product.producto_id,
                    pedido_id: pedidoId,
                    rating: initialReview.rating,
                    comment: initialReview.comment || '',
                    images: [],
                    keep_images: initialReview.images || [],
                });
                setExistingImages(initialReview.images || []);
                setImagePreviews([]);
            } else {
                reset();
                setExistingImages([]);
                setImagePreviews([]);
            }
            clearErrors();
        }
    }, [isOpen, initialReview, product, pedidoId]);

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            const newFiles = Array.from(e.target.files);
            const totalImages = existingImages.length + imagePreviews.length + newFiles.length;
            
            if (totalImages <= 5) {
                const combinedFiles = [...data.images, ...newFiles];
                setData('images', combinedFiles);
                 
                 // Create previews
                 const newPreviews = newFiles.map(file => URL.createObjectURL(file));
                 setImagePreviews(prev => [...prev, ...newPreviews]);
            } else {
                alert("Máximo 5 imágenes en total.");
            }
        }
    };

    const removeNewImage = (index: number) => {
        const newImages = [...data.images];
        newImages.splice(index, 1);
        setData('images', newImages);

        const newPreviews = [...imagePreviews];
        URL.revokeObjectURL(newPreviews[index]); 
        newPreviews.splice(index, 1);
        setImagePreviews(newPreviews);
    };

    const removeExistingImage = (index: number) => {
        const imageToRemove = existingImages[index];
        const newExisting = [...existingImages];
        newExisting.splice(index, 1);
        setExistingImages(newExisting);

        // Update keep_images in form data
        const newKeep = data.keep_images.filter(img => img !== imageToRemove);
        setData('keep_images', newKeep);
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('reviews.store'), {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                reset();
                setImagePreviews([]);
                onClose();
            },
        });
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            const form = e.currentTarget.closest('form');
            if (form) form.requestSubmit();
        }
    };

    if (!isOpen || !product) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
                
                {/* Header */}
                <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                    <h3 className="font-bold text-lg text-[#DF0A22]">
                        {initialReview ? 'Editar Reseña' : 'Calificar Producto'}
                    </h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Body */}
                <form onSubmit={submit} className="p-6">
                    <div className="flex gap-4 items-center mb-6">
                        <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center border border-gray-200 p-1">
                             <img src={`/storage/${product.imagen_url}`} alt={product.nombre} className="max-w-full max-h-full object-contain" />
                        </div>
                        <div>
                            <p className="font-bold text-gray-800 leading-tight">{product.nombre}</p>
                            <p className="text-sm text-gray-500">¿Qué te pareció este producto?</p>
                        </div>
                    </div>

                    <div className="mb-6 flex flex-col items-center">
                        <span className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Tu Calificación</span>
                        <StarRating rating={data.rating} setRating={(r) => setData('rating', r)} editable size={8} />
                        {errors.rating && <p className="text-red-500 text-sm mt-1">{errors.rating}</p>}
                    </div>

                    <div className="mb-6">
                        <label className="block text-sm font-medium text-gray-700 mb-1">Tu Opinión (Opcional)</label>
                        <textarea
                            value={data.comment}
                            onChange={e => setData('comment', e.target.value)}
                            onKeyDown={handleKeyDown}
                            className="w-full rounded-lg border-gray-300 focus:border-blue-500 focus:ring-blue-500 shadow-sm"
                            rows={3}
                            placeholder="Cuéntanos más sobre tu experiencia..."
                        />
                         {errors.comment && <p className="text-red-500 text-sm mt-1">{errors.comment}</p>}
                    </div>

                    {/* Image Upload */}
                    <div className="mb-6">
                        <label className="block text-sm font-medium text-gray-700 mb-2">Fotos (Opcional, máx 5)</label>
                        
                        <div className="flex flex-wrap gap-2 mb-2">
                            {/* Existing Images */}
                            {existingImages.map((src, index) => (
                                <div key={`existing-${index}`} className="relative w-20 h-20 rounded-lg overflow-hidden border border-blue-200 ring-2 ring-blue-50 group">
                                    <img src={`/storage/${src}`} alt="Existing" className="w-full h-full object-cover" />
                                    <button 
                                        type="button" 
                                        onClick={() => removeExistingImage(index)}
                                        className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity shadow-md"
                                    >
                                        <X className="w-3 h-3" />
                                    </button>
                                </div>
                            ))}

                            {/* New Images */}
                            {imagePreviews.map((src, index) => (
                                <div key={`new-${index}`} className="relative w-20 h-20 rounded-lg overflow-hidden border border-gray-200 group">
                                    <img src={src} alt="New Preview" className="w-full h-full object-cover" />
                                    <button 
                                        type="button" 
                                        onClick={() => removeNewImage(index)}
                                        className="absolute top-1 right-1 bg-black/50 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                                    >
                                        <X className="w-3 h-3" />
                                    </button>
                                </div>
                            ))}

                            {/* Upload Button */}
                            {(existingImages.length + imagePreviews.length) < 5 && (
                                <label className="w-20 h-20 flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-colors">
                                    <span className="text-2xl text-gray-400">+</span>
                                    <input 
                                        type="file" 
                                        multiple 
                                        accept="image/png, image/jpeg, image/webp" 
                                        className="hidden" 
                                        onChange={handleImageChange}
                                    />
                                </label>
                            )}
                        </div>
                        {errors.images && <p className="text-red-500 text-sm mt-1">{errors.images}</p>}
                    </div>

                    <div className="flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 font-bold transition-colors"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            disabled={processing}
                            className="px-4 py-2 bg-[#DF0A22] border border-transparent rounded-lg text-white hover:bg-[#C0091D] font-bold transition-colors disabled:opacity-50"
                        >
                            {processing ? 'Guardar' : (initialReview ? 'Actualizar' : 'Enviar')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
