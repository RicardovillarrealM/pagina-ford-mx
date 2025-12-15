import React from 'react';
import { router, usePage, Link } from '@inertiajs/react'; // 1. Importamos Link
import menuIcon from '../../assets/images/menu.png';
import logoFord from '../../assets/images/logoFord.jpg';
import inventoryIcon from '../../assets/images/Inventario.png';
import pedidosIcon from '../../assets/images/Pedidos.png';
import clientesIcon from '../../assets/images/Clientes.png';
import reportesIcon from '../../assets/images/Reportes.png';
import configuracionIcon from '../../assets/images/Configuracion.png';
import cerrarIcon from '../../assets/images/Cerrar Sesion.png';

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

    const handleLogout = () => {
        if (confirm('¿Estas seguro de que deseas cerrar sesión?')) {
            router.post(route('logout')); // Asegúrate de que la ruta logout exista
        }
    };

    return (
        <aside className="w-64 bg-white border-r h-screen sticky top-0">
            <div className="p-6 flex flex-col h-full">
                <div className="flex flex-col items-center gap-2 mb-6">
                    <img src={logoFord} alt="Ford Zapata" className="w-full h-auto object-contain" />
                    <div>
                        <div className="text-sm text-gray-600 text-center">¡Bienvenido {user?.name || 'Administrador'}!</div>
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
    );
}