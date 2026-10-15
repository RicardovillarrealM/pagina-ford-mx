import { useState, useEffect } from 'react';
import { Head, router } from '@inertiajs/react';
import BaseLayout from '@/Layouts/BaseLayout';
import ProductGallery from '@/Components/ProductGallery';
import '../../css/Hamburger.css';
import { useVehicle } from '@/Contexts/VehicleContext';
import { useCart } from '@/Contexts/CartContext';
import { Car, ShoppingCart } from 'lucide-react';
import StarRating from '@/Components/StarRating';
import ReviewModal from '@/Components/ReviewModal';
import Modal from '@/Components/Modal';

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
    status?: 'active' | 'paused' | 'inactive';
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
    const [compatibilityModalOpen, setCompatibilityModalOpen] = useState(false);

    // Pagination state for compatibility list
    const [currentPage, setCurrentPage] = useState(1);
    const ITEMS_PER_PAGE = 20;

    // Reset pagination when modal opens
    useEffect(() => {
        if (compatibilityModalOpen) {
            setCurrentPage(1);
        }
    }, [compatibilityModalOpen]);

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
        // Normalizar vehículo del usuario
        const userBrand = (vehicle.brand || '').toLowerCase().trim();
        const userModel = (vehicle.model || '').toLowerCase().trim();
        const userVersion = (vehicle.version || '').toLowerCase().trim();
        const userYear = String(vehicle.year).trim();

        // 1. Si no hay lista, estado desconocido/universal
        if (!displayProduct.compatibilidad || displayProduct.compatibilidad.length === 0) {
            compatibilityStatus = 'unknown';
        } else {
            // 2. Revisar si hay un match
            const isCompatible = displayProduct.compatibilidad.some((c: any) => {
                // Manejar legacy strings
                if (typeof c === 'string') {
                    return c.toLowerCase().includes(userModel);
                }

                // 1. Match Marca
                const itemBrand = (c.marca || '').toLowerCase().trim();
                const isUniversalBrand = !itemBrand || itemBrand === 'todos' || itemBrand === 'todas';
                if (!isUniversalBrand && itemBrand !== userBrand) {
                    return false;
                }

                // 2. Match Modelo
                const itemModel = (c.modelo || '').toLowerCase().trim();
                const isUniversalModel = !itemModel || itemModel === 'todos' || itemModel === 'todas';
                if (!isUniversalModel) {
                    const cleanItemModel = itemModel.replace(/[-\s_]/g, '');
                    const cleanUserModel = userModel.replace(/[-\s_]/g, '');
                    const modelMatches = cleanItemModel === cleanUserModel ||
                                         cleanItemModel.includes(cleanUserModel) ||
                                         cleanUserModel.includes(cleanItemModel);
                    if (!modelMatches) return false;
                }

                // 3. Match Año
                let matchYear = false;
                if (Array.isArray(c.anios) && c.anios.length > 0) {
                    matchYear = c.anios.some((y: any) => String(y).trim() === userYear);
                } else if (c.ano) {
                    matchYear = String(c.ano).trim() === userYear;
                } else {
                    matchYear = true;
                }
                if (!matchYear) return false;

                // 4. Match Versión / Motor
                const itemVersion = (c.version || '').toLowerCase().trim();
                const isUniversalVersion = !itemVersion || itemVersion === 'todos' || itemVersion === 'todas';

                const userHasSpecificVersion = userVersion && 
                                               userVersion !== 'todas' && 
                                               userVersion !== 'todas las versiones' && 
                                               userVersion !== 'estandar' && 
                                               userVersion !== 'estándar';

                if (userHasSpecificVersion && !isUniversalVersion) {
                    const cleanItemVer = itemVersion.replace(/[-\s_]/g, '');
                    const cleanUserVer = userVersion.replace(/[-\s_]/g, '');
                    const versionMatches = cleanItemVer.includes(cleanUserVer) || cleanUserVer.includes(cleanItemVer);
                    if (!versionMatches) return false;
                }

                return true;
            });

            compatibilityStatus = isCompatible ? 'compatible' : 'incompatible';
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

    const totalPages = displayProduct.compatibilidad ? Math.ceil(displayProduct.compatibilidad.length / ITEMS_PER_PAGE) : 0;
    const paginatedItems = displayProduct.compatibilidad ? displayProduct.compatibilidad.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE) : [];

    return (
        <BaseLayout>
            <Head title={displayProduct.name || 'Producto'} />

            <div className={`border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 transition-colors duration-300`}>
                <div className="max-w-[1233px] mx-auto px-4 py-4">
                    {vehicle ? (
                        <div className="mt-4">
                            {compatibilityStatus === 'incompatible' ? (
                                // INCOMPATIBLE STATE
                                <div className="flex flex-col md:flex-row items-center justify-between gap-4 p-5 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800 shadow-sm">
                                    <div className="flex items-center gap-4">
                                        <div className="flex-shrink-0 w-12 h-12 bg-red-100 dark:bg-red-800 rounded-full flex items-center justify-center border border-red-200 dark:border-red-700">
                                            <svg className="w-6 h-6 text-red-600 dark:text-red-200" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                            </svg>
                                        </div>
                                        <div>
                                            <h3 className="text-red-900 dark:text-red-200 font-bold text-lg">No es compatible</h3>
                                            <p className="text-red-700 dark:text-red-300 text-sm mt-0.5">
                                                Este producto <strong className="font-extrabold">NO</strong> se ajusta a tu <span className="font-semibold">{vehicle.year} {vehicle.brand} {vehicle.model}</span>.
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
                                        <button
                                            onClick={() => setCompatibilityModalOpen(true)}
                                            className="px-5 py-2.5 bg-white dark:bg-gray-800 border border-red-200 dark:border-red-700 text-red-700 dark:text-red-300 font-semibold rounded-lg hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors text-sm text-center shadow-sm"
                                        >
                                            Ver lista de compatibilidad
                                        </button>
                                        <button
                                            onClick={() => window.dispatchEvent(new Event('open-vehicle-modal'))}
                                            className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg transition-colors text-sm shadow-sm"
                                        >
                                            Cambiar vehículo
                                        </button>
                                    </div>
                                </div>
                            ) : compatibilityStatus === 'compatible' ? (
                                // COMPATIBLE STATE
                                <div className="flex flex-col md:flex-row items-center justify-between gap-4 p-5 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-100 dark:border-emerald-800 shadow-sm">
                                    <div className="flex items-center gap-4">
                                        <div className="flex-shrink-0 w-12 h-12 bg-emerald-100 dark:bg-emerald-800/50 rounded-full flex items-center justify-center border border-emerald-200 dark:border-emerald-700">
                                            <svg className="w-6 h-6 text-emerald-600 dark:text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
                                            </svg>
                                        </div>
                                        <div>
                                            <h3 className="text-emerald-900 dark:text-emerald-200 font-bold text-lg">Es compatible</h3>
                                            <p className="text-emerald-700 dark:text-emerald-300 text-sm mt-0.5">
                                                Este producto <strong className="font-extrabold">SÍ</strong> se ajusta a tu <span className="font-semibold">{vehicle.year} {vehicle.brand} {vehicle.model}</span>.
                                            </p>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => window.dispatchEvent(new Event('open-vehicle-modal'))}
                                        className="w-full md:w-auto px-5 py-2.5 bg-white dark:bg-gray-800 border border-emerald-200 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300 font-semibold rounded-lg hover:bg-emerald-50 dark:hover:bg-emerald-900/30 transition-colors text-sm shadow-sm"
                                    >
                                        Cambiar vehículo
                                    </button>
                                </div>
                            ) : (
                                // UNKNOWN / UNIVERSAL STATE
                                <div className="flex flex-col md:flex-row items-center justify-between gap-4 p-5 rounded-xl bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800 shadow-sm">
                                    <div className="flex items-center gap-4">
                                        <div className="flex-shrink-0 w-12 h-12 bg-blue-100 dark:bg-blue-800 rounded-full flex items-center justify-center border border-blue-200 dark:border-blue-700">
                                            <span className="text-2xl">ℹ️</span>
                                        </div>
                                        <div>
                                            <h3 className="text-blue-900 dark:text-blue-200 font-bold text-lg">Compatibilidad Universal</h3>
                                            <p className="text-blue-700 dark:text-blue-300 text-sm mt-0.5">
                                                No especifica vehículos. Puede ser universal o requerir verificación técnica.
                                            </p>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => window.dispatchEvent(new Event('open-vehicle-modal'))}
                                        className="w-full md:w-auto px-5 py-2.5 bg-white dark:bg-gray-800 border border-blue-200 dark:border-blue-700 text-blue-700 dark:text-blue-300 font-semibold rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors text-sm shadow-sm"
                                    >
                                        Cambiar vehículo
                                    </button>
                                </div>
                            )}
                        </div>
                    ) : (
                        // NO VEHICLE SELECTED STATE
                        <div className="mt-4 p-5 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
                            <div className="flex items-center gap-4">
                                <div className="flex-shrink-0 w-12 h-12 bg-white dark:bg-gray-700 rounded-full flex items-center justify-center border border-gray-200 dark:border-gray-600 shadow-sm">
                                    <Car className="w-6 h-6 text-gray-400 dark:text-gray-300" />
                                </div>
                                <div>
                                    <h3 className="text-gray-900 dark:text-white font-bold text-lg">Verificar compatibilidad</h3>
                                    <p className="text-gray-600 dark:text-gray-400 text-sm mt-0.5">
                                        Selecciona tu vehículo para asegurar que esta pieza es la correcta.
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={() => window.dispatchEvent(new Event('open-vehicle-modal'))}
                                className="w-full md:w-auto px-6 py-2.5 bg-[#DF0A22] dark:bg-blue-600 text-white font-semibold rounded-lg hover:opacity-90 transition-opacity text-sm shadow-md"
                            >
                                Seleccionar vehículo
                            </button>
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
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{displayProduct.name}</h2>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">No. de parte: {displayProduct.partNumber}</p>

                        {displayProduct.marca && (
                            <div className={`mt-2 text-sm font-bold ${displayProduct.marca === 'Ford' ? 'text-[#DF0A22] dark:text-blue-400' : 'text-red-600 dark:text-red-400'}`}>
                                <span className="mr-1 text-gray-700 dark:text-gray-300">Marca:</span>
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
                                        return <span className="inline-block text-sm text-gray-500 dark:text-gray-400">En stock: {s.toLocaleString('en-US')}</span>;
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
                        <div className="text-2xl font-bold text-[#DF0A22] dark:text-white">{Number.isFinite(Number(displayProduct.price)) ? '$' + Number(displayProduct.price).toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '-'}</div>

                        <div className="flex items-center gap-2 text-gray-900 dark:text-gray-100">
                            <button
                                className="w-8 h-8 flex items-center justify-center rounded border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                                onClick={() => changeQuantity(-1)}
                                aria-label="Disminuir cantidad"
                            >
                                −
                            </button>
                            <div className="w-10 text-center font-medium">{quantity}</div>
                            <button
                                className="w-8 h-8 flex items-center justify-center rounded border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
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
                    <div className="bg-blue-50 dark:bg-blue-900/20 border-l-4 border-blue-600 p-4 rounded-r-lg flex items-center gap-4 shadow-sm w-full">
                        <div className="p-2 bg-blue-100 dark:bg-blue-800 rounded-full flex-shrink-0">
                            <span className="text-xl">💬</span>
                        </div>
                        <div className="flex-1">
                            <h3 className="text-blue-900 dark:text-blue-200 font-bold text-sm">¿Te interesa este producto?</h3>
                            <p className="text-blue-700 dark:text-blue-300 text-sm mt-1">
                                Aunque está agotado, podemos conseguirlo. Contacta a nuestro <strong>Gerente de Refacciones</strong> o <strong>Asesor de Ventas</strong> mediante el chat de WhatsApp (esquina inferior derecha) para consultar opciones.
                            </p>
                        </div>
                    </div>
                )}

                {displayProduct.status === 'paused' ? (
                    <div className="bg-orange-100 dark:bg-orange-900/20 border-l-4 border-orange-500 text-orange-700 dark:text-orange-300 p-4 w-full rounded shadow-sm flex items-center gap-3">
                        <div className="bg-orange-200 dark:bg-orange-800 p-2 rounded-full flex-shrink-0">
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
                            ? 'bg-gray-300 dark:bg-gray-700 text-gray-500 dark:text-gray-400 cursor-not-allowed'
                            : 'bg-[#DF0A22] dark:bg-blue-600 text-white hover:opacity-95'
                            }`}
                        aria-label={typeof displayProduct.stock !== 'undefined' && displayProduct.stock !== null && Number(displayProduct.stock) <= 0 ? "Producto agotado" : "Agregar al carrito"}
                    >
                        <ShoppingCart className={`w-5 h-5 ${typeof displayProduct.stock !== 'undefined' && displayProduct.stock !== null && Number(displayProduct.stock) <= 0 ? 'text-gray-500 dark:text-gray-400' : 'text-white'}`} />
                        <span className="font-semibold">{typeof displayProduct.stock !== 'undefined' && displayProduct.stock !== null && Number(displayProduct.stock) <= 0 ? 'Agotado' : 'Agregar al carrito'}</span>
                    </button>
                )}
            </div>

            <div className="w-full h-[1px] bg-gray-200 dark:bg-gray-700 mt-8"></div>

            <div className="mt-8">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
                    {/* COLUMNA IZQUIERDA: ESPECIFICACIONES (Compacta) */}
                    <div>
                        <h3 className="text-sm font-bold text-gray-900 dark:text-white uppercase mb-4 tracking-wide border-b border-gray-200 dark:border-gray-700 pb-2">
                            Especificaciones del producto
                        </h3>
                        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
                            <table className="w-full">
                                <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                                    {displayProduct.atributos && displayProduct.atributos.length > 0 ? (
                                        displayProduct.atributos.map((a: any, idx: number) => {
                                            const [atributoNombre, ...atributoValorParts] =
                                                (typeof a === 'string' ? a : (a.valor ?? '')).split(':');
                                            const atributoValor = atributoValorParts.join(':').trim();

                                            return (
                                                <tr key={`attr-${idx}`} className={idx % 2 === 0 ? 'bg-gray-50 dark:bg-gray-900/50' : 'bg-white dark:bg-gray-800'}>
                                                    <td className="px-4 py-2 text-xs text-gray-700 dark:text-gray-300 font-bold w-1/3 uppercase text-center">
                                                        {a.nombre ?? atributoNombre?.trim() ?? 'Atributo'}
                                                    </td>
                                                    <td className="px-4 py-2 text-xs text-gray-900 dark:text-gray-100 font-semibold text-center">
                                                        {a.valor ? atributoValor || a.valor : atributoValor || 'N/A'}
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    ) : (
                                        <tr>
                                            <td colSpan={2} className="px-6 py-8 text-xs text-gray-500 dark:text-gray-400 text-center italic">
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
                        <h3 className="text-sm font-bold text-gray-900 dark:text-white uppercase mb-4 tracking-wide border-b border-gray-200 dark:border-gray-700 pb-2">
                            Descripción del producto:
                        </h3>
                        <div className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed text-justify break-words space-y-4">
                            {displayProduct.description ? (
                                <div
                                    className="prose-content [&>ul]:list-disc [&>ul]:ml-5 [&>ol]:list-decimal [&>ol]:ml-5 [&>h1]:text-xl [&>h1]:font-bold [&>h1]:text-gray-900 dark:[&>h1]:text-white [&>h2]:text-lg [&>h2]:font-bold [&>h2]:text-gray-900 dark:[&>h2]:text-white [&>p]:mb-2 [&>strong]:font-bold [&>strong]:text-gray-900 dark:[&>strong]:text-white [&>em]:italic"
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
            <div className="mt-16 border-t border-gray-200 dark:border-gray-800 pt-10">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xl font-bold text-[#DF0A22] dark:text-gray-100 flex items-center gap-2">
                        Opiniones del Producto
                        {(displayProduct.reviews_count ?? 0) > 0 && (
                            <span className="text-sm font-normal text-gray-500 dark:text-gray-400">({displayProduct.reviews_count ?? 0} opiniones)</span>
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
                            className="bg-[#DF0A22] text-white px-4 py-2 rounded-lg font-bold text-sm hover:opacity-90 transition-opacity"
                        >
                            {displayProduct.user_review ? 'Editar mi Opinión' : 'Escribir una Opinión'}
                        </button>
                    )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {/* Summary */}
                    <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-6 h-fit text-center transition-colors">
                        <div className="text-5xl font-black text-[#DF0A22] dark:text-blue-400 mb-2">{Number(displayProduct.average_rating || 0).toFixed(1)}</div>
                        <div className="flex justify-center mb-2">
                            <StarRating rating={Math.round(displayProduct.average_rating || 0)} size={6} />
                        </div>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Promedio de calificación</p>
                    </div>

                    {/* Reviews List */}
                    <div className="md:col-span-2 space-y-6">
                        {displayProduct.reviews && displayProduct.reviews.length > 0 ? (
                            displayProduct.reviews.map((review: any) => (
                                <div key={review.id} className="border-b border-gray-100 dark:border-gray-800 pb-6 last:border-0">
                                    <div className="flex justify-between items-start mb-2">
                                        <div className="font-bold text-gray-900 dark:text-gray-100">{review.user_name}</div>
                                        <div className="text-xs text-gray-400">{review.date}</div>
                                    </div>
                                    <div className="mb-2">
                                        <StarRating rating={review.rating} size={4} />
                                    </div>
                                    {review.comment && (
                                        <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed mb-3">{review.comment}</p>
                                    )}
                                    {review.images && review.images.length > 0 && (
                                        <div className="flex gap-2 overflow-x-auto pb-2">
                                            {review.images.map((img: string, idx: number) => (
                                                <a key={idx} href={`/storage/${img}`} target="_blank" rel="noopener noreferrer" className="flex-shrink-0 block w-20 h-20 rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700">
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
                            <div className="text-center py-12 bg-gray-50 dark:bg-gray-800 rounded-xl border border-dashed border-gray-300 dark:border-gray-700 transition-colors">
                                <p className="text-gray-500 dark:text-gray-400 italic">Aún no hay opiniones para este producto.</p>
                                <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">¡Sé el primero en comprar y calificar!</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
            {/* Review Modal */}
            {
                displayProduct.related_pedido_id && (
                    <ReviewModal
                        isOpen={reviewModalOpen}
                        onClose={() => setReviewModalOpen(false)}
                        product={{
                            producto_id: product.producto_id,
                            nombre: displayProduct.name,
                            imagen_url: (typeof images[0] === 'string' && images[0].startsWith('/storage/')) ? images[0].replace('/storage/', '') : images[0]
                        }}
                        pedidoId={displayProduct.related_pedido_id}
                        initialReview={displayProduct.user_review}
                    />
                )
            }

            {/* Compatibility List Modal */}
            <Modal show={compatibilityModalOpen} onClose={() => setCompatibilityModalOpen(false)} maxWidth="lg">
                <div className="p-6 max-h-[80vh] flex flex-col">
                    <div className="flex justify-between items-center mb-4 border-b border-gray-100 pb-2 flex-shrink-0">
                        <h3 className="text-xl font-bold text-[#DF0A22]">Vehículos Compatibles</h3>
                        <div className="flex items-center gap-4">
                            {displayProduct.compatibilidad && displayProduct.compatibilidad.length > 0 && (
                                <span className="text-sm text-gray-500">
                                    Página {currentPage} de {totalPages}
                                </span>
                            )}
                            <button onClick={() => setCompatibilityModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>
                    </div>

                    <div className="overflow-y-auto pr-2 custom-scrollbar flex-1">
                        {displayProduct.compatibilidad && displayProduct.compatibilidad.length > 0 ? (
                            <div className="space-y-3 pb-4">
                                {paginatedItems.map((item: any, idx: number) => {
                                    // Normalize data
                                    let brand = '', model = '', years = '', version = '';

                                    if (typeof item === 'string') {
                                        model = item;
                                        years = 'Todos';
                                    } else {
                                        brand = item.marca || '';
                                        model = item.modelo || '';
                                        version = item.version || 'Todas las versiones';

                                        if (Array.isArray(item.anios)) {
                                            years = item.anios.join(', ');
                                        } else if (item.ano) {
                                            years = String(item.ano);
                                        } else {
                                            years = 'Todos los años';
                                        }
                                    }

                                    return (
                                        <div key={idx} className="bg-gray-50 p-4 rounded-lg border border-gray-200 hover:border-indigo-300 transition-colors">
                                            <div className="flex items-start gap-3">
                                                <div className="mt-1 bg-indigo-100 p-1.5 rounded-full">
                                                    <Car className="w-4 h-4 text-indigo-700" />
                                                </div>
                                                <div>
                                                    <p className="font-bold text-gray-900 text-lg leading-tight">
                                                        {brand && <span className="text-gray-500 text-sm uppercase mr-1">{brand}</span>}
                                                        {model}
                                                    </p>
                                                    <p className="text-gray-600 text-sm font-medium mt-1">
                                                        Años: <span className="text-gray-900">{years}</span>
                                                    </p>
                                                    {version && version.toLowerCase() !== 'todas las versiones' && (
                                                        <p className="text-gray-500 text-xs mt-1 bg-white inline-block px-2 py-0.5 rounded border border-gray-200">
                                                            Versión: {version}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}

                                {totalPages > 1 && (
                                    <div className="flex justify-center items-center gap-2 mt-4 pt-4 border-t border-gray-100">
                                        <button
                                            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                            disabled={currentPage === 1}
                                            className="px-3 py-1 rounded border border-gray-300 text-gray-600 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                                        >
                                            Anterior
                                        </button>

                                        <span className="text-sm text-gray-700 font-medium">
                                            {currentPage}
                                        </span>

                                        <button
                                            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                                            disabled={currentPage === totalPages}
                                            className="px-3 py-1 rounded border border-gray-300 text-gray-600 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                                        >
                                            Siguiente
                                        </button>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="text-center py-8">
                                <div className="bg-blue-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-3">
                                    <span className="text-3xl">ℹ️</span>
                                </div>
                                <h4 className="font-bold text-gray-900">Compatibilidad Universal</h4>
                                <p className="text-sm text-gray-500 mt-1">
                                    Este producto no especifica limitantes de vehículo, por lo que podría ser compatible con la mayoría de los modelos.
                                </p>
                            </div>
                        )}
                    </div>

                    <div className="mt-4 flex justify-end border-t border-gray-100 pt-4 flex-shrink-0">
                        <button
                            onClick={() => setCompatibilityModalOpen(false)}
                            className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg font-semibold hover:bg-gray-200 transition-colors"
                        >
                            Cerrar
                        </button>
                    </div>
                </div>
            </Modal>
        </BaseLayout >
    );
}
