import ConfirmDialog from '@/Components/ConfirmDialog';
import { Link, router, usePage } from '@inertiajs/react';
import { HelpCircle, LogIn, LogOut, Settings, ShoppingBag, User, ChevronDown } from 'lucide-react';
import { MouseEvent as ReactMouseEvent, useEffect, useRef, useState } from 'react';
import { useVehicle } from '@/Contexts/VehicleContext';
import { useCart } from '@/Contexts/CartContext';

export default function UserMenu(): JSX.Element {
  const [isOpen, setIsOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const { clearVehicle } = useVehicle();
  const { clearCart } = useCart();

  const { props } = usePage<any>();
  const user = props?.auth?.user ?? null;
  const isLogged = !!user;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const openLogoutConfirm = (event?: ReactMouseEvent) => {
    if (event) {
      event.preventDefault();
    }
    setIsOpen(false);
    setShowLogoutConfirm(true);
  };

  const handleLogout = () => {
    clearVehicle();
    clearCart();
    router.post(route('logout'), {}, {
      onFinish: () => setShowLogoutConfirm(false),
    });
  };

  return (
    <div className="relative flex items-center" ref={menuRef}>
      {isLogged ? (
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-2 p-1.5 sm:px-3 sm:py-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-all text-[#060357] dark:text-gray-200 border border-transparent sm:border-gray-200"
          aria-label="Menú de usuario"
        >
          <div className="w-8 h-8 rounded-lg bg-[#060357] text-white flex items-center justify-center font-bold text-xs shadow-sm flex-shrink-0">
            {user.avatar ? (
              <img src={user.avatar} alt={user.name} className="w-full h-full object-cover rounded-lg" />
            ) : (
              (user.name || 'U').charAt(0).toUpperCase()
            )}
          </div>
          <div className="hidden xl:flex flex-col text-left">
            <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider leading-none">Mi Cuenta</span>
            <span className="font-bold text-xs text-[#060357] max-w-[90px] truncate leading-tight mt-0.5">
              {(user.name || 'Usuario').split(' ')[0]}
            </span>
          </div>
          <ChevronDown size={14} className="text-gray-400 hidden sm:block ml-0.5" />
        </button>
      ) : (
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="sm:hidden p-2 rounded-lg hover:bg-gray-100 text-[#060357] transition-colors"
            aria-label="Abrir opciones de usuario"
          >
            <User className="w-5 h-5" />
          </button>

          <Link
            href={route('login')}
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#060357] hover:bg-blue-900 text-white text-xs font-bold rounded-xl transition-all shadow-sm tracking-wide whitespace-nowrap"
          >
            <User className="w-4 h-4" />
            <span>Iniciar sesión</span>
          </Link>
        </div>
      )}

      {isOpen && (
        <div className="absolute right-0 top-full mt-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
          <div className="w-[260px] bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl shadow-2xl overflow-hidden py-1">
            {isLogged ? (
              <div>
                <div className="px-4 py-3 bg-gray-50 dark:bg-gray-900 border-b border-gray-100 dark:border-gray-700">
                  <p className="text-xs text-gray-500 font-medium">Conectado como</p>
                  <p className="text-sm font-bold text-[#060357] dark:text-white truncate">{user.name}</p>
                  <p className="text-[11px] text-gray-400 truncate">{user.email}</p>
                </div>

                <Link
                  href={route('profile.edit')}
                  className="w-full px-4 py-2.5 flex items-center gap-3 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-xs font-medium text-gray-700 dark:text-gray-200"
                  onClick={() => setIsOpen(false)}
                >
                  <Settings className="w-4 h-4 text-[#060357]" />
                  <span>Mi Perfil & Ajustes</span>
                </Link>

                <Link
                  href={route('orders.index')}
                  className="w-full px-4 py-2.5 flex items-center gap-3 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-xs font-medium text-gray-700 dark:text-gray-200"
                  onClick={() => setIsOpen(false)}
                >
                  <ShoppingBag className="w-4 h-4 text-[#060357]" />
                  <span>Mis Compras y Pedidos</span>
                </Link>

                <Link
                  href="/ayuda"
                  className="w-full px-4 py-2.5 flex items-center gap-3 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-xs font-medium text-gray-700 dark:text-gray-200 border-b border-gray-100 dark:border-gray-700"
                  onClick={() => setIsOpen(false)}
                >
                  <HelpCircle className="w-4 h-4 text-[#060357]" />
                  <span>Centro de Ayuda</span>
                </Link>

                <button
                  type="button"
                  onClick={openLogoutConfirm}
                  className="w-full px-4 py-2.5 flex items-center gap-3 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors text-xs font-bold text-red-600"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Cerrar sesión</span>
                </button>
              </div>
            ) : (
              <div>
                <div className="p-3 border-b border-gray-100 dark:border-gray-700">
                  <Link
                    href={route('login')}
                    onClick={() => setIsOpen(false)}
                    className="w-full py-2 bg-[#060357] text-white text-center font-bold text-xs rounded-xl block hover:bg-blue-900 transition-colors shadow-sm"
                  >
                    Iniciar sesión
                  </Link>
                  <Link
                    href={route('register')}
                    onClick={() => setIsOpen(false)}
                    className="w-full py-1.5 mt-1.5 text-center font-semibold text-xs text-[#060357] hover:underline block"
                  >
                    ¿No tienes cuenta? Regístrate
                  </Link>
                </div>

                <Link
                  href="/ayuda"
                  className="w-full px-4 py-2.5 flex items-center gap-3 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-xs font-medium text-gray-700 dark:text-gray-200"
                  onClick={() => setIsOpen(false)}
                >
                  <HelpCircle className="w-4 h-4 text-[#060357]" />
                  <span>Centro de Ayuda</span>
                </Link>
              </div>
            )}
          </div>
        </div>
      )}

      <ConfirmDialog
        show={showLogoutConfirm}
        title="¿Cerrar sesión?"
        description="Se cerrará tu sesión actual. Puedes volver a iniciar sesión cuando quieras."
        confirmText="Sí, cerrar sesión"
        cancelText="Cancelar"
        onConfirm={handleLogout}
        onCancel={() => setShowLogoutConfirm(false)}
      />
    </div>
  );
}
