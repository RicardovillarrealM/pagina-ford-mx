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
        <header className="w-full max-w-[100vw] overflow-x-hidden box-border bg-white shadow-md">
            {/* Barra superior de ubicación */}
            <div className="bg-[#060357] px-2 py-1 w-full box-border flex justify-end overflow-hidden">
                <a 
                    href="https://www.google.com.mx/maps/place/Ford+Zapata+Pachuca/@20.0775706,-98.7780583,15z/data=!4m6!3m5!1s0x85d1a0e90aeef109:0xa374cd507f73452!8m2!3d20.0810678!4d-98.7733602!16s%2Fg%2F1td8zgcx?entry=ttu&g_ep=EgoyMDI1MTIwOS4wIKXMDSoASAFQAw%3D%3D" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-[9px] sm:text-xs text-white hover:underline text-right truncate max-w-full block"
                >
                    <MapIcon style={{ fontSize: '12px' }} className="inline mr-1" />
                    Blvd. Felipe Ángeles 2307, Venta Prieta, Pachuca de Soto, Hgo.
                </a>
            </div>

            {/* Parte blanca principal del Header */}
            <div className="w-full max-w-[100vw] px-2 py-2 box-border overflow-hidden">
                
                {/* Fila 1: Logos (Ford y Motorcraft) - SIN TEXTO ESTORBANDO */}
                <div className="flex items-center justify-between mb-2 w-full box-border">
                    
                    {/* Izquierda: Logo Ford y ZAPATA III */}
                    <div className="flex items-center gap-2 min-w-0">
                        <Link href="/" className="flex-shrink-0">
                            <img
                                src={logoFord}
                                alt="Ford logo"
                                className="h-7 sm:h-9 w-auto object-contain bg-white rounded p-0.5"
                            />
                        </Link>
                        <span className="text-xs font-black text-[#060357] tracking-wider">
                            ZAPATA III
                        </span>
                    </div>

                    {/* Derecha: Logo Motorcraft (Libre y sin texto al lado) */}
                    <div className="flex items-center bg-white rounded p-0.5 flex-shrink-0">
                        <img
                            src={logoMotorcraft}
                            alt="Motorcraft logo"
                            className="h-6 sm:h-8 w-auto object-contain"
                        />
                    </div>
                </div>

                {/* Fila 2: Controles principales (Hamburguesa, Vehículo, Buscador, Iconos) */}
                <div className="flex flex-col lg:flex-row items-center justify-between gap-2 py-1 w-full box-border">
                    
                    {/* Izquierda: Menú hamburguesa y botón de vehículo */}
                    <div className="flex items-center justify-between w-full lg:w-auto gap-2 box-border">
                        <div className="flex items-center gap-1 flex-shrink-0">
                            <IconoHamburger />
                        </div>
                        
                        <button
                            onClick={() => setIsVehicleModalOpen(true)}
                            className={`flex items-center gap-1.5 px-2 py-1.5 rounded-lg transition-colors cursor-pointer text-xs flex-1 sm:flex-initial overflow-hidden ${
                                vehicle ? 'bg-[#f4f4f4] hover:bg-gray-200 border border-transparent' : 'hover:bg-gray-50 border border-gray-200'
                            }`}
                        >
                            {vehicle ? (
                                <>
                                    <div className="relative flex-shrink-0">
                                        <svg className="h-4 w-4 text-gray-700" fill="currentColor" viewBox="0 0 24 24">
                                            <path d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.5 16c-.83 0-1.5-.67-1.5-1.5S5.67 13 6.5 13s1.5.67 1.5 1.5S7.33 16 6.5 16zm11 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM5 11l1.5-4.5h11L19 11H5z" />
                                        </svg>
                                        <div className="absolute -top-1 -right-1 bg-green-600 rounded-full p-[1px] border border-white">
                                            <svg className="w-2 h-2 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path>
                                            </svg>
                                        </div>
                                    </div>
                                    <div className="flex flex-col items-start leading-tight text-left min-w-0">
                                        <span className="text-[#060357] font-bold text-[11px] truncate w-full">
                                            {vehicle.year} {vehicle.brand} {vehicle.model}
                                        </span>
                                        <span className="text-gray-500 text-[9px] truncate w-full">
                                            {vehicle.version}
                                        </span>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <div className="flex-shrink-0 text-[#060357]">
                                        <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                                            <path d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.5 16c-.83 0-1.5-.67-1.5-1.5S5.67 13 6.5 13s1.5.67 1.5 1.5S7.33 16 6.5 16zm11 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM5 11l1.5-4.5h11L19 11H5z" />
                                        </svg>
                                    </div>
                                    <span className="text-[#060357] font-medium text-xs whitespace-nowrap">
                                        Agregar Vehículo
                                    </span>
                                </>
                            )}
                        </button>
                    </div>
                    <VehicleModal isOpen={isVehicleModalOpen} onClose={() => setIsVehicleModalOpen(false)} />

                    {/* Centro: Buscador */}
                    <div className="w-full lg:flex-1 lg:max-w-xl mx-0 my-1 lg:my-0 box-border">
                        <SearchBar />
                    </div>

                    {/* Derecha: Favoritos, Carrito y Menú de Usuario */}
                    <div className="flex items-center justify-end w-full lg:w-auto gap-2 box-border">
                        <Link href="/favoritos" className="p-1.5 flex items-center justify-center rounded-lg bg-white hover:bg-gray-100 transition-colors relative flex-shrink-0">
                            <Heart className="w-5 h-5 text-[#060357]" />
                            {wishlistItems.length > 0 && (
                                <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                                    {wishlistItems.length}
                                </span>
                            )}
                        </Link>

                        <Link href="/carrito" className="p-1.5 flex items-center gap-1.5 rounded-lg bg-white hover:bg-gray-100 transition-colors relative flex-shrink-0">
                            <div className="relative">
                                <ShoppingCart className="w-5 h-5 text-[#060357]" />
                                {cartItems.length > 0 && (
                                    <span className="absolute -top-2 -right-2 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                                        {cartItems.length}
                                    </span>
                                )}
                            </div>
                            <span className="text-xs font-bold text-[#060357] hidden sm:inline">
                                ${(cartCtx?.total || 0).toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </span>
                        </Link>

                        <div className="flex-shrink-0">
                            <UserMenu />
                        </div>
                    </div>

                </div>
            </div>
        </header>
    );
}