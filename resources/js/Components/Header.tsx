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
import { Heart, ShoppingCart } from 'lucide-react';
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

    return (
        <header className="w-full bg-white shadow-sm box-border relative z-40">
            {/* Barra superior de ubicación */}
            <div className="bg-[#060357] text-white py-1 px-3 sm:px-6 w-full box-border">
                <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 text-[11px] sm:text-xs">
                    <span className="hidden md:inline-block font-medium tracking-wide text-blue-100/90 truncate">
                        Distribuidor Autorizado Ford Zapata Pachuca
                    </span>
                    <a 
                        href="https://www.google.com.mx/maps/place/Ford+Zapata+Pachuca/@20.0775706,-98.7780583,15z/data=!4m6!3m5!1s0x85d1a0e90aeef109:0xa374cd507f73452!8m2!3d20.0810678!4d-98.7733602!16s%2Fg%2F1td8zgcx?entry=ttu&g_ep=EgoyMDI1MTIwOS4wIKXMDSoASAFQAw%3D%3D" 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-blue-100 hover:text-white transition-colors flex items-center gap-1 ml-auto truncate hover:underline"
                        title="Ver ubicación en Google Maps"
                    >
                        <MapIcon style={{ fontSize: '13px' }} className="flex-shrink-0" />
                        <span className="truncate">Blvd. Felipe Ángeles 2307, Venta Prieta, Pachuca, Hgo.</span>
                    </a>
                </div>
            </div>

            {/* HEADER PRINCIPAL */}
            <div className="max-w-7xl mx-auto px-3 sm:px-4 py-2.5 box-border">
                
                {/* VISTA DESKTOP (lg y superior) */}
                <div className="hidden lg:flex items-center justify-between gap-4">
                    {/* Logos y Menú */}
                    <div className="flex items-center gap-3 flex-shrink-0">
                        <IconoHamburger />
                        <Link href="/" className="flex items-center gap-2 group">
                            <img
                                src={logoFord}
                                alt="Ford logo"
                                className="h-9 w-auto object-contain bg-white rounded p-0.5"
                            />
                            <span className="text-sm font-black text-[#060357] tracking-wider group-hover:text-blue-700 transition-colors">
                                ZAPATA III
                            </span>
                        </Link>
                    </div>

                    {/* Botón de Vehículo */}
                    <button
                        onClick={() => setIsVehicleModalOpen(true)}
                        className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-all cursor-pointer text-xs border flex-shrink-0 max-w-[220px] ${
                            vehicle 
                                ? 'bg-blue-50 border-blue-200 text-[#060357]' 
                                : 'bg-gray-50 hover:bg-gray-100 border-gray-200 text-gray-700'
                        }`}
                        title="Seleccionar o cambiar vehículo"
                    >
                        <svg className="h-4 w-4 text-[#060357] flex-shrink-0" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.5 16c-.83 0-1.5-.67-1.5-1.5S5.67 13 6.5 13s1.5.67 1.5 1.5S7.33 16 6.5 16zm11 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM5 11l1.5-4.5h11L19 11H5z" />
                        </svg>
                        <div className="flex flex-col text-left min-w-0 flex-1">
                            <span className="text-[10px] text-gray-500 font-semibold uppercase tracking-wider leading-none">Mi Vehículo</span>
                            <span className="font-bold text-xs truncate leading-tight">
                                {vehicle ? `${vehicle.year} ${vehicle.model}` : 'Seleccionar'}
                            </span>
                        </div>
                    </button>

                    {/* Buscador Central */}
                    <div className="flex-1 max-w-lg min-w-0">
                        <SearchBar />
                    </div>

                    {/* Logo Motorcraft + Acciones */}
                    <div className="flex items-center gap-3 flex-shrink-0">
                        <img
                            src={logoMotorcraft}
                            alt="Motorcraft logo"
                            className="h-7 w-auto object-contain hidden xl:block mr-1"
                        />

                        {/* Favoritos */}
                        <Link 
                            href="/favoritos" 
                            className="p-2 rounded-lg hover:bg-gray-100 text-[#060357] relative transition-colors"
                            title="Ver Favoritos"
                        >
                            <Heart className="w-6 h-6" />
                            {wishlistItems.length > 0 && (
                                <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-[11px] font-bold rounded-full flex items-center justify-center shadow">
                                    {wishlistItems.length}
                                </span>
                            )}
                        </Link>

                        {/* Carrito */}
                        <Link 
                            href="/carrito" 
                            className="p-2 rounded-lg hover:bg-gray-100 text-[#060357] relative transition-colors"
                            title="Ver Carrito"
                        >
                            <ShoppingCart className="w-6 h-6" />
                            {cartItems.length > 0 && (
                                <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-[11px] font-bold rounded-full flex items-center justify-center shadow">
                                    {cartItems.length}
                                </span>
                            )}
                        </Link>

                        {/* Menú de Usuario / Iniciar Sesión */}
                        <UserMenu />
                    </div>
                </div>

                {/* VISTA MÓVIL / TABLET (Menor a lg) */}
                <div className="lg:hidden flex flex-col gap-2">
                    {/* FILA 1: Menú + Logo Ford + Acciones (Favoritos, Carrito, Usuario) */}
                    <div className="flex items-center justify-between w-full gap-2 box-border">
                        {/* Menú y Logo Ford */}
                        <div className="flex items-center gap-1.5 min-w-0">
                            <IconoHamburger />
                            <Link href="/" className="flex items-center gap-1.5 min-w-0">
                                <img
                                    src={logoFord}
                                    alt="Ford logo"
                                    className="h-7 w-auto object-contain bg-white rounded p-0.5 flex-shrink-0"
                                />
                                <span className="text-xs font-black text-[#060357] tracking-wider truncate">
                                    ZAPATA III
                                </span>
                            </Link>
                        </div>

                        {/* Motorcraft Logo + Iconos */}
                        <div className="flex items-center gap-1 flex-shrink-0">
                            <img
                                src={logoMotorcraft}
                                alt="Motorcraft"
                                className="h-5 w-auto object-contain hidden xs:block sm:block mr-1 opacity-90"
                            />

                            <Link 
                                href="/favoritos" 
                                className="p-2 rounded-lg hover:bg-gray-100 text-[#060357] relative"
                                aria-label="Favoritos"
                            >
                                <Heart className="w-5 h-5" />
                                {wishlistItems.length > 0 && (
                                    <span className="absolute top-0.5 right-0.5 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center shadow-sm">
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
                                    <span className="absolute top-0.5 right-0.5 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center shadow-sm">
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
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs transition-colors cursor-pointer border ${
                            vehicle 
                                ? 'bg-blue-50/80 border-blue-200 text-[#060357]' 
                                : 'bg-gray-50 hover:bg-gray-100 border-gray-200 text-gray-700'
                        }`}
                    >
                        <div className="flex items-center gap-2 truncate min-w-0">
                            <svg className="h-4 w-4 text-[#060357] flex-shrink-0" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.5 16c-.83 0-1.5-.67-1.5-1.5S5.67 13 6.5 13s1.5.67 1.5 1.5S7.33 16 6.5 16zm11 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM5 11l1.5-4.5h11L19 11H5z" />
                            </svg>
                            <span className="truncate">
                                {vehicle ? (
                                    <>
                                        <strong className="font-semibold text-[#060357]">Vehículo:</strong> {vehicle.year} {vehicle.model} {vehicle.version || ''}
                                    </>
                                ) : (
                                    'Selecciona tu vehículo para verificar compatibilidad'
                                )}
                            </span>
                        </div>
                        <span className="text-[11px] font-semibold text-[#060357] underline ml-2 flex-shrink-0">
                            {vehicle ? 'Cambiar' : 'Elegir'}
                        </span>
                    </button>
                </div>
            </div>

            {/* Modal de Vehículo */}
            <VehicleModal isOpen={isVehicleModalOpen} onClose={() => setIsVehicleModalOpen(false)} />
        </header>
    );
}