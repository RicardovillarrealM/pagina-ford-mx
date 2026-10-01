import React, { useState, useEffect } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import logoMotorcraft from '../../assets/images/motorcraft-vector-logo.png';

import {
    AlertCircle,
    LogOut,
    Truck,
    ClipboardList,
    Menu,
    Package,
    Users,
    Settings,
    ClipboardCheck,
    Image as ImageIcon,
    X
} from 'lucide-react';

interface User {
    name: string;
    email: string;
}

const MenuItem = ({
    children,
    href = '#',
    active = false,
    onClick
}: {
    children: React.ReactNode;
    href?: string;
    active?: boolean;
    onClick?: () => void;
}) => (
    <Link
        href={href}
        onClick={onClick}
        className={`flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-all ${
            active
                ? 'bg-red-50 dark:bg-red-950/40 text-[#DF0A22] dark:text-red-400 border-r-4 border-[#DF0A22] dark:border-red-500 font-semibold'
                : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
        }`}
    >
        {children}
    </Link>
);

export default function Sidebar() {
    const page = usePage();
    const auth = (page.props as any).auth;
    const user = auth?.user as User | undefined;
    const [showLogoutModal, setShowLogoutModal] = useState(false);
    const [isMobileOpen, setIsMobileOpen] = useState(false);

    const handleLogout = () => {
        setIsMobileOpen(false);
        setShowLogoutModal(true);
    };

    // Close on Inertia navigation
    useEffect(() => {
        const removeStartListener = router.on('start', () => {
            setIsMobileOpen(false);
        });
        return () => removeStartListener();
    }, []);

    // Listen for custom toggle/close events from AdminHeader or elsewhere
    useEffect(() => {
        const handleToggle = () => setIsMobileOpen(prev => !prev);
        const handleClose = () => setIsMobileOpen(false);

        window.addEventListener('admin-toggle-sidebar', handleToggle);
        window.addEventListener('admin-close-sidebar', handleClose);

        return () => {
            window.removeEventListener('admin-toggle-sidebar', handleToggle);
            window.removeEventListener('admin-close-sidebar', handleClose);
        };
    }, []);

    // Close on Escape key
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && isMobileOpen) {
                setIsMobileOpen(false);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isMobileOpen]);

    // Prevent body scrolling when mobile drawer is open
    useEffect(() => {
        if (isMobileOpen) {
            const originalOverflow = document.body.style.overflow;
            document.body.style.overflow = 'hidden';
            return () => {
                document.body.style.overflow = originalOverflow;
            };
        }
    }, [isMobileOpen]);

    const hour = new Date().getHours();
    const greeting = hour >= 5 && hour < 12 
        ? 'Buenos días' 
        : hour >= 12 && hour < 19 
            ? 'Buenas tardes' 
            : 'Buenas noches';

    const messages = [
        "Juntos llegamos más lejos",
        "Calidad que mueve al mundo",
        "Excelencia en cada pieza",
        "Tu pasión, nuestro motor",
        "Innovando para el futuro"
    ];

    const [message] = useState(() => {
        if (typeof window === 'undefined') {
            return messages[0];
        }
        try {
            const stored = sessionStorage.getItem('admin_welcome_phrase');
            if (stored && messages.includes(stored)) {
                return stored;
            }
            const randomMsg = messages[Math.floor(Math.random() * messages.length)];
            sessionStorage.setItem('admin_welcome_phrase', randomMsg);
            return randomMsg;
        } catch (e) {
            return messages[0];
        }
    });

    const renderSidebarContent = (isMobile: boolean = false) => (
        <div className="p-6 flex flex-col h-full overflow-y-auto">
            {/* Mobile Header with Close Button */}
            {isMobile && (
                <div className="flex justify-end mb-2">
                    <button
                        type="button"
                        onClick={() => setIsMobileOpen(false)}
                        className="p-2 rounded-lg text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                        aria-label="Cerrar menú"
                    >
                        <X className="w-6 h-6" />
                    </button>
                </div>
            )}

            <div className="flex flex-col items-center gap-2 mb-6">
                {/* Logo */}
                <Link href={route('admin.dashboard')} className="w-full flex justify-center hover:opacity-95 transition-opacity">
                    <img 
                        src={logoMotorcraft} 
                        alt="Motorcraft" 
                        className="h-10 sm:h-11 w-auto max-w-full object-contain" 
                    />
                </Link>

                <div className="text-center mt-2">
                    <div className="font-semibold text-gray-800 dark:text-gray-100">{greeting} {user?.name || 'Administrador'}!</div>
                    <div className="text-xs text-[#DF0A22] dark:text-red-400 font-medium italic">"{message}"</div>
                </div>
            </div>

            <nav className="flex-1 space-y-2">
                {/* ENLACE AL DASHBOARD */}
                <MenuItem
                    href={route('admin.dashboard')}
                    active={route().current('admin.dashboard')}
                    onClick={() => isMobile && setIsMobileOpen(false)}
                >
                    <Menu className="w-5 h-5" />
                    <span>Menu Principal</span>
                </MenuItem>

                {/* ENLACE AL INVENTARIO */}
                <MenuItem
                    href={route('admin.products.index')}
                    active={route().current('admin.products.*')}
                    onClick={() => isMobile && setIsMobileOpen(false)}
                >
                    <ClipboardList className="w-5 h-5" />
                    <span>Inventario</span>
                </MenuItem>

                <MenuItem
                    href={route('admin.orders.index')}
                    active={route().current('admin.orders.*') && !window.location.search.includes('section=shipping')}
                    onClick={() => isMobile && setIsMobileOpen(false)}
                >
                    <Package className="w-5 h-5" />
                    <span>Pedidos</span>
                </MenuItem>

                <MenuItem
                    href={route('admin.clients.index')}
                    active={route().current('admin.clients.*')}
                    onClick={() => isMobile && setIsMobileOpen(false)}
                >
                    <Users className="w-5 h-5" />
                    <span>Clientes</span>
                </MenuItem>

                <MenuItem
                    href={route('admin.orders.index', { section: 'shipping' })}
                    active={route().current('admin.orders.index') && window.location.search.includes('section=shipping')}
                    onClick={() => isMobile && setIsMobileOpen(false)}
                >
                    <Truck className="w-5 h-5" />
                    <span>Guías de rastreo</span>
                </MenuItem>

                <MenuItem
                    href={route('admin.pickup-verification')}
                    active={route().current('admin.pickup-verification')}
                    onClick={() => isMobile && setIsMobileOpen(false)}
                >
                    <ClipboardCheck className="w-5 h-5" />
                    <span>Entregas Pickup</span>
                </MenuItem>

                <MenuItem
                    href={route('admin.banners.index')}
                    active={route().current('admin.banners.*')}
                    onClick={() => isMobile && setIsMobileOpen(false)}
                >
                    <ImageIcon className="w-5 h-5" />
                    <span>Banners y Portada</span>
                </MenuItem>

                <MenuItem
                    href={route('admin.profile')}
                    active={route().current('admin.profile')}
                    onClick={() => isMobile && setIsMobileOpen(false)}
                >
                    <Settings className="w-5 h-5" />
                    <span>Configuración</span>
                </MenuItem>
            </nav>

            <div className="mt-6 pt-4 border-t border-gray-100 dark:border-gray-800">
                <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-left text-gray-600 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 transition-colors font-medium"
                >
                    <LogOut className="w-5 h-5" />
                    <span>Cerrar Sesión</span>
                </button>
            </div>
        </div>
    );

    return (
        <>
            {/* Desktop Sidebar (lg and up) */}
            <aside className="hidden lg:flex lg:flex-col w-64 flex-shrink-0 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 h-screen sticky top-0 transition-colors duration-300 z-30">
                {renderSidebarContent(false)}
            </aside>

            {/* Mobile Drawer Backdrop */}
            <div
                className={`fixed inset-0 bg-black/60 backdrop-blur-sm z-50 lg:hidden transition-opacity duration-300 ${
                    isMobileOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
                }`}
                onClick={() => setIsMobileOpen(false)}
                aria-hidden="true"
            />

            {/* Mobile Drawer (Sliding from left) */}
            <aside
                className={`fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 shadow-2xl flex flex-col transform transition-transform duration-300 ease-in-out lg:hidden ${
                    isMobileOpen ? 'translate-x-0' : '-translate-x-full'
                }`}
                aria-label="Menú de Navegación Móvil"
            >
                {renderSidebarContent(true)}
            </aside>

            {/* Modal Cerrar Sesión */}
            {showLogoutModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 animate-fadeIn">
                    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl max-w-md w-full p-6 transition-colors">
                        <div className="flex flex-col items-center text-center">
                            <div className="w-16 h-16 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mb-4">
                                <AlertCircle className="w-8 h-8 text-red-600 dark:text-red-400" />
                            </div>

                            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Cerrar Sesión</h3>
                            <p className="text-gray-500 dark:text-gray-400 mb-6">¿Estás seguro de que deseas cerrar tu sesión actual?</p>

                            <div className="flex gap-4 w-full">
                                <button
                                    onClick={() => setShowLogoutModal(false)}
                                    className="flex-1 px-4 py-2.5 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors font-medium"
                                >
                                    Cancelar
                                </button>
                                <button
                                    onClick={() => {
                                        try {
                                            sessionStorage.removeItem('admin_welcome_phrase');
                                        } catch (e) {}
                                        router.post(route('logout'));
                                    }}
                                    className="flex-1 px-4 py-2.5 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium shadow-sm"
                                >
                                    Cerrar Sesión
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}