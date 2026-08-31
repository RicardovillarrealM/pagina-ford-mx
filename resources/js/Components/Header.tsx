import { Link } from '@inertiajs/react';
import React, { useState } from 'react';
import logoFord from '../../assets/images/logoFord.jpg';
import logoMotorcraft from '../../assets/images/logoMotorcraft.jpeg';
import IconoHamburger from './IconoHamburger';
import UserMenu from './UserMenu';
import { useCart } from "@/Contexts/CartContext";
import { useWishlist } from "@/Contexts/WishListContext";
import { useVehicle } from '@/Contexts/VehicleContext';
import SearchBar from './SearchBar';
import { Heart, ShoppingCart, ChevronDown, Sparkles } from 'lucide-react';
import MapIcon from '@mui/icons-material/Map';
import VehicleModal from './VehicleModal';

type Props = {
    title?: string;
    children?: React.ReactNode;
};

export default function Header({ title, children }: Props) {
    const { vehicle } = useVehicle();
    const [isVehicleModalOpen, setIsVehicleModalOpen] = useState(false);

    React.useEffect(() => {
        const handleOpen = () => setIsVehicleModalOpen(true);
        window.addEventListener('open-vehicle-modal', handleOpen);
        return () => window.removeEventListener('open-vehicle-modal', handleOpen);
    }, []);

    const cartCtx: any = useCart();
    const wishlistCtx: any = useWishlist();

    const cartItems = cartCtx?.cartItems ?? cartCtx?.items ?? [];
    const wishlistItems = wishlistCtx?.wishlistItems ?? wishlistCtx?.items ?? [];

    const cartTotal = cartCtx?.totalPrice 
        ? `$${parseFloat(cartCtx.totalPrice).toLocaleString('es-MX', { minimumFractionDigits: 2 })}` 
        : '$0.00';

    return (
        <header className="w-full bg-white shadow-sm box-border relative z-40">
            {/* 1. BARRA SUPERIOR DE ANUNCIOS Y UBICACIÓN */}
            <div className="bg-[#060357] text-white py-1.5 px-3 sm:px-6 w-full box-border border-b border-blue-900/40">
                <div className="max-w-7xl mx-auto flex items-center justify-between gap-4 text-[11px] sm:text-xs">
                    {/* Izquierda: Distribuidor oficial */}
                    <div className="flex items-center gap-2 text-blue-100">
                        <span className="inline-block w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
                        <span className="font-semibold tracking-wide truncate">
                            Distribuidor Autorizado Ford Zapata Pachuca
                        </span>
                    </div>

                    {/* Centro: Beneficio clave (visible en desktop) */}
                    <div className="hidden md:flex items-center gap-2 text-blue-200 text-[11px]">
                        <span className="bg-blue-900/60 px-2 py-0.5 rounded text-white font-medium">
                            🚚 Envíos a todo México
                        </span>
                        <span>•</span>
                        <span>Refacciones 100% Genuinas Ford & Motorcraft</span>
                    </div>

                    {/* Derecha: Ubicación Maps */}
                    <a 
                        href="https://www.google.com.mx/maps/place/Ford+Zapata+Pachuca/@20.0775706,-98.7780583,15z/data=!4m6!3m5!1s0x85d1a0e90aeef109:0xa374cd507f73452!8m2!3d20.0810678!4d-98.7733602!16s%2Fg%2F1td8zgcx?entry=ttu&g_ep=EgoyMDI1MTIwOS4wIKXMDSoASAFQAw%3D%3D" 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-blue-100 hover:text-white transition-colors flex items-center gap-1 truncate hover:underline flex-shrink-0 ml-auto md:ml-0"
                        title="Ver ubicación en Google Maps"
                    >
                        <MapIcon style={{ fontSize: '13px' }} className="flex-shrink-0 text-blue-300" />
                        <span className="truncate">Blvd. Felipe Ángeles 2307, Pachuca</span>
                    </a>
                </div>
            </div>

            {/* 2. HEADER PRINCIPAL (DESKTOP & LAPTOP >= 1024px) */}
            <div className="max-w-7xl mx-auto px-4 py-3 hidden lg:flex items-center justify-between gap-5 box-border">
                {/* Logos Oficiales (Ford Zapata + Motorcraft) */}
                <div className="flex items-center gap-3 flex-shrink-0">
                    <Link href="/" className="flex items-center group transition-transform hover:opacity-95">
                        <img
                            src={logoFord}
                            alt="Ford Zapata"
                            className="h-10 w-auto object-contain"
                        />
                    </Link>

                    <div className="h-7 w-[1px] bg-gray-200" />

                    <Link href="/categoria/motorcraft" className="flex items-center hover:opacity-90 transition-opacity">
                        <img
                            src={logoMotorcraft}
                            alt="Motorcraft"
                            className="h-8 w-auto object-contain"
                        />
                    </Link>
                </div>

                {/* Barra de Búsqueda Central Amplia */}
                <div className="flex-1 max-w-xl xl:max-w-2xl min-w-0">
                    <SearchBar />
                </div>

                {/* Acciones y Widgets (Mi Vehículo, Favoritos, Carrito, Usuario) */}
                <div className="flex items-center gap-3 flex-shrink-0">
                    {/* Widget Selector de Vehículo */}
                    <button
                        onClick={() => setIsVehicleModalOpen(true)}
                        className={`flex items-center gap-2.5 px-3 py-2 rounded-xl transition-all cursor-pointer border text-left flex-shrink-0 group ${
                            vehicle 
                                ? 'bg-blue-50/90 hover:bg-blue-100/80 border-blue-200 text-[#060357]' 
                                : 'bg-gray-50 hover:bg-gray-100 border-gray-200 hover:border-gray-300 text-gray-800'
                        }`}
                        title="Seleccionar vehículo para verificar compatibilidad de refacciones"
                    >
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors ${
                            vehicle ? 'bg-[#060357] text-white' : 'bg-gray-200 text-gray-700 group-hover:bg-[#060357] group-hover:text-white'
                        }`}>
                            <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.5 16c-.83 0-1.5-.67-1.5-1.5S5.67 13 6.5 13s1.5.67 1.5 1.5S7.33 16 6.5 16zm11 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM5 11l1.5-4.5h11L19 11H5z" />
                            </svg>
                        </div>
                        <div className="flex flex-col min-w-0 max-w-[120px] xl:max-w-[150px]">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500 leading-none">
                                {vehicle ? 'Mi Auto' : 'Compatibilidad'}
                            </span>
                            <span className="font-bold text-xs text-[#060357] truncate mt-0.5">
                                {vehicle ? `${vehicle.year} ${vehicle.model}` : 'Elegir Auto ▾'}
                            </span>
                        </div>
                    </button>

                    {/* Favoritos */}
                    <Link 
                        href="/favoritos" 
                        className="p-2.5 rounded-xl hover:bg-gray-100 text-[#060357] relative transition-colors group"
                        title="Ver Mis Favoritos"
                    >
                        <Heart className="w-5 h-5 group-hover:scale-110 transition-transform" />
                        {wishlistItems.length > 0 && (
                            <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center shadow-md">
                                {wishlistItems.length}
                            </span>
                        )}
                    </Link>

                    {/* Carrito */}
                    <Link 
                        href="/carrito" 
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-gray-50 hover:bg-blue-50/80 border border-gray-200 hover:border-blue-200 text-[#060357] relative transition-all group shadow-sm"
                        title="Ver Carrito de Compras"
                    >
                        <div className="relative">
                            <ShoppingCart className="w-5 h-5 group-hover:scale-110 transition-transform" />
                            {cartItems.length > 0 && (
                                <span className="absolute -top-2 -right-2.5 min-w-[18px] h-[18px] px-1 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center shadow-md">
                                    {cartItems.length}
                                </span>
                            )}
                        </div>
                        <div className="hidden xl:flex flex-col text-left">
                            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider leading-none">Carrito</span>
                            <span className="font-extrabold text-xs text-[#060357] leading-tight mt-0.5">
                                {cartTotal}
                            </span>
                        </div>
                    </Link>

                    {/* Menú de Usuario / Iniciar Sesión */}
                    <UserMenu />
                </div>
            </div>

            {/* 3. BARRA DE NAVEGACIÓN Y CATEGORÍAS (DESKTOP >= 1024px) */}
            <div className="border-t border-gray-100 bg-gray-50/80 hidden lg:block">
                <div className="max-w-7xl mx-auto px-4 py-2 flex items-center justify-between gap-4 text-xs font-medium text-gray-700">
                    {/* Botón Todas las Categorías + Enlaces Directos */}
                    <div className="flex items-center gap-4 flex-wrap">
                        <IconoHamburger 
                            customTrigger={(toggle) => (
                                <button 
                                    onClick={toggle}
                                    className="flex items-center gap-2 px-3 py-1.5 bg-[#060357] hover:bg-blue-900 text-white rounded-lg font-bold text-xs transition-colors shadow-sm tracking-wide cursor-pointer"
                                >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 6h16M4 12h16M4 18h16" />
                                    </svg>
                                    <span>Todas las Categorías</span>
                                    <ChevronDown size={14} className="opacity-80" />
                                </button>
                            )}
                        />

                        <div className="h-4 w-[1px] bg-gray-300 mx-1" />

                        <Link href="/categoria/todos" className="hover:text-[#060357] font-semibold transition-colors py-1">
                            Catálogo Completo
                        </Link>
                        <Link href="/categoria/aceites" className="hover:text-[#060357] transition-colors py-1">
                            Aceites & Fluidos
                        </Link>
                        <Link href="/categoria/baterias" className="hover:text-[#060357] transition-colors py-1">
                            Baterías
                        </Link>
                        <Link href="/categoria/filtros" className="hover:text-[#060357] transition-colors py-1">
                            Filtros
                        </Link>
                        <Link href="/categoria/balatas" className="hover:text-[#060357] transition-colors py-1">
                            Balatas & Frenos
                        </Link>
                        <Link href="/categoria/amortiguadores" className="hover:text-[#060357] transition-colors py-1">
                            Amortiguadores
                        </Link>
                        <Link href="/categoria/motorcraft" className="text-red-600 hover:text-red-700 font-bold transition-colors py-1 flex items-center gap-1">
                            <Sparkles size={13} />
                            <span>Motorcraft Oficial</span>
                        </Link>
                    </div>

                    {/* Enlaces de Servicio y Soporte */}
                    <div className="flex items-center gap-4 text-gray-600 flex-shrink-0">
                        <Link href="/envios-y-devoluciones" className="hover:text-[#060357] transition-colors">
                            Envíos & Devoluciones
                        </Link>
                        <Link href="/aviso-facturacion" className="hover:text-[#060357] transition-colors">
                            Facturación
                        </Link>
                        <Link href="/contactanos" className="hover:text-[#060357] transition-colors font-semibold text-[#060357]">
                            Soporte & Ayuda
                        </Link>
                    </div>
                </div>
            </div>

            {/* 4. VISTA MÓVIL Y TABLET (< 1024px) */}
            <div className="lg:hidden flex flex-col gap-2 px-3 py-2.5 box-border">
                {/* FILA 1: Menú + Logos + Acciones Rápidas */}
                <div className="flex items-center justify-between w-full gap-2 box-border">
                    {/* Menú y Logos */}
                    <div className="flex items-center gap-1 min-w-0">
                        <IconoHamburger />
                        
                        <Link href="/" className="flex items-center min-w-0">
                            <img
                                src={logoFord}
                                alt="Ford Zapata"
                                className="h-7 sm:h-8 w-auto object-contain flex-shrink-0"
                            />
                        </Link>

                        <div className="hidden sm:block h-5 w-[1px] bg-gray-200 mx-1" />

                        <Link href="/categoria/motorcraft" className="hidden sm:block">
                            <img
                                src={logoMotorcraft}
                                alt="Motorcraft"
                                className="h-6 w-auto object-contain"
                            />
                        </Link>
                    </div>

                    {/* Acciones: Favoritos, Carrito, Usuario */}
                    <div className="flex items-center gap-1 flex-shrink-0">
                        <Link 
                            href="/favoritos" 
                            className="p-2 rounded-lg hover:bg-gray-100 text-[#060357] relative"
                            aria-label="Favoritos"
                        >
                            <Heart className="w-5 h-5" />
                            {wishlistItems.length > 0 && (
                                <span className="absolute top-0.5 right-0.5 min-w-[16px] h-4 px-1 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center shadow-sm">
                                    {wishlistItems.length}
                                </span>
                            )}
                        </Link>

                        <Link 
                            href="/carrito" 
                            className="p-2 rounded-lg hover:bg-gray-100 text-[#060357] relative"
                            aria-label="Carrito"
                        >
                            <ShoppingCart className="w-5 h-5" />
                            {cartItems.length > 0 && (
                                <span className="absolute top-0.5 right-0.5 min-w-[16px] h-4 px-1 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center shadow-sm">
                                    {cartItems.length}
                                </span>
                            )}
                        </Link>

                        <UserMenu />
                    </div>
                </div>

                {/* FILA 2: Buscador a 100% de ancho */}
                <div className="w-full box-border">
                    <SearchBar />
                </div>

                {/* FILA 3: Barra de selección de Vehículo */}
                <button
                    onClick={() => setIsVehicleModalOpen(true)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs transition-all cursor-pointer border ${
                        vehicle 
                            ? 'bg-blue-50/90 border-blue-200 text-[#060357] shadow-sm' 
                            : 'bg-gray-50 hover:bg-gray-100 border-gray-200 text-gray-700'
                    }`}
                >
                    <div className="flex items-center gap-2 truncate min-w-0">
                        <div className={`p-1 rounded-md ${vehicle ? 'bg-[#060357] text-white' : 'bg-gray-200 text-gray-600'}`}>
                            <svg className="h-3.5 w-3.5" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.5 16c-.83 0-1.5-.67-1.5-1.5S5.67 13 6.5 13s1.5.67 1.5 1.5S7.33 16 6.5 16zm11 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM5 11l1.5-4.5h11L19 11H5z" />
                            </svg>
                        </div>
                        <span className="truncate text-left">
                            {vehicle ? (
                                <>
                                    <strong className="font-bold text-[#060357]">Mi Auto:</strong> {vehicle.year} {vehicle.model} {vehicle.version || ''}
                                </>
                            ) : (
                                'Selecciona tu vehículo para comprobar compatibilidad'
                            )}
                        </span>
                    </div>
                    <span className="text-[11px] font-bold text-[#060357] underline ml-2 flex-shrink-0">
                        {vehicle ? 'Cambiar' : 'Elegir ▾'}
                    </span>
                </button>

                {/* FILA 4: Categorías Rápidas en Chips Horizontales */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 text-xs text-gray-700 no-scrollbar">
                    <Link 
                        href="/categoria/todos" 
                        className="px-2.5 py-1 bg-gray-100 hover:bg-[#060357] hover:text-white rounded-lg whitespace-nowrap transition-colors flex-shrink-0 font-bold text-[#060357]"
                    >
                        Catálogo
                    </Link>
                    <Link 
                        href="/categoria/motorcraft" 
                        className="px-2.5 py-1 bg-red-50 text-red-700 border border-red-200 hover:bg-red-600 hover:text-white rounded-lg whitespace-nowrap transition-colors flex-shrink-0 font-bold"
                    >
                        Motorcraft
                    </Link>
                    <Link 
                        href="/categoria/aceites" 
                        className="px-2.5 py-1 bg-gray-100 hover:bg-gray-200 rounded-lg whitespace-nowrap transition-colors flex-shrink-0"
                    >
                        Aceites
                    </Link>
                    <Link 
                        href="/categoria/baterias" 
                        className="px-2.5 py-1 bg-gray-100 hover:bg-gray-200 rounded-lg whitespace-nowrap transition-colors flex-shrink-0"
                    >
                        Baterías
                    </Link>
                    <Link 
                        href="/categoria/filtros" 
                        className="px-2.5 py-1 bg-gray-100 hover:bg-gray-200 rounded-lg whitespace-nowrap transition-colors flex-shrink-0"
                    >
                        Filtros
                    </Link>
                    <Link 
                        href="/categoria/balatas" 
                        className="px-2.5 py-1 bg-gray-100 hover:bg-gray-200 rounded-lg whitespace-nowrap transition-colors flex-shrink-0"
                    >
                        Balatas
                    </Link>
                    <Link 
                        href="/categoria/amortiguadores" 
                        className="px-2.5 py-1 bg-gray-100 hover:bg-gray-200 rounded-lg whitespace-nowrap transition-colors flex-shrink-0"
                    >
                        Amortiguadores
                    </Link>
                </div>
            </div>

            {/* Modal de Vehículo */}
            <VehicleModal isOpen={isVehicleModalOpen} onClose={() => setIsVehicleModalOpen(false)} />
        </header>
    );
}