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
import DriveEtaIcon from '@mui/icons-material/DriveEta';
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

    // Load cart and wishlist from context so we can show counts.
    // Use `any` and fallback keys to be resilient during development while contexts stabilize.
    // Replace with proper typed destructuring when your contexts expose explicit keys.
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const cartCtx: any = useCart();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const wishlistCtx: any = useWishlist();

    const cartItems = cartCtx?.cartItems ?? cartCtx?.items ?? [];
    const wishlistItems = wishlistCtx?.wishlistItems ?? wishlistCtx?.items ?? [];

    // NOTE: compact header adjustments
    // This header version reduces vertical space (smaller top bar and reduced white header height).
    // To expand again, edit the heights on the grid container below (h-16 / md:h-20 / lg:h-24).
    return (
        <header>
            <div className="items-right right flex justify-between bg-[#060357] px-2">
                <a href="https://www.google.com.mx/maps/place/Ford+Zapata+Pachuca/@20.0775706,-98.7780583,15z/data=!4m6!3m5!1s0x85d1a0e90aeef109:0xa374cd507f73452!8m2!3d20.0810678!4d-98.7733602!16s%2Fg%2F1td8zgcx?entry=ttu&g_ep=EgoyMDI1MTIwOS4wIKXMDSoASAFQAw%3D%3D" className="ml-auto text-xs text-wrap text-white hover:underline text to-blue-600">
                    <MapIcon className="inline mr-1" />
                    Blvd. Felipe Ángeles 2307, Venta Prieta, 42083 Pachuca de
                    Soto, Hgo. Mexico
                </a>
            </div>

            {/*Parte blanca del Header */}
            <div className="bg-white shadow-md justify-center transition-colors duration-300">
                {/* CSS grid para dividir la parte blanca del header */}
                <div className="w-full max-w-[100vw] mx-auto px-[1vw] py-[0.5vh]">
                    {/* Top header */}
                    <div className="flex items-center justify-between mb-[0.5vh]">
                        {/* Logo boton en la parte superior izquierda */}
                        <div className="flex items-start gap-[1vw]">
                            <Link href="/" className="inline-block flex-shrink-0">
                                <img
                                    src={logoFord}
                                    alt="Ford logo"
                                    className="h-[clamp(2rem,2vw,1rem)] w-auto object-contain bg-white rounded p-1"
                                />
                            </Link>
                            <span className="text-[clamp(0.65rem,0.75vw,1rem)] text-[#060357] mt-[clamp(0.25rem,0.5vw,0.3rem)] whitespace-nowrap">
                                GRANDES PROMOCIONES Y LAS MEJORES REFACCIONES
                            </span>
                        </div>

                        {/* Logo Motorcraft en la parte superior derecha */}
                        <div className="flex items-center bg-white rounded p-1">
                            <img
                                src={logoMotorcraft}
                                alt="Motorcraft logo"
                                className="h-6 md:h-8 lg:h-10 w-auto object-contain"
                            />
                        </div>
                    </div>

                    {/* Bottom header: left (hamburger + add), center (search), right (icons + user) */}
                    <div className="flex items-center justify-between gap-[1vw] min-h-[clamp(2.5rem,4vh,4rem)] m-[clamp(0.25rem,0.5vw,0.5rem)]">
                        {/* Left cluster */}
                        <div className="flex ml-[clamp(2rem,1vw,0.5rem)] items-center gap-[1vw] flex-shrink-0">
                            <IconoHamburger />
                        </div>
                        <div className="flex ml-[clamp(0.8rem,1vw,0.5rem)] items-center flex-shrink-0">
                            <button
                                onClick={() => setIsVehicleModalOpen(true)}
                                className={`inline-flex items-center gap-[clamp(0.2rem,0.5vw,0.8rem)] px-[clamp(0.3rem,0.8vw,1.2rem)] py-[clamp(0.3rem,0.8vh,1rem)] rounded-lg transition-colors cursor-pointer ${vehicle ? 'bg-[#f4f4f4] hover:bg-gray-200 border border-transparent' : 'hover:bg-gray-50'}`}
                            >
                                {vehicle ? (
                                    <>
                                        <div className="relative flex-shrink-0">
                                            {/* Car Icon */}
                                            <svg className="h-[clamp(1.5rem,2.2vw,2.1rem)] w-auto text-gray-700" fill="currentColor" viewBox="0 0 24 24">
                                                <path d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.5 16c-.83 0-1.5-.67-1.5-1.5S5.67 13 6.5 13s1.5.67 1.5 1.5S7.33 16 6.5 16zm11 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM5 11l1.5-4.5h11L19 11H5z" />
                                            </svg>
                                            {/* Green Checkmark Badge */}
                                            <div className="absolute -top-1 -right-1 bg-green-600 rounded-full p-[2px] border-2 border-white">
                                                <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>
                                            </div>
                                        </div>
                                        <div className="flex flex-col items-start leading-tight max-w-[12vw] xl:max-w-none text-left">
                                            <span className="text-[#060357] text-[clamp(0.8rem,0.9vw,1rem)] font-bold truncate w-full">
                                                {vehicle.year} {vehicle.brand} {vehicle.model}
                                            </span>
                                            <span className="text-gray-500 text-[clamp(0.7rem,0.8vw,0.85rem)] truncate w-full">
                                                {vehicle.version}
                                            </span>
                                        </div>
                                        <svg className="h-5 w-5 text-gray-400 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"></path></svg>
                                    </>
                                ) : (
                                    <>
                                        <div className="flex-shrink-0 text-[#060357]">
                                            <svg className="h-[clamp(1.5rem,2.2vw,2.1rem)] w-auto" fill="currentColor" viewBox="0 0 24 24">
                                                <path d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.5 16c-.83 0-1.5-.67-1.5-1.5S5.67 13 6.5 13s1.5.67 1.5 1.5S7.33 16 6.5 16zm11 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM5 11l1.5-4.5h11L19 11H5z" />
                                            </svg>
                                        </div>
                                        <span className="vehicle-btn-text text-[#060357] text-[clamp(1rem,0.95vw,1.1rem)] font-medium leading-tight max-w-[9vw] break-words hyphens-auto xl:max-w-none xl:whitespace-nowrap">
                                            Agregar Vehiculo
                                        </span>
                                    </>
                                )}
                            </button>
                        </div>
                        <VehicleModal isOpen={isVehicleModalOpen} onClose={() => setIsVehicleModalOpen(false)} />

                        {/* Center: search takes available space */}
                        <div className="flex-1 max-w-[45vw] mx-[1vw]">
                            <SearchBar />
                        </div>

                        {/* Right cluster: icons and user menu */}
                        <div className="flex items-center gap-[1vw] flex-shrink-0">


                            <Link href="/favoritos" className="p-2 flex items-center justify-center rounded-lg bg-white hover:bg-gray-100 transition-colors relative">
                                <Heart className="w-6 h-6 text-artra-navy" />
                                {wishlistItems.length > 0 && (
                                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">{wishlistItems.length}</span>
                                )}
                            </Link>

                            <Link href="/carrito" className="p-2 flex flex-col items-center justify-center rounded-lg bg-white hover:bg-gray-100 transition-colors relative">
                                <div className="relative">
                                    <ShoppingCart className="w-6 h-6 text-artra-navy" />
                                    {cartItems.length > 0 && (
                                        <span className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
                                            {cartItems.length}
                                        </span>
                                    )}
                                </div>
                                <span className="text-xs font-bold text-[#060357] mt-1">
                                    ${(cartCtx?.total || 0).toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                </span>
                            </Link>

                            <UserMenu />
                        </div>
                    </div>
                </div>
            </div>
        </header>
    );
}
