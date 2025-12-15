import React, { useState } from 'react';
import { router, usePage, Link } from '@inertiajs/react'; // 1. Importamos Link
import menuIcon from '../../assets/images/menu.png';
import logoFord from '../../assets/images/logoFord.jpg';
import inventoryIcon from '../../assets/images/Inventario.png';
import pedidosIcon from '../../assets/images/Pedidos.png';
import clientesIcon from '../../assets/images/Clientes.png';
import reportesIcon from '../../assets/images/Reportes.png';
import configuracionIcon from '../../assets/images/Configuracion.png';
import cerrarIcon from '../../assets/images/Cerrar Sesion.png';
import { AlertCircle, LogOut } from 'lucide-react';

interface User {
    name: string;
    email: string;
}

// 2. Modificamos el componente MenuItem para usar Link de Inertia
// También agregamos una lógica simple para saber si el item está activo (bg-gray-100)
const MenuItem = ({ children, href = '#', active = false }: { children: React.ReactNode; href?: string; active?: boolean }) => (
    <Link
        href={href}
        className={`flex items-center gap-3 px-4 py-3 rounded-md hover:bg-gray-100 transition-colors ${active ? 'bg-gray-100 font-medium text-indigo-700' : 'text-gray-600'}`}
    >
        {children}
    </Link>
);

export default function Sidebar() {
    const page = usePage();
    const auth = (page.props as any).auth;
    const user = auth?.user as User | undefined;
    const [showLogoutModal, setShowLogoutModal] = useState(false);

    const getWelcomeInfo = () => {
        const hour = new Date().getHours();
        if (hour >= 5 && hour < 12) {
            return { greeting: '¡Buenos días', message: '¡Que tengas un excelente inicio de jornada!' };
        } else if (hour >= 12 && hour < 19) {
            return { greeting: '¡Buenas tardes', message: '¡Continúa con esa gran energía!' };
        } else {
            return { greeting: '¡Buenas noches', message: '¡Buen trabajo hoy, a descansar pronto!' };
        }
    };

    const { greeting, message } = getWelcomeInfo();

    const handleLogout = () => {
        setShowLogoutModal(true);
    };

    return (
        <>
            <aside className="w-64 bg-white border-r h-screen sticky top-0">
                <div className="p-6 flex flex-col h-full">
                    <div className="flex flex-col items-center gap-2 mb-6">
                        <img src={logoFord} alt="Ford Zapata" className="w-full h-auto object-contain" />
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
                            <img src={menuIcon} alt="menu" className="w-6 h-6 object-contain" />
                            <span>Menu Principal</span>
                        </MenuItem>

                        {/* ENLACE AL INVENTARIO (Aquí está la conexión) */}
                        <MenuItem
                            href={route('admin.products.index')}
                            active={route().current('admin.products.*')} // Se mantiene activo si estás en index o create
                        >
                            <img src={inventoryIcon} alt="inventario" className="w-6 h-6 object-contain" />
                            <span>Inventario</span>
                        </MenuItem>

                        <MenuItem href="#">
                            <img src={pedidosIcon} alt="pedidos" className="w-6 h-6 object-contain" />
                            <span>Pedidos</span>
                        </MenuItem>

                        <MenuItem href="#">
                            <img src={clientesIcon} alt="clientes" className="w-6 h-6 object-contain" />
                            <span>Clientes</span>
                        </MenuItem>

                        <MenuItem href="#">
                            <img src={reportesIcon} alt="reportes" className="w-6 h-6 object-contain" />
                            <span>Reportes</span>
                        </MenuItem>

                        <MenuItem href={route('admin.profile')}>
                            <img src={configuracionIcon} alt="configuracion" className="w-6 h-6 object-contain" />
                            <span>Configuración</span>
                        </MenuItem>
                    </nav>

                    <div className="mt-6">
                        <button
                            onClick={handleLogout}
                            className="w-full flex items-center gap-3 px-4 py-3 rounded-md hover:bg-gray-100 text-left text-gray-600 hover:text-red-600 transition-colors"
                        >
                            <img src={cerrarIcon} alt="cerrar sesion" className="w-6 h-6 object-contain" />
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

                            <h3 className="text-xl font-bold text-gray-900 mb-2">
                                ¿Cerrar sesión?
                            </h3>

                            <p className="text-gray-600 mb-6">
                                ¿Estás seguro de que deseas cerrar sesión? Tendrás que iniciar sesión nuevamente para acceder al panel de administración.
                            </p>

                            <div className="flex gap-3 w-full">
                                <button
                                    onClick={() => setShowLogoutModal(false)}
                                    className="flex-1 px-4 py-3 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition"
                                >
                                    Cancelar
                                </button>
                                <button
                                    onClick={() => router.post(route('logout'))}
                                    className="flex-1 px-4 py-3 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 transition flex items-center justify-center gap-2"
                                >
                                    <LogOut className="w-5 h-5" />
                                    Cerrar sesión
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}