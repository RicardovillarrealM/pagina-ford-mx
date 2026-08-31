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
        <header className="w-full overflow-x-hidden bg-white shadow-md">
            {/* Barra superior de ubicación */}
            <div className="bg-[#060357] px-3 py-1 flex justify-end">
                <a 
                    href="https://www.google.com.mx/maps/place/Ford+Zapata+Pachuca/@20.0775706,-98.7780583,15z/data=!4m6!3m5!1s0x85d1a0e90aeef109:0xa374cd507f73452!8m2!3d20.0810678!4d-98.7733602!16s%2Fg%2F1td8zgcx?entry=ttu&g_ep=EgoyMDI1MTIwOS4wIKXMDSoASAFQAw%3D%3D" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-[10px] md:text-xs text-white hover:underline text-right truncate max-w-full"
                >
                    <MapIcon style={{ fontSize: '14px' }} className="inline mr-1" />
                    Blvd. Felipe Ángeles 2307, Venta Prieta, Pachuca de Soto, Hgo.
                </a>
            </div>

            {/* Parte blanca principal del Header */}
            <div className="w-full px-2 md:px-4 py-2">
                
                {/* Fila 1: Logos de Ford y Motorcraft (Estructura segura sin desbordamiento) */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-2 mb-2 w-full">
                    
                    {/* Logo Ford + Slogan (El slogan se oculta en móviles y tablets chicas con 'hidden lg:inline-block') */}
                    <div className="flex items-center justify-between sm:justify-start w-full sm:w-auto gap-2">
                        <Link href="/" className="flex-shrink-0">
                            <img
                                src={logoFord}
                                alt="Ford logo"
                                className="h-7 md:h-10 w-auto object-contain bg-white rounded p-1"
                            />
                        </Link>
                        <span className="hidden lg:inline-block text-xs font-semibold text-[#060357] tracking-tight">
                            GRANDES PROMOCIONES Y LAS MEJORES REFACCIONES
                        </span>
                    </div>

                    {/* Logo Motorcraft */}
                    <div className="flex items-center justify-end w-full sm:w-auto bg-white rounded p-1">
                        <img
                            src={logoMotorcraft}
                            alt="Motorcraft logo"
                            className="h-6 md:h-8 lg:h-10 w-auto object-contain"
                        />
                    </div>
                </div>

                {/* Slogan visible solo en pantallas pequeñas debajo de los logos para aprovechar el espacio */}
                <div className="block lg:hidden text-center mb-2">
                    <span className="text-[10px] font-semibold text-[#060357] tracking-tight">
                        GRANDES PROMOCIONES Y LAS MEJORES REFACCIONES
                    </span>
                </div>

                {/* Fila 2: Controles principales (Hamburguesa, Vehículo, Buscador, Iconos) */}
                <div className="flex flex-col lg:flex-row items-center justify-between gap-2 py-1">
                    
                    {/* Izquierda: Menú hamburguesa y botón de vehículo */}
                    <div className="flex items-center justify-between w-full lg:w-auto gap-2">
                        <div className="flex items-center gap-2">
                            <IconoHamburger />
                        </div>
                        
                        <button
                            onClick={() => setIsVehicleModalOpen(true)}
                            className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors cursor-pointer text-xs md:text-sm ${
                                vehicle ? 'bg-[#f4f4f4] hover:bg-gray-200 border border-transparent' : 'hover:bg-gray-50 border border-gray-200'
                            }`}
                        >
                            {vehicle ? (
                                <>
                                    <div className="relative flex-shrink-0">
                                        <svg className="h-5 w-5 text-gray-700" fill="currentColor" viewBox="0 0 24 24">
                                            <path d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.5 16c-.83 0-1.5-.67-1.5-1.5S5.67 13 6.5 13s1.5.67 1.5 1.5S7.33 16 6.5 16zm11 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM5 11l1.5-4.5h11L19 11H5z" />
                                        </svg>
                                        <div className="absolute -top-1 -right-1 bg-green-600 rounded-full p-[1px] border border-white">
                                            <svg className="w-2.5 h-2.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path>
                                            </svg>
                                        </div>
                                    </div>
                                    <div className="flex flex-col items-start leading-tight text-left max-w-[120px] sm:max-w-[160px]">
                                        <span className="text-[#060357] font-bold text-xs truncate w-full">
                                            {vehicle.year} {vehicle.brand} {vehicle.model}
                                        </span>
                                        <span className="text-gray-500 text-[10px] truncate w-full">
                                            {vehicle.version}
                                        </span>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <div className="flex-shrink-0 text-[#060357]">
                                        <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                                            <path d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.5 16c-.83 0-1.5-.67-1.5-1.5S5.67 13 6.5 13s1.5.67 1.5 1.5S7.33 16 6.5 16zm11 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM5 11l1.5-4.5h11L19 11H5z" />
                                        </svg>
                                    </div>
                                    <span className="text-[#060357] font-medium text-xs sm:text-sm whitespace-nowrap">
                                        Agregar Vehículo
                                    </span>
                                </>
                            )}
                        </button>
                    </div>
                    <VehicleModal isOpen={isVehicleModalOpen} onClose={() => setIsVehicleModalOpen(false)} />

                    {/* Centro: Buscador */}
                    <div className="w-full lg:flex-1 lg:max-w-xl mx-0 lg:mx-4 my-1 lg:my-0">
                        <SearchBar />
                    </div>

                    {/* Derecha: Favoritos, Carrito y Menú de Usuario */}
                    <div className="flex items-center justify-end w-full lg:w-auto gap-3">
                        <Link href="/favoritos" className="p-2 flex items-center justify-center rounded-lg bg-white hover:bg-gray-100 transition-colors relative">
                            <Heart className="w-6 h-6 text-[#060357]" />
                            {wishlistItems.length > 0 && (
                                <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
                                    {wishlistItems.length}
                                </span>
                            )}
                        </Link>

                        <Link href="/carrito" className="p-2 flex items-center gap-2 rounded-lg bg-white hover:bg-gray-100 transition-colors relative">
                            <div className="relative">
                                <ShoppingCart className="w-6 h-6 text-[#060357]" />
                                {cartItems.length > 0 && (
                                    <span className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
                                        {cartItems.length}
                                    </span>
                                )}
                            </div>
                            <span className="text-xs font-bold text-[#060357] hidden sm:inline">
                                ${(cartCtx?.total || 0).toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </span>
                        </Link>

                        <UserMenu />
                    </div>

                </div>
            </div>
        </header>
    );
}