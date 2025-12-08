import React from 'react';
import { Link, router, usePage } from '@inertiajs/react';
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

const MenuItem = ({ children, href = '#', active = false }: { children: React.ReactNode; href?: string; active?: boolean }) => (
    <Link href={href} className={`flex items-center gap-3 px-4 py-3 rounded-md transition-colors ${active ? 'bg-blue-50 text-blue-900 border-r-4 border-blue-900' : 'text-gray-700 hover:bg-gray-100'}`}>
        {children}
    </Link>
);

export default function Sidebar() {
    const page = usePage();
    const auth = (page.props as any).auth;
    const user = auth?.user as User | undefined;

    // Determinar ruta actual (solo pathname)
    let currentPath = '';
    try {
        currentPath = new URL(String(page.url || ''), window.location.origin).pathname;
    } catch (e) {
        currentPath = String(page.url || '');
    }

    const handleLogout = () => {
        if (confirm('¿Estas seguro de que deseas cerrar sesión?')) {
            router.post('/logout');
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
                    <MenuItem href="/admin" active={currentPath === '/admin'}>
                        <img src={menuIcon} alt="menu" className="w-6 h-6 object-contain" />
                        <span>Menu Principal</span>
                    </MenuItem>
                    <MenuItem href="/admin/inventory" active={currentPath === '/admin/inventory'}>
                        <img src={inventoryIcon} alt="inventario" className="w-6 h-6 object-contain" />
                        <span>Inventario</span>
                    </MenuItem>
                    <MenuItem href={route('admin.orders.index')} active={currentPath === '/admin/pedidos'}>
                        <img src={pedidosIcon} alt="pedidos" className="w-6 h-6 object-contain" />
                        <span>Pedidos</span>
                    </MenuItem>
                    <MenuItem>
                        <img src={clientesIcon} alt="clientes" className="w-6 h-6 object-contain" />
                        <span>Clientes</span>
                    </MenuItem>
                    <MenuItem>
                        <img src={reportesIcon} alt="reportes" className="w-6 h-6 object-contain" />
                        <span>Reportes</span>
                    </MenuItem>
                    <MenuItem>
                        <img src={configuracionIcon} alt="configuracion" className="w-6 h-6 object-contain" />
                        <span>Configuración</span>
                    </MenuItem>
                </nav>

                <div className="mt-6">
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-4 py-3 rounded-md hover:bg-gray-100 text-left"
                    >
                        <img src={cerrarIcon} alt="cerrar sesion" className="w-6 h-6 object-contain" />
                        <span>Cerrar Sesión</span>
                    </button>
                </div>
            </div>
        </aside>
    );
}
