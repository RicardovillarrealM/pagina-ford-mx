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
        <header className="w-full max-w-[100vw] overflow-x-hidden bg-white shadow-md box-border">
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

            {/* Contenedor principal del Header */}
            <div className="w-full max-w-[100vw] px-3 py-2 box-border flex flex-col gap-2">
                
                {/* FILA 1: Logos limpios (Ford a la izquierda, Motorcraft a la derecha) */}
                <div className="flex items-center justify-between w-full box-border">
                    <div className="flex items-center gap-2">
                        <Link href="/" className="flex-shrink-0">
                            <img
                                src={logoFord}
                                alt="Ford logo"
                                className="h-8 w-auto object-contain bg-white rounded p-0.5"
                            />
                        </Link>
                        <span className="text-xs font-black text-[#060357] tracking-wider">
                            ZAPATA III
                        </span>
                    </div>

                    <div className="flex items-center bg-white rounded p-0.5 flex-shrink-0">
                        <img
                            src={logoMotorcraft}
                            alt="Motorcraft logo"
                            className="h-7 w-auto object-contain"
                        />
                    </div>
                </div>

                {/* FILA 2: Buscador ocupando todo el ancho en móviles */}
                <div className="w-full box-border">
                    <SearchBar />
                </div>

                {/* FILA 3: Controles, Vehículo, Carrito y Usuario ordenados */}
                <div className="flex items-center justify-between w-full gap-2 box-border pt-1 border-t border-gray-100">
                    
                    {/* Izquierda: Menú hamburguesa y botón de vehículo compacto */}
                    <div className="flex items-center gap-1.5 min-w-0 flex-1">
                        <IconoHamburger />
                        
                        <button
                            onClick={() => setIsVehicleModalOpen(true)}
                            className={`flex items-center gap-1.5 px-2 py-1.5 rounded-lg transition-colors cursor-pointer text-xs truncate border ${
                                vehicle ? 'bg-[#f4f4f4] border-transparent' : 'bg-white border-gray-200'
                            }`}
                        >
                            <svg className="h-4 w-4 text-[#060357] flex-shrink-0" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.5 16c-.83 0-1.5-.67-1.5-1.5S5.67 13 6.5 13s1.5.67 1.5 1.5S7.33 16 6.5 16zm11 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM5 11l1.5-4.5h11L19 11H5z" />
                            </svg>
                            <span className="text-[#060357] font-medium text-[11px] truncate">
                                {vehicle ? `${vehicle.year} ${vehicle.model}` : 'Vehículo'}
                            </span>
                        </button>
                    </div>
                    <VehicleModal isOpen={isVehicleModalOpen} onClose={() => setIsVehicleModalOpen(false)} />

                    {/* Derecha: Favoritos, Carrito y Menú de Usuario / Iniciar Sesión */}
                    <div className="flex items-center gap-2 flex-shrink-0">
                        <Link href="/favoritos" className="p-1.5 rounded-lg hover:bg-gray-100 relative">
                            <Heart className="w-5 h-5 text-[#060357]" />
                            {wishlistItems.length > 0 && (
                                <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                                    {wishlistItems.length}
                                </span>
                            )}
                        </Link>

                        <Link href="/carrito" className="p-1.5 rounded-lg hover:bg-gray-100 relative flex items-center gap-1">
                            <ShoppingCart className="w-5 h-5 text-[#060357]" />
                            {cartItems.length > 0 && (
                                <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                                    {cartItems.length}
                                </span>
                            )}
                        </Link>

                        <UserMenu />
                    </div>

                </div>
            </div>
        </header>
    );
}