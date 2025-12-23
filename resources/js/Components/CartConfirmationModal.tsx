import { Fragment } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { ShoppingCart, X, CheckCircle } from 'lucide-react';
import { Link } from '@inertiajs/react';

interface CartConfirmationModalProps {
    isOpen: boolean;
    onClose: () => void;
    product: {
        name: string;
        image: string;
        price: number;
        quantity: number;
    } | null;
}

export default function CartConfirmationModal({ isOpen, onClose, product }: CartConfirmationModalProps) {
    if (!product) return null;

    return (
        <Transition show={isOpen} as={Fragment}>
            <Dialog as="div" className="relative z-50" onClose={onClose}>
                <Transition.Child
                    as={Fragment}
                    enter="ease-out duration-300"
                    enterFrom="opacity-0"
                    enterTo="opacity-100"
                    leave="ease-in duration-200"
                    leaveFrom="opacity-100"
                    leaveTo="opacity-0"
                >
                    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity" />
                </Transition.Child>

                <div className="fixed inset-0 z-10 overflow-y-auto">
                    <div className="flex min-h-full items-center justify-center p-4 text-center">
                        <Transition.Child
                            as={Fragment}
                            enter="ease-out duration-300"
                            enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
                            enterTo="opacity-100 translate-y-0 sm:scale-100"
                            leave="ease-in duration-200"
                            leaveFrom="opacity-100 translate-y-0 sm:scale-100"
                            leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
                        >
                            <Dialog.Panel className="relative transform overflow-hidden rounded-2xl bg-white text-left shadow-2xl transition-all sm:w-full sm:max-w-md border border-gray-100">
                                {/* Header with Ford Blue */}
                                <div className="bg-[#060357] px-6 py-4 flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="bg-green-500 rounded-full p-1">
                                            <CheckCircle className="h-5 w-5 text-white" aria-hidden="true" />
                                        </div>
                                        <Dialog.Title as="h3" className="text-lg font-bold text-white">
                                            ¡Agregado al carrito!
                                        </Dialog.Title>
                                    </div>
                                    <button
                                        type="button"
                                        className="rounded-full p-1 text-white/80 hover:bg-white/10 hover:text-white transition-colors focus:outline-none"
                                        onClick={onClose}
                                    >
                                        <span className="sr-only">Cerrar</span>
                                        <X className="h-6 w-6" aria-hidden="true" />
                                    </button>
                                </div>

                                {/* Body */}
                                <div className="px-6 py-8">
                                    <div className="flex gap-6">
                                        <div className="h-28 w-28 flex-shrink-0 overflow-hidden rounded-xl border border-gray-200 shadow-sm">
                                            <img
                                                src={product.image}
                                                alt={product.name}
                                                className="h-full w-full object-cover object-center"
                                            />
                                        </div>

                                        <div className="flex flex-col justify-center flex-1">
                                            <h3 className="text-lg font-bold text-gray-900 line-clamp-2 leading-tight">
                                                {product.name}
                                            </h3>
                                            <div className="mt-2 flex items-baseline gap-2">
                                                <span className="text-2xl font-bold text-[#060357]">
                                                    ${(product.price * product.quantity).toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                                                </span>
                                                {product.quantity > 1 && (
                                                    <span className="text-sm text-gray-500 font-medium">
                                                        (${product.price.toLocaleString('es-MX')} x {product.quantity})
                                                    </span>
                                                )}
                                            </div>
                                            <p className="text-sm text-gray-500 mt-1">
                                                Cantidad: <span className="font-bold text-gray-800">{product.quantity}</span>
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {/* Footer Actions */}
                                <div className="bg-gray-50 px-6 py-5 flex flex-col sm:flex-row gap-3">
                                    <button
                                        type="button"
                                        className="w-full sm:flex-1 justify-center rounded-lg border-2 border-gray-300 bg-white px-4 py-3 text-sm font-bold text-gray-700 shadow-sm hover:bg-gray-50 hover:border-gray-400 hover:text-gray-900 transition-all uppercase tracking-wide"
                                        onClick={onClose}
                                    >
                                        Seguir comprando
                                    </button>
                                    <Link
                                        href="/carrito"
                                        className="w-full sm:flex-1 inline-flex justify-center items-center gap-2 rounded-lg bg-[#060357] px-4 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-500/30 hover:bg-[#0a0449] hover:shadow-indigo-500/50 transition-all uppercase tracking-wide transform hover:-translate-y-0.5"
                                        onClick={onClose}
                                    >
                                        <ShoppingCart className="h-4 w-4" />
                                        Ir al carrito
                                    </Link>
                                </div>
                            </Dialog.Panel>
                        </Transition.Child>
                    </div>
                </div>
            </Dialog>
        </Transition>
    );
}
