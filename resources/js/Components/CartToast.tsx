import React from 'react';
import { toast, Toast } from 'react-hot-toast';
import { ShoppingCart, X, CheckCircle } from 'lucide-react';
import { Link } from '@inertiajs/react';

interface CartToastProps {
    t: Toast;
    product: {
        name: string;
        image: string;
        price: number;
        quantity: number;
    };
}

export default function CartToast({ t, product }: CartToastProps) {
    return (
        <div
            className={`${t.visible ? 'animate-enter' : 'animate-leave'
                } max-w-md w-full bg-white shadow-xl rounded-lg pointer-events-auto flex ring-1 ring-black ring-opacity-5 overflow-hidden`}
        >
            <div className="flex-1 w-0 p-4">
                <div className="flex items-start">
                    <div className="flex-shrink-0 pt-0.5">
                        <img
                            className="h-10 w-10 rounded-full object-cover border border-gray-200"
                            src={product.image}
                            alt={product.name}
                        />
                    </div>
                    <div className="ml-3 flex-1">
                        <p className="text-sm font-bold text-[#DF0A22]">
                            ¡Agregado al carrito!
                        </p>
                        <p className="mt-1 text-sm text-gray-900 line-clamp-1">
                            {product.name}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                            {product.quantity} x ${(product.price).toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                        </p>
                    </div>
                    <div className="flex flex-shrink-0 self-center ml-2">
                        <Link
                            href="/carrito"
                            className="text-xs font-bold text-blue-600 hover:text-blue-500 border border-blue-600 rounded px-2 py-1 hover:bg-blue-50 transition-colors uppercase"
                            onClick={() => toast.dismiss(t.id)}
                        >
                            Ver Carrito
                        </Link>
                    </div>
                </div>
            </div>
            <div className="flex border-l border-gray-200">
                <button
                    onClick={() => toast.dismiss(t.id)}
                    className="w-full border border-transparent rounded-none rounded-r-lg p-4 flex items-center justify-center text-sm font-medium text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                    <X className="h-5 w-5" />
                </button>
            </div>
        </div>
    );
}
