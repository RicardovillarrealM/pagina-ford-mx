import { useState } from 'react';
import { Head } from '@inertiajs/react';
import BaseLayout from '@/Layouts/BaseLayout';
import ProductGallery from '@/Components/ProductGallery';
import '../../css/Hamburger.css';
import { useVehicle } from '@/Contexts/VehicleContext';
import { useCart } from '@/Contexts/CartContext';
import { Car, ShoppingCart } from 'lucide-react';

// ... (existing imports)

// product: { nombre, partNumber, price, images: string[], descripcion, compatibilidad, atributos }
// ... (existing imports)

// Definitions (Restored)
interface DisplayProduct {
    name: string;
    partNumber: string;
    price: number;
    stock: number | null;
    description: string;
    compatibilidad: any[];
    atributos: any[];
    marca: string | null;
    status?: 'active' | 'paused';
}

const EXAMPLE_IMAGES = ['/images/placeholder.jpg'];
const EXAMPLE_PRODUCTS: DisplayProduct[] = [
    {
        name: 'Producto de Ejemplo',
        partNumber: '12345',
        price: 999.99,
        stock: 10,
        description: 'Descripción de ejemplo del producto.',
        compatibilidad: ['Ford Fiesta'],
        atributos: [{ nombre: 'Color', valor: 'Rojo' }],
        marca: 'Motorcraft'
    }
];

// product: { nombre, partNumber, price, images: string[], descripcion, compatibilidad, atributos }
export default function Seleccion_de_producto({ product }: any) {
    const { vehicle } = useVehicle();
    const { addToCart } = useCart();
    const [productIndex, setProductIndex] = useState(0);
    const [quantity, setQuantity] = useState(1);

    const images = (product && product.images && product.images.length) ? product.images : EXAMPLE_IMAGES;
    const displayProduct: DisplayProduct = product
        ? {
            // ... (existing mapping)
            name: product.nombre ?? 'Producto',
            partNumber: product.partNumber ?? '',
            price: Number(product.price ?? 0),
            stock: typeof product.stock !== 'undefined' ? Number(product.stock) : null,
            description: product.descripcion ?? '',
            compatibilidad: Array.isArray(product.compatibilidad) ? product.compatibilidad : [],
            atributos: Array.isArray(product.atributos) ? product.atributos : [],
            marca: product.marca_producto ?? null,
            status: product.status ?? 'active',
        }
        : EXAMPLE_PRODUCTS[productIndex] || EXAMPLE_PRODUCTS[0];

    // Lógica de compatibilidad
    let compatibilityStatus: 'unknown' | 'compatible' | 'incompatible' = 'unknown';

    if (vehicle) {
        // Normalizar para comparación (case-insensitive)
        const vehicleModel = vehicle.model.toLowerCase();

        // Verificar si el modelo del usuario está en la lista de compatibilidad del producto
        const isCompatible = displayProduct.compatibilidad?.some((c: any) => {
            const compStr = typeof c === 'string' ? c : (c.modelo || c.marca || '');
            return compStr.toLowerCase().includes(vehicleModel);
        });

        if (displayProduct.compatibilidad && displayProduct.compatibilidad.length > 0) {
            compatibilityStatus = isCompatible ? 'compatible' : 'incompatible';
        } else {
            // Si el producto no tiene lista de compatibilidad, asumimos "desconocido" o "universal"
            // Por seguridad, lo dejamos en unknown o podríamos poner un warning distinto
            compatibilityStatus = 'unknown';
        }
    }

    const handleSearch = (filters: any) => {
        console.log('Filtros seleccionados:', filters);
    };

    const changeQuantity = (delta: number) => {
        setQuantity((q) => Math.max(1, q + delta));
    };

    const handleAddToCart = () => {
        const productId = product?.producto_id || product?.id || 'example-id';
        const image = (images && images.length > 0) ? images[0] : '/images/placeholder.jpg';

        addToCart({
            id: String(productId),
            name: displayProduct.name,
            price: displayProduct.price,
            image: image
        }, quantity);
    };

    return (
        <BaseLayout>
            <Head title={displayProduct.name || 'Producto'} />

            <div className="border-b border-gray-200 bg-white">
                <div className="max-w-[1233px] mx-auto px-4 py-4">
                    {vehicle ? (
                        <div className={`mt-4 ${compatibilityStatus === 'incompatible' ? 'border-t-4 border-[#d52b1e] bg-[#f2f2f2] p-4' : 'border border-l-4 border-l-green-500 bg-gray-50 p-4 rounded-r shadow-sm'}`}>
                            {compatibilityStatus === 'incompatible' ? (
                                <div className="bg-white p-4 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
                                    <div className="flex items-center gap-4">
                                        <div className="relative">
                                            {/* Car Icon */}
                                            <svg className="w-8 h-8 text-black" viewBox="0 0 24 24" fill="currentColor">
                                                <path d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.5 16c-.83 0-1.5-.67-1.5-1.5S5.67 13 6.5 13s1.5.67 1.5 1.5S7.33 16 6.5 16zm11 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM5 11l1.5-4.5h11L19 11H5z" />
                                            </svg>
                                            {/* Alert Badge */}
                                            <svg className="w-4 h-4 text-[#d52b1e] absolute -bottom-1 -right-1 bg-white rounded-full border border-white" viewBox="0 0 24 24" fill="currentColor">
                                                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z" />
                                            </svg>
                                        </div>
                                        <div className="text-gray-800 text-sm md:text-base font-medium">
                                            <span>
                                                Este producto <strong className="font-extrabold text-black">NO</strong> se ajusta a <span className="font-bold">{vehicle.year} {vehicle.brand} {vehicle.model} {vehicle.version}</span>.
                                            </span>
                                        </div>
                                    </div>
                                    <a
                                        href="/categoria/todos" // Assuming this link returns to the catalog
                                        className="border border-gray-400 text-gray-700 font-bold text-sm py-2 px-6 rounded-full hover:bg-gray-100 transition-colors whitespace-nowrap bg-white shadow-sm"
                                    >
                                        Ver refacciones que sí le queden
                                    </a>
                                </div>
                            ) : (
                                // Compatible State (Keep as is or similar)
                                <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                                    <div className="flex items-center gap-4">
                                        <div className="text-green-600 bg-green-100 p-2 rounded-full">
                                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-2 font-bold text-gray-800 text-lg">
                                                <span className="text-2xl">🚗</span>
                                                <span>
                                                    Este producto <span className="text-green-600">SÍ</span> se ajusta a {vehicle.year} {vehicle.brand} {vehicle.model}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                    <button className="border border-gray-400 text-gray-700 font-semibold py-2 px-4 rounded hover:bg-gray-100 transition-colors whitespace-nowrap">
                                        Cambiar vehículo
                                    </button>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="bg-blue-50 border-l-4 border-blue-600 p-4 rounded-r-lg flex items-center gap-4 shadow-sm">
                            <div className="p-2 bg-blue-100 rounded-full flex-shrink-0">
                                <Car className="w-5 h-5 text-blue-600" />
                            </div>
                            <div>
                                <h3 className="text-blue-900 font-semibold text-sm">Verificar compatibilidad</h3>
                                <p className="text-blue-700 text-sm">Selecciona tu vehículo para asegurar que esta pieza es compatible.</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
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

            <div className="mt-6 flex flex-col items-end gap-4 w-full">
                {typeof displayProduct.stock !== 'undefined' && displayProduct.stock !== null && Number(displayProduct.stock) <= 0 && (
                    <div className="bg-blue-50 border-l-4 border-blue-600 p-4 rounded-r-lg flex items-center gap-4 shadow-sm w-full">
                        <div className="p-2 bg-blue-100 rounded-full flex-shrink-0">
                            <span className="text-xl">💬</span>
                        </div>
                        <div className="flex-1">
                            <h3 className="text-blue-900 font-bold text-sm">¿Te interesa este producto?</h3>
                            <p className="text-blue-700 text-sm mt-1">
                                Aunque está agotado, podemos conseguirlo. Contacta a nuestro <strong>Gerente de Refacciones</strong> o <strong>Asesor de Ventas</strong> mediante el chat de WhatsApp (esquina inferior derecha) para consultar opciones.
                            </p>
                        </div>
                    </div>
                )}

                {displayProduct.status === 'paused' ? (
                    <div className="bg-orange-100 border-l-4 border-orange-500 text-orange-700 p-4 w-full rounded shadow-sm flex items-center gap-3">
                        <div className="bg-orange-200 p-2 rounded-full flex-shrink-0">
                            <span className="text-xl">⚠️</span>
                        </div>
                        <div>
                            <p className="font-bold">Producto Temporalmente No Disponible</p>
                            <p className="text-sm">Este producto está pausado y no se puede agregar al carrito en este momento.</p>
                        </div>
                    </div>
                ) : (
                    <button
                        onClick={handleAddToCart}
                        disabled={typeof displayProduct.stock !== 'undefined' && displayProduct.stock !== null && Number(displayProduct.stock) <= 0}
                        className={`flex items-center gap-3 px-6 py-3 rounded-lg shadow-md transition-all ${typeof displayProduct.stock !== 'undefined' && displayProduct.stock !== null && Number(displayProduct.stock) <= 0
                            ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                            : 'bg-[#060357] text-white hover:opacity-95'
                            }`}
                        aria-label={typeof displayProduct.stock !== 'undefined' && displayProduct.stock !== null && Number(displayProduct.stock) <= 0 ? "Producto agotado" : "Agregar al carrito"}
                    >
                        <ShoppingCart className={`w-5 h-5 ${typeof displayProduct.stock !== 'undefined' && displayProduct.stock !== null && Number(displayProduct.stock) <= 0 ? 'text-gray-500' : 'text-white'}`} />
                        <span className="font-semibold">{typeof displayProduct.stock !== 'undefined' && displayProduct.stock !== null && Number(displayProduct.stock) <= 0 ? 'Agotado' : 'Agregar al carrito'}</span>
                    </button>
                )}
            </div>

            <div className="w-full h-[5px] bg-[#060357] mt-8"></div>

            <div className="mt-8">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
                    {/* COLUMNA IZQUIERDA: ESPECIFICACIONES (Compacta) */}
                    <div>
                        <h3 className="text-sm font-bold text-[#060357] uppercase mb-4 tracking-wide border-b border-gray-200 pb-2">
                            Especificaciones del producto
                        </h3>
                        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                            <table className="w-full">
                                <tbody className="divide-y divide-gray-100">
                                    {displayProduct.atributos && displayProduct.atributos.length > 0 ? (
                                        displayProduct.atributos.map((a: any, idx: number) => {
                                            const [atributoNombre, ...atributoValorParts] =
                                                (typeof a === 'string' ? a : (a.valor ?? '')).split(':');
                                            const atributoValor = atributoValorParts.join(':').trim();

                                            return (
                                                <tr key={`attr-${idx}`} className={idx % 2 === 0 ? 'bg-gray-50' : 'bg-white'}>
                                                    <td className="px-4 py-2 text-xs text-gray-700 font-bold w-1/3 uppercase text-center">
                                                        {a.nombre ?? atributoNombre?.trim() ?? 'Atributo'}
                                                    </td>
                                                    <td className="px-4 py-2 text-xs text-gray-900 font-semibold text-center">
                                                        {a.valor ? atributoValor || a.valor : atributoValor || 'N/A'}
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    ) : (
                                        <tr>
                                            <td colSpan={2} className="px-6 py-8 text-xs text-gray-500 text-center italic">
                                                Sin especificaciones disponibles
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* COLUMNA DERECHA: DESCRIPCIÓN */}
                    <div>
                        <h3 className="text-sm font-bold text-[#060357] uppercase mb-4 tracking-wide border-b border-gray-200 pb-2">
                            Descripción del producto:
                        </h3>
                        <div className="text-sm text-gray-700 leading-relaxed text-justify break-words space-y-4">
                            {displayProduct.description ? (
                                <>
                                    {/* Simular viñetas o separar por párrafos si es texto largo */}
                                    <p>{displayProduct.description}</p>
                                </>
                            ) : (
                                <p className="italic text-gray-400">Sin descripción disponible.</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </BaseLayout>
    );
}
