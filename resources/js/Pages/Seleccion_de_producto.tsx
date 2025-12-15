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
    stock?: number | null;
    compatibilidad?: any[];
    atributos?: any[];
    marca?: string | null;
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
            marca: product.marca_producto ?? null,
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

                            {displayProduct.marca && (
                                <div className={`mt-2 text-sm font-bold ${displayProduct.marca === 'Ford' ? 'text-[#060357]' : 'text-red-600'}`}>
                                    <span className="mr-1">Marca:</span>
                                    <span>
                                        {displayProduct.marca.toUpperCase()}
                                    </span>
                                </div>
                            )}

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
                            <div className="text-2xl font-bold text-[#060357]">{Number.isFinite(Number(displayProduct.price)) ? '$' + Number(displayProduct.price).toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '-'}</div>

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

                    {/* Tabla de Atributos */}
                    <div className="mb-6 border border-gray-200 rounded-lg overflow-hidden">
                        <table className="w-full">
                            <tbody>
                                {displayProduct.atributos && displayProduct.atributos.length > 0 ? (
                                    displayProduct.atributos.map((a: any, idx: number) => {
                                        // Parsear el atributo si viene en formato "nombre:valor"
                                        const [atributoNombre, ...atributoValorParts] =
                                            (typeof a === 'string' ? a : (a.valor ?? '')).split(':');
                                        const atributoValor = atributoValorParts.join(':').trim();

                                        return (
                                            <tr key={`attr-${idx}`} className={idx % 2 === 0 ? 'bg-white' : 'bg-gray-100'}>
                                                <td className="px-4 py-3 text-sm font-bold text-gray-900 border-r border-gray-200 w-1/2">
                                                    {a.nombre ?? atributoNombre?.trim() ?? 'Atributo'}
                                                </td>
                                                <td className="px-4 py-3 text-sm text-gray-600 w-1/2">
                                                    {a.valor ? atributoValor || a.valor : atributoValor || 'N/A'}
                                                </td>
                                            </tr>
                                        );
                                    })
                                ) : (
                                    <tr className="bg-white">
                                        <td colSpan={2} className="px-4 py-3 text-sm text-gray-500 text-center">
                                            Sin atributos disponibles
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Tabla de Compatibilidad */}
                    {displayProduct.compatibilidad && displayProduct.compatibilidad.length > 0 && (
                        <div className="mb-6 border border-gray-200 rounded-lg overflow-hidden">
                            <div className="px-4 py-3 bg-gray-100 border-b border-gray-200">
                                <h4 className="text-sm font-medium text-gray-800">Compatibilidad</h4>
                            </div>
                            <table className="w-full">
                                <tbody>
                                    {displayProduct.compatibilidad.map((c: any, idx: number) => (
                                        <tr key={`comp-${idx}`} className={idx % 2 === 0 ? 'bg-white' : 'bg-gray-100'}>
                                            <td className="px-4 py-3 text-sm font-medium text-gray-700 border-r border-gray-200 w-1/2">
                                                Vehículo
                                            </td>
                                            <td className="px-4 py-3 text-sm text-gray-600 w-1/2">
                                                {c.marca ?? c.modelo ?? c}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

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
