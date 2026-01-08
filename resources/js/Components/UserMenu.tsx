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
    <div className="relative flex items-center gap-[clamp(0.5rem,0.75vw,1rem)]" ref={menuRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-[clamp(2rem,2.5rem,3rem)] h-[clamp(2rem,2.5rem,3rem)] flex items-center justify-center rounded-lg bg-white dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors flex-shrink-0"
      >
        <User className="w-[clamp(1.25rem,1.75rem,2rem)] h-[clamp(1.25rem,1.75rem,2rem)] text-artra-navy dark:text-gray-300" />
      </button>

      {!isLogged && (
        <Link
          href={route('login')}
          className="px-[clamp(0.75rem,1rem,1.25rem)] py-[clamp(0.4rem,0.5rem,0.75rem)] bg-[#060357] dark:bg-blue-600 text-white text-[clamp(0.75rem,0.85rem,1rem)] font-medium rounded-lg hover:bg-[#04024a] dark:hover:bg-blue-700 transition-colors whitespace-nowrap flex-shrink-0"
        >
          Iniciar sesión
        </Link>
      )}

      {isOpen && (
        <div className="absolute right-0 top-[60px] z-50">
          {/* Arrow */}
          <div className="absolute -top-3 right-4 w-0 h-0 border-l-[12px] border-l-transparent border-r-[12px] border-r-transparent border-b-[12px] border-b-artra-blue dark:border-b-indigo-500"></div>

          <div className="w-[268px] bg-white dark:bg-gray-800 border-2 border-artra-blue dark:border-indigo-500 rounded-2xl shadow-lg overflow-hidden">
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
