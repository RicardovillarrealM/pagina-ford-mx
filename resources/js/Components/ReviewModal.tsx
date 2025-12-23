import { useState } from 'react';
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
}

export default function ReviewModal({ isOpen, onClose, product, pedidoId }: Props) {
    const { data, setData, post, processing, reset, errors } = useForm({
        producto_id: product.producto_id,
        pedido_id: pedidoId,
        rating: 5,
        comment: '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('reviews.store'), {
            onSuccess: () => {
                reset();
                onClose();
            },
        });
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden animate-in zoom-in-95">
                
                {/* Header */}
                <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                    <h3 className="font-bold text-lg text-[#060357]">Calificar Producto</h3>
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
                            className="w-full rounded-lg border-gray-300 focus:border-blue-500 focus:ring-blue-500 shadow-sm"
                            rows={3}
                            placeholder="Cuéntanos más sobre tu experiencia..."
                        />
                         {errors.comment && <p className="text-red-500 text-sm mt-1">{errors.comment}</p>}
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
                            className="px-4 py-2 bg-[#060357] border border-transparent rounded-lg text-white hover:bg-[#0a0449] font-bold transition-colors disabled:opacity-50"
                        >
                            {processing ? 'Enviando...' : 'Enviar Calificación'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
