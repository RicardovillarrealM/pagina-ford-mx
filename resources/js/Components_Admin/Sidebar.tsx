import React, { useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import logoFord from '../../assets/images/logoFord.jpg';

import {
    AlertCircle,
    LogOut,
    Truck,
    ClipboardList,
    Menu,
    Package,
    Users,
    Settings,
    ClipboardCheck
} from 'lucide-react';

interface User {
    name: string;
    email: string;
}

const MenuItem = ({ children, href = '#', active = false }: { children: React.ReactNode; href?: string; active?: boolean }) => (
    <Link href={href} className={`flex items-center gap-3 px-4 py-3 rounded-md transition-colors ${active ? 'bg-blue-50 text-blue-900 border-r-4 border-blue-900' : 'text-gray-700 hover:bg-gray-100'}`}>
        {children}
    </Link>
);

export default function Sidebar() {
    const page = usePage();
    const auth = (page.props as any).auth;
    const user = auth?.user as User | undefined;
    const [showLogoutModal, setShowLogoutModal] = useState(false);

    let currentPath = '';
    try {
        currentPath = new URL(String(page.url || ''), window.location.origin).pathname;
    } catch (e) {
        currentPath = String(page.url || '');
    }

    const handleLogout = () => {
        setShowLogoutModal(true);
    };

    const hour = new Date().getHours();
    const greeting = hour < 12 ? 'Buenos días' : hour < 18 ? 'Buenas tardes' : 'Buenas noches';
    const messages = [
        "Juntos llegamos más lejos",
        "Calidad que mueve al mundo",
        "Excelencia en cada pieza",
        "Tu pasión, nuestro motor",
        "Innovando para el futuro"
    ];
    const [message] = useState(() => messages[Math.floor(Math.random() * messages.length)]);
    return (
        <>

            <aside className="w-64 bg-white border-r border-gray-200 h-screen sticky top-0 transition-colors duration-300">
                <div className="p-6 flex flex-col h-full">
                    <div className="flex flex-col items-center gap-2 mb-6">
                        {/* Logo Light Mode */}
                        <img src={logoFord} alt="Ford Zapata" className="w-full h-auto object-contain bg-white rounded p-1" />

                        <div className="text-center mt-2">
                            <div className="font-semibold text-gray-800">{greeting} {user?.name || 'Administrador'}!</div>
                            <div className="text-xs text-indigo-600 font-medium italic">"{message}"</div>
                        </div>
                    </div>

                    <nav className="flex-1 space-y-2">
                        {/* ENLACE AL DASHBOARD */}
                        <MenuItem
                            href={route('admin.dashboard')}
                            active={route().current('admin.dashboard')}
                        >
                            <Menu className="w-6 h-6" />
                            <span>Menu Principal</span>
                        </MenuItem>

                        {/* ENLACE AL INVENTARIO (Aquí está la conexión) */}
                        <MenuItem
                            href={route('admin.products.index')}
                            active={route().current('admin.products.*')} // Se mantiene activo si estás en index o create
                        >
                            <ClipboardList className="w-6 h-6" />
                            <span>Inventario</span>
                        </MenuItem>

                        <MenuItem
                            href={route('admin.orders.index')}
                            active={route().current('admin.orders.*')}
                        >
                            <Package className="w-6 h-6" />
                            <span>Pedidos</span>
                        </MenuItem>

                        <MenuItem
                            href={route('admin.clients.index')}
                            active={route().current('admin.clients.*')}
                        >
                            <Users className="w-6 h-6" />
                            <span>Clientes</span>
                        </MenuItem>

                        <MenuItem
                            href={route('admin.orders.index', { section: 'shipping' })}
                            active={route().current('admin.orders.index') && window.location.search.includes('section=shipping')}
                        >
                            <Truck className="w-6 h-6" />
                            <span>Guías de rastreo</span>
                        </MenuItem>

                        <MenuItem
                            href={route('admin.pickup-verification')}
                            active={route().current('admin.pickup-verification')}
                        >
                            <ClipboardCheck className="w-6 h-6" />
                            <span>Entregas Pickup</span>
                        </MenuItem>

                        <MenuItem href={route('admin.profile')}>
                            <Settings className="w-6 h-6" />
                            <span>Configuración</span>
                        </MenuItem>
                    </nav>

                    <div className="mt-6">
                        <button
                            onClick={handleLogout}
                            className="w-full flex items-center gap-3 px-4 py-3 rounded-md hover:bg-gray-100 text-left text-gray-600 hover:text-red-600 transition-colors"
                        >
                            <LogOut className="w-6 h-6" />
                            <span>Cerrar Sesión</span>
                        </button>
                    </div>
                </div>
            </aside>

            {/* Modal Cerrar Sesión */}
            {showLogoutModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
                        <div className="flex flex-col items-center text-center">
                            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
                                <AlertCircle className="w-8 h-8 text-red-600" />
                            </div>

                            <h3 className="text-xl font-bold text-gray-900 mb-2">Cerrar Sesión</h3>
                            <p className="text-gray-500 mb-6">¿Estás seguro de que deseas cerrar tu sesión actual?</p>

                            <div className="flex gap-4 w-full">
                                <button
                                    onClick={() => setShowLogoutModal(false)}
                                    className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium"
                                >
                                    Cancelar
                                </button>
                                <button
                                    onClick={() => router.post(route('logout'))}
                                    className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium shadow-sm"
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