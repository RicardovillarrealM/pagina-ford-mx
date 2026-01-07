import { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import BaseLayout from '@/Layouts/BaseLayout';
import ProductGallery from '@/Components/ProductGallery';
import '../../css/Hamburger.css';
import { useVehicle } from '@/Contexts/VehicleContext';
import { useCart } from '@/Contexts/CartContext';
import { Car, ShoppingCart } from 'lucide-react';
import StarRating from '@/Components/StarRating';
import ReviewModal from '@/Components/ReviewModal';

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
    average_rating?: number;
    reviews_count?: number;
    reviews?: any[];
    can_review?: boolean;
    user_review?: any;
    related_pedido_id?: number | null;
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
        marca: 'Motorcraft',
        average_rating: 4.5,
        reviews_count: 12,
        reviews: []
    }
];

// product: { nombre, partNumber, price, images: string[], descripcion, compatibilidad, atributos }
export default function Seleccion_de_producto({ product, auth }: { product: any, auth: any }) {
    const { vehicle } = useVehicle();
    const { addToCart } = useCart();
    const [productIndex, setProductIndex] = useState(0);
    const [quantity, setQuantity] = useState(1);
    const [reviewModalOpen, setReviewModalOpen] = useState(false);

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
            average_rating: product.average_rating ?? 0,
            reviews_count: product.reviews_count ?? 0,
            reviews: product.reviews ?? [],
            can_review: product.can_review ?? false,
            user_review: product.user_review ?? null,
            related_pedido_id: product.related_pedido_id ?? null,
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
                                <div
                                    className="prose-content [&>ul]:list-disc [&>ul]:ml-5 [&>ol]:list-decimal [&>ol]:ml-5 [&>h1]:text-xl [&>h1]:font-bold [&>h2]:text-lg [&>h2]:font-bold [&>p]:mb-2 [&>strong]:font-bold [&>em]:italic"
                                    dangerouslySetInnerHTML={{ __html: displayProduct.description }}
                                />
                            ) : (
                                <p className="italic text-gray-400">Sin descripción disponible.</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* SECCIÓN DE RESEÑAS */}
            <div className="mt-16 border-t border-gray-200 pt-10">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xl font-bold text-[#060357] flex items-center gap-2">
                        Opiniones del Producto
                        {(displayProduct.reviews_count ?? 0) > 0 && (
                            <span className="text-sm font-normal text-gray-500">({displayProduct.reviews_count ?? 0} opiniones)</span>
                        )}
                    </h3>

                    {displayProduct.can_review && (
                        <button
                            onClick={() => {
                                // Need to find a valid pedidoId for this product. 
                                // Since we verified backend side, we might just pass 0 or handle it in backend differently?
                                // Actually ReviewModal needs pedidoId. 
                                // Ideally the backend should pass a valid pedido_id for the user interaction.
                                // Quick fix: Backend passes it, or we find it.
                                // For now, let's assume we need to fetch it or pass it from controller.
                                // REVISIT: Controller didn't pass specific pedido_id, just verified 'exists'.
                                // Let's auto-fix controller to pass 'related_pedido_id'.
                                setReviewModalOpen(true);
                            }}
                            className="bg-[#060357] text-white px-4 py-2 rounded-lg font-bold text-sm hover:opacity-90 transition-opacity"
                        >
                            {displayProduct.user_review ? 'Editar mi Opinión' : 'Escribir una Opinión'}
                        </button>
                    )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {/* Summary */}
                    <div className="bg-gray-50 rounded-xl p-6 h-fit text-center">
                        <div className="text-5xl font-black text-[#060357] mb-2">{Number(displayProduct.average_rating || 0).toFixed(1)}</div>
                        <div className="flex justify-center mb-2">
                            <StarRating rating={Math.round(displayProduct.average_rating || 0)} size={6} />
                        </div>
                        <p className="text-sm text-gray-500">Promedio de calificación</p>
                    </div>

                    {/* Reviews List */}
                    <div className="md:col-span-2 space-y-6">
                        {displayProduct.reviews && displayProduct.reviews.length > 0 ? (
                            displayProduct.reviews.map((review: any) => (
                                <div key={review.id} className="border-b border-gray-100 pb-6 last:border-0">
                                    <div className="flex justify-between items-start mb-2">
                                        <div className="font-bold text-gray-900">{review.user_name}</div>
                                        <div className="text-xs text-gray-400">{review.date}</div>
                                    </div>
                                    <div className="mb-2">
                                        <StarRating rating={review.rating} size={4} />
                                    </div>
                                    {review.comment && (
                                        <p className="text-gray-600 text-sm leading-relaxed mb-3">{review.comment}</p>
                                    )}
                                    {review.images && review.images.length > 0 && (
                                        <div className="flex gap-2 overflow-x-auto pb-2">
                                            {review.images.map((img: string, idx: number) => (
                                                <a key={idx} href={`/storage/${img}`} target="_blank" rel="noopener noreferrer" className="flex-shrink-0 block w-20 h-20 rounded-lg overflow-hidden border border-gray-200">
                                                    <img src={`/storage/${img}`} alt="Review photo" className="w-full h-full object-cover" />
                                                </a>
                                            ))}
                                        </div>
                                    )}

                                    {/* Delete Button (Only for owner) */}
                                    {auth.user && auth.user.name === review.user_name && (
                                        <div className="mt-2 flex justify-end">
                                            <button
                                                onClick={() => {
                                                    if (confirm('¿Estás seguro de que quieres eliminar tu reseña?')) {
                                                        router.delete(route('reviews.destroy', review.id), {
                                                            preserveScroll: true,
                                                        });
                                                    }
                                                }}
                                                className="text-xs text-red-500 hover:text-red-700 font-bold hover:underline transition-colors"
                                            >
                                                Eliminar Reseña
                                            </button>
                                        </div>
                                    )}
                                </div>
                            ))
                        ) : (
                            <div className="text-center py-12 bg-gray-50 rounded-xl border border-dashed border-gray-300">
                                <p className="text-gray-500 italic">Aún no hay opiniones para este producto.</p>
                                <p className="text-sm text-gray-400 mt-1">¡Sé el primero en comprar y calificar!</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
            {/* Review Modal */}
            {displayProduct.related_pedido_id && (
                <ReviewModal
                    isOpen={reviewModalOpen}
                    onClose={() => setReviewModalOpen(false)}
                    product={{
                        producto_id: product.producto_id,
                        nombre: displayProduct.name,
                        imagen_url: (typeof images[0] === 'string' && images[0].startsWith('/storage/')) ? images[0].replace('/storage/', '') : images[0] // Quick fix path logic
                    }}
                    pedidoId={displayProduct.related_pedido_id}
                    initialReview={displayProduct.user_review}
                />
            )}
        </BaseLayout>
    );
}
