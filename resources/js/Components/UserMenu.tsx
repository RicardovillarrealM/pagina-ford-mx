import ConfirmDialog from '@/Components/ConfirmDialog';
import { Link, router, usePage } from '@inertiajs/react';
import { HelpCircle, LogIn, LogOut, Settings, ShoppingBag, User } from 'lucide-react';
import { MouseEvent as ReactMouseEvent, useEffect, useRef, useState } from 'react';
import { useVehicle } from '@/Contexts/VehicleContext';
import { useCart } from '@/Contexts/CartContext';

export default function UserMenu(): JSX.Element {
  const [isOpen, setIsOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const { clearVehicle } = useVehicle();
  const { clearCart } = useCart(); // Get clearCart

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
    clearVehicle(); // Clear vehicle data on logout
    clearCart();    // Clear cart data on logout
    router.post(route('logout'), {}, {
      onFinish: () => setShowLogoutConfirm(false),
    });
  };
  return (
    <div className="relative flex items-center gap-1.5 sm:gap-2" ref={menuRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-9 h-9 flex items-center justify-center rounded-lg bg-white dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors flex-shrink-0"
        aria-label="Menú de usuario"
      >
        <User className="w-5 h-5 text-[#060357] dark:text-gray-300" />
      </button>

      {!isLogged && (
        <Link
          href={route('login')}
          className="hidden sm:inline-flex px-3 py-1.5 bg-[#060357] dark:bg-blue-600 text-white text-xs font-semibold rounded-lg hover:bg-[#04024a] dark:hover:bg-blue-700 transition-colors whitespace-nowrap flex-shrink-0"
        >
          Iniciar sesión
        </Link>
      )}

      {isOpen && (
        <div className="absolute right-0 top-full mt-2 z-50">
          {/* Arrow */}
          <div className="absolute -top-2 right-3 w-0 h-0 border-l-[8px] border-l-transparent border-r-[8px] border-r-transparent border-b-[8px] border-b-[#060357] dark:border-b-indigo-500"></div>

          <div className="w-[250px] sm:w-[268px] bg-white dark:bg-gray-800 border-2 border-[#060357] dark:border-indigo-500 rounded-2xl shadow-xl overflow-hidden">
            {isLogged ? (
              // Logged In Menu
              <div>
                <Link
                  href={route('profile.edit')}
                  className="w-full h-14 px-4 flex items-center gap-4 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors border-b border-gray-100 dark:border-gray-700"
                  onClick={() => setIsOpen(false)}
                >
                  <div className={`w-[50px] h-[50px] flex items-center justify-center rounded-2xl ${user.avatar ? 'overflow-hidden' : 'bg-artra-lighter-blue/20 dark:bg-gray-700'}`}>
                    {user.avatar ? (
                      <img src={user.avatar} alt="Profile" className="w-full h-full object-cover" />
                    ) : (
                      <User className="w-7 h-7 text-artra-navy dark:text-gray-300" />
                    )}
                  </div>
                  <span className="text-artra-dark-navy dark:text-gray-100 text-lg font-medium">
                    {user?.name || 'Cuenta'}
                  </span>
                </Link>

                <Link
                  href={route('profile.edit')}
                  className="w-full h-14 px-4 flex items-center gap-4 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors border-b border-gray-100 dark:border-gray-700"
                  onClick={() => setIsOpen(false)}
                >
                  <div className="w-[50px] h-[50px] flex items-center justify-center rounded-2xl bg-artra-lighter-blue/20 dark:bg-gray-700">
                    <Settings className="w-7 h-7 text-artra-navy dark:text-gray-300" />
                  </div>
                  <span className="text-artra-dark-navy dark:text-gray-100 text-lg font-medium">
                    Configuraciones
                  </span>
                </Link>

                <Link
                  href={route('orders.index')}
                  className="w-full h-14 px-4 flex items-center gap-4 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors border-b border-gray-100 dark:border-gray-700"
                  onClick={() => setIsOpen(false)}
                >
                  <div className="w-[50px] h-[50px] flex items-center justify-center rounded-2xl bg-artra-lighter-blue/20 dark:bg-gray-700">
                    <ShoppingBag className="w-7 h-7 text-artra-navy dark:text-gray-300" />
                  </div>
                  <span className="text-artra-dark-navy dark:text-gray-100 text-lg font-medium">
                    Mis compras
                  </span>
                </Link>

                <Link
                  href="/ayuda"
                  className="w-full h-14 px-4 flex items-center gap-4 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors border-b border-gray-100 dark:border-gray-700"
                  onClick={() => setIsOpen(false)}
                >
                  <div className="w-[50px] h-[50px] flex items-center justify-center rounded-2xl bg-artra-lighter-blue/20 dark:bg-gray-700">
                    <HelpCircle className="w-7 h-7 text-artra-navy dark:text-gray-300" />
                  </div>
                  <span className="text-artra-dark-navy dark:text-gray-100 text-lg font-medium">
                    Ayuda
                  </span>
                </Link>

                <button
                  type="button"
                  onClick={openLogoutConfirm}
                  className="w-full h-14 px-4 flex items-center gap-4 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                >
                  <div className="w-[50px] h-[50px] flex items-center justify-center rounded-2xl bg-artra-lighter-blue/35 dark:bg-gray-700">
                    <LogOut className="w-7 h-7 text-artra-navy dark:text-gray-300" />
                  </div>
                  <span className="text-artra-dark-navy dark:text-gray-100 text-lg font-medium">
                    Cerrar sesión
                  </span>
                </button>
              </div>
            ) : (
              // Logged Out Menu
              <div>
                <Link
                  href="/ayuda"
                  className="w-full h-14 px-4 flex items-center gap-4 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors border-b border-gray-100 dark:border-gray-700"
                  onClick={() => setIsOpen(false)}
                >
                  <div className="w-[50px] h-[50px] flex items-center justify-center rounded-2xl bg-artra-lighter-blue/20 dark:bg-gray-700">
                    <HelpCircle className="w-7 h-7 text-artra-navy dark:text-gray-300" />
                  </div>
                  <span className="text-artra-dark-navy dark:text-gray-100 text-lg font-medium">
                    Ayuda
                  </span>
                </Link>

                <Link
                  href={route('login')}
                  as="button"
                  onClick={() => setIsOpen(false)}
                  className="w-full h-14 px-4 flex items-center gap-4 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  <div className="w-[50px] h-[50px] flex items-center justify-center rounded-2xl bg-artra-lighter-blue/35 dark:bg-gray-700">
                    <LogIn className="w-7 h-7 text-artra-navy dark:text-gray-300" />
                  </div>
                  <span className="text-artra-dark-navy dark:text-gray-100 text-lg font-medium">
                    Iniciar sesión
                  </span>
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
