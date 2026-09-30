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
        <header className="w-full bg-white shadow-sm border-b border-gray-100 box-border sticky top-0 z-40">
            {/* 1. BARRA SUPERIOR DISCRETA (ANCHO COMPLETO) */}
            <div className="bg-[#DF0A22] text-white py-1.5 px-4 sm:px-8 xl:px-12 w-full box-border">
                <div className="w-full flex items-center justify-between text-[11px] sm:text-xs">
                    <span className="font-medium text-white truncate flex items-center gap-1.5">
                        <span className="inline-flex items-center justify-center w-3.5 h-3.5 rounded-full bg-white text-emerald-600 flex-shrink-0 shadow-sm" title="Distribuidor Verificado">
                            <svg className="w-2.5 h-2.5" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                            </svg>
                        </span>
                        <span>Ford Zapata Pachuca · Distribuidor Autorizado</span>
                    </span>
                    
                    <a 
                        href="https://www.google.com.mx/maps/place/Ford+Zapata+Pachuca/@20.0775706,-98.7780583,15z/data=!4m6!3m5!1s0x85d1a0e90aeef109:0xa374cd507f73452!8m2!3d20.0810678!4d-98.7733602!16s%2Fg%2F1td8zgcx?entry=ttu&g_ep=EgoyMDI1MTIwOS4wIKXMDSoASAFQAw%3D%3D" 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-white/95 hover:text-white transition-colors flex items-center gap-1 truncate hover:underline ml-2"
                        title="Ver ubicación en Google Maps"
                    >
                        <MapIcon style={{ fontSize: '13px' }} className="flex-shrink-0 text-white" />
                        <span className="truncate">Blvd. Felipe Ángeles 2307, Pachuca</span>
                    </a>
                </div>
            </div>

            {/* 2. HEADER PRINCIPAL (FLUIDO / ANCHO COMPLETO PARA LAPTOP Y MONITORES) */}
            <div className="w-full px-4 sm:px-8 xl:px-12 py-3 box-border">
                
                {/* VISTA LAPTOP / DESKTOP (>= 1024px) */}
                <div className="hidden lg:flex items-center justify-between gap-6 xl:gap-10">
                    {/* Menú y Logos Oficiales */}
                    <div className="flex items-center gap-3.5 flex-shrink-0">
                        <IconoHamburger />

                        <Link href="/" className="flex items-center hover:opacity-90 transition-opacity">
                            <img
                                src={logoFord}
                                alt="Ford Zapata"
                                className="h-8 xl:h-9 w-auto object-contain"
                            />
                        </Link>

                        <div className="h-5 w-[1px] bg-gray-200" />

                        <Link href="/categoria/motorcraft" className="flex items-center hover:opacity-90 transition-opacity">
                            <img
                                src={logoMotorcraft}
                                alt="Motorcraft"
                                className="h-6 xl:h-7 w-auto object-contain"
                            />
                        </Link>
                    </div>

                    {/* Buscador Central Amplio y Fluido */}
                    <div className="flex-1 max-w-2xl xl:max-w-3xl min-w-0">
                        <SearchBar />
                    </div>

                    {/* Acciones: Mi Vehículo, Favoritos, Carrito y Usuario */}
                    <div className="flex items-center gap-3.5 flex-shrink-0">
                        {/* Selector de Vehículo / Garaje */}
                        <button
                            onClick={() => setIsVehicleModalOpen(true)}
                            className={`flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                                vehicle 
                                    ? 'bg-red-50 text-[#DF0A22] border border-red-200/80 hover:bg-red-100' 
                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200/70 hover:text-gray-900'
                            }`}
                            title="Selecciona tu vehículo para verificar compatibilidad"
                        >
                            <svg className="h-4 w-4 text-[#DF0A22]" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.5 16c-.83 0-1.5-.67-1.5-1.5S5.67 13 6.5 13s1.5.67 1.5 1.5S7.33 16 6.5 16zm11 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM5 11l1.5-4.5h11L19 11H5z" />
                            </svg>
                            <span className="max-w-[140px] xl:max-w-[200px] truncate">
                                {vehicle ? `${vehicle.year} ${vehicle.model}` : 'Mi Vehículo ▾'}
                            </span>
                        </button>

                        {/* Favoritos */}
                        <Link 
                            href="/favoritos" 
                            className="p-2 rounded-full hover:bg-gray-100 text-[#DF0A22] relative transition-colors"
                            title="Mis Favoritos"
                        >
                            <Heart className="w-5 h-5" />
                            {wishlistItems.length > 0 && (
                                <span className="absolute 0 top-0.5 right-0.5 min-w-[16px] h-4 px-1 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                                    {wishlistItems.length}
                                </span>
                            )}
                        </Link>

                        {/* Carrito */}
                        <Link 
                            href="/carrito" 
                            className="p-2 rounded-full hover:bg-gray-100 text-[#DF0A22] relative transition-colors"
                            title="Carrito de Compras"
                        >
                            <ShoppingCart className="w-5 h-5" />
                            {cartItems.length > 0 && (
                                <span className="absolute 0 top-0.5 right-0.5 min-w-[16px] h-4 px-1 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                                    {cartItems.length}
                                </span>
                            )}
                        </Link>

                        {/* Usuario / Iniciar Sesión */}
                        <UserMenu />
                    </div>
                </div>

                {/* VISTA MÓVIL Y TABLET (< 1024px) */}
                <div className="lg:hidden flex flex-col gap-2.5 box-border">
                    {/* Fila 1: Menú + Logo + Acciones */}
                    <div className="flex items-center justify-between w-full gap-2">
                        <div className="flex items-center gap-1.5 min-w-0">
                            <IconoHamburger />
                            <Link href="/" className="flex items-center min-w-0">
                                <img
                                    src={logoFord}
                                    alt="Ford Zapata"
                                    className="h-7 w-auto object-contain flex-shrink-0"
                                />
                            </Link>
                        </div>

                        <div className="flex items-center gap-1 flex-shrink-0">
                            <Link 
                                href="/favoritos" 
                                className="p-2 rounded-full hover:bg-gray-100 text-[#DF0A22] relative"
                                aria-label="Favoritos"
                            >
                                <Heart className="w-5 h-5" />
                                {wishlistItems.length > 0 && (
                                    <span className="absolute top-0.5 right-0.5 min-w-[16px] h-4 px-1 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                                        {wishlistItems.length}
                                    </span>
                                )}
                            </Link>

                            <Link 
                                href="/carrito" 
                                className="p-2 rounded-full hover:bg-gray-100 text-[#DF0A22] relative"
                                aria-label="Carrito"
                            >
                                <ShoppingCart className="w-5 h-5" />
                                {cartItems.length > 0 && (
                                    <span className="absolute top-0.5 right-0.5 min-w-[16px] h-4 px-1 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                                        {cartItems.length}
                                    </span>
                                )}
                            </Link>

                            <UserMenu />
                        </div>
                    </div>

                    {/* Fila 2: Buscador a todo el ancho */}
                    <div className="w-full">
                        <SearchBar />
                    </div>

                    {/* Fila 3: Botón sutil de Vehículo */}
                    <button
                        onClick={() => setIsVehicleModalOpen(true)}
                        className={`w-full flex items-center justify-between px-4 py-2 rounded-full text-xs transition-colors cursor-pointer ${
                            vehicle 
                                ? 'bg-red-50 text-[#DF0A22] border border-red-200/80' 
                                : 'bg-gray-100 hover:bg-gray-200/70 text-gray-700'
                        }`}
                    >
                        <div className="flex items-center gap-2 truncate min-w-0">
                            <svg className="h-3.5 w-3.5 text-[#DF0A22] flex-shrink-0" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.5 16c-.83 0-1.5-.67-1.5-1.5S5.67 13 6.5 13s1.5.67 1.5 1.5S7.33 16 6.5 16zm11 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM5 11l1.5-4.5h11L19 11H5z" />
                            </svg>
                            <span className="truncate text-left font-medium">
                                {vehicle ? (
                                    <>
                                        <strong className="font-semibold text-[#DF0A22]">Vehículo:</strong> {vehicle.year} {vehicle.model}
                                    </>
                                ) : (
                                    'Seleccionar vehículo (compatibilidad)'
                                )}
                            </span>
                        </div>
                        <span className="text-[11px] font-semibold text-[#DF0A22] underline ml-2 flex-shrink-0">
                            {vehicle ? 'Cambiar' : 'Elegir ▾'}
                        </span>
                    </button>
                </div>
            </div>

            {/* Modal de Vehículo */}
            <VehicleModal isOpen={isVehicleModalOpen} onClose={() => setIsVehicleModalOpen(false)} />
        </header>
    );
}