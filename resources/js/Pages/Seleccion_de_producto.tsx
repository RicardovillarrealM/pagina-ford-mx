import { Head } from '@inertiajs/react';
import BaseLayout from '@/Layouts/BaseLayout';
import VehicleFilter from '@/Components/VehicleFilter';
import ProductGallery from '@/Components/ProductGallery';
import '../../css/Hamburger.css';
import { useState } from 'react';

type DisplayProduct = {
    name: string;
    partNumber: string;
    price: number;
    description: string;
    stock?: number | null;
    compatibilidad?: any[];
    atributos?: any[];
};

const EXAMPLE_IMAGES: string[] = [];
const EXAMPLE_PRODUCTS: DisplayProduct[] = [
    { name: 'Producto ejemplo', partNumber: '', price: 0, description: '' },
];

// La página acepta opcionalmente la prop `product` enviada desde Inertia
export default function Seleccion_de_producto({ product }: any) {
    // product: { nombre, partNumber, price, images: string[], descripcion, compatibilidad, atributos }
    const [productIndex, setProductIndex] = useState(0);
    const [quantity, setQuantity] = useState(1);

    const images = (product && product.images && product.images.length) ? product.images : EXAMPLE_IMAGES;
    const displayProduct: DisplayProduct = product
        ? {
            name: product.nombre ?? 'Producto',
            partNumber: product.partNumber ?? '',
            price: Number(product.price ?? 0),
            stock: typeof product.stock !== 'undefined' ? Number(product.stock) : null,
            description: product.descripcion ?? '',
            compatibilidad: Array.isArray(product.compatibilidad) ? product.compatibilidad : [],
            atributos: Array.isArray(product.atributos) ? product.atributos : [],
        }
        : EXAMPLE_PRODUCTS[productIndex] || EXAMPLE_PRODUCTS[0];

    const handleSearch = (filters: any) => {
        console.log('Filtros seleccionados:', filters);
    };

    const changeQuantity = (delta: number) => {
        setQuantity((q) => Math.max(1, q + delta));
    };

    return (
        <BaseLayout>
            <Head title={displayProduct.name || 'Producto'} />

            <div className="bg-gray-50 py-6">
                <div className="max-w-[1233px] mx-auto px-4">
                    <VehicleFilter onSearch={handleSearch} />
                </div>
            </div>

            <div className="max-w-[1233px] mx-auto px-4 mt-4">
                <ProductGallery
                    images={images}
                    alt={displayProduct.name}
                    selectedIndex={productIndex}
                    onIndexChange={(i) => setProductIndex(i)}
                />

                <div className="mt-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 items-center gap-4">
                        <div>
                            <h2 className="text-2xl font-semibold text-[#060357]">{displayProduct.name}</h2>
                            <p className="text-sm text-gray-500 mt-1">No. de parte: {displayProduct.partNumber}</p>
                            {typeof displayProduct.stock !== 'undefined' && displayProduct.stock !== null && (
                                <div className="mt-2">
                                    {(() => {
                                        const s = Number(displayProduct.stock);
                                        if (isNaN(s)) return null;
                                        if (s <= 0) {
                                            return <span className="inline-block bg-red-600 text-white px-2 py-1 rounded text-sm font-semibold">Agotado</span>;
                                        }
                                        if (s >= 15) {
                                            return <span className="inline-block text-sm text-gray-500">En stock: {s.toLocaleString('en-US')}</span>;
                                        }
                                        if (s >= 8 && s <= 14) {
                                            return <span className="inline-block bg-yellow-400 text-black px-2 py-1 rounded text-sm font-semibold">En stock: {s.toLocaleString('en-US')}</span>;
                                        }
                                        // 1..7
                                        return <span className="inline-block bg-red-500 text-white px-2 py-1 rounded text-sm font-semibold">En stock: {s.toLocaleString('en-US')}</span>;
                                    })()}
                                </div>
                            )}
                        </div>

                        <div className="flex items-center justify-between md:justify-end gap-4">
                            <div className="text-2xl font-bold text-[#060357]">{Number.isFinite(Number(displayProduct.price)) ? '$' + Number(displayProduct.price).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '-'}</div>

                            <div className="flex items-center gap-2">
                                <button
                                    className="w-8 h-8 flex items-center justify-center rounded border"
                                    onClick={() => changeQuantity(-1)}
                                    aria-label="Disminuir cantidad"
                                >
                                    −
                                </button>
                                <div className="w-10 text-center">{quantity}</div>
                                <button
                                    className="w-8 h-8 flex items-center justify-center rounded border"
                                    onClick={() => changeQuantity(1)}
                                    aria-label="Aumentar cantidad"
                                >
                                    +
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="mt-6 flex justify-center md:justify-end">
                    <button
                        className="flex items-center gap-3 bg-[#060357] text-white px-6 py-3 rounded-lg shadow-md hover:opacity-95"
                        aria-label="Agregar al carrito"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4" />
                            <circle cx="10" cy="20" r="1" />
                            <circle cx="18" cy="20" r="1" />
                        </svg>
                        <span className="font-semibold">Agregar al carrito</span>
                    </button>
                </div>

                <div className="w-full h-[5px] bg-[#060357] mt-8"></div>

                <div className="mt-8">
                    <h3 className="text-lg font-medium text-gray-800 mb-4">Especificaciones del producto</h3>

                    <div className="space-y-4 mb-6">
                        {displayProduct.compatibilidad && displayProduct.compatibilidad.length ? (
                            displayProduct.compatibilidad.map((c: any, idx: number) => (
                                <div key={`comp-${idx}`} className="w-full bg-gray-50 p-3 rounded border border-gray-200">
                                    <strong className="block text-sm text-gray-700">Compatibilidad:</strong>
                                    <span className="text-sm text-gray-600">{c.marca ?? c.modelo ?? c}</span>
                                </div>
                            ))
                        ) : (
                            <div className="w-full bg-gray-50 p-3 rounded border border-gray-200">
                                <strong className="block text-sm text-gray-700">Compatibilidad:</strong>
                                <span className="text-sm text-gray-600">Sin datos</span>
                            </div>
                        )}

                        {displayProduct.atributos && displayProduct.atributos.length ? (
                            displayProduct.atributos.map((a: any, idx: number) => (
                                <div key={`attr-${idx}`} className="w-full bg-gray-50 p-3 rounded border border-gray-200">
                                    <strong className="block text-sm text-gray-700">{a.nombre ?? 'Atributo'}:</strong>
                                    <span className="text-sm text-gray-600">{a.valor ?? a}</span>
                                </div>
                            ))
                        ) : (
                            <div className="w-full bg-gray-50 p-3 rounded border border-gray-200">
                                <strong className="block text-sm text-gray-700">Atributos:</strong>
                                <span className="text-sm text-gray-600">Sin datos</span>
                            </div>
                        )}
                    </div>

                    <h4 className="text-lg font-medium text-gray-800 mb-2">Descripción del producto:</h4>
                    <textarea
                        readOnly
                        value={displayProduct.description}
                        className="w-full min-h-[120px] border border-black p-4 resize-vertical bg-white"
                    />
                </div>
            </div>
        </BaseLayout>
    );
}
