import { Head, usePage } from '@inertiajs/react';
import Header from '@/Components/Header';
import Footer from '@/Components/Footer';
import Chatbot from '@/Components/Chatbot';
import { useCart } from '@/Contexts/CartContext';
import { useVehicle } from '@/Contexts/VehicleContext';
import { useEffect } from 'react';

type Props = {
  title?: string;
  children: React.ReactNode;
  showNav?: boolean;
  className?: string;
};

interface User {
  id?: number;
  name: string;
  email: string;
}

export default function BaseLayout({
  title,
  children,
  showNav = true,
  className = '',
}: Props) {
  const { auth } = usePage().props as { auth: { user: User | null } };
  const { setAuthUser } = useCart();
  const { clearVehicle } = useVehicle();

  useEffect(() => {
    setAuthUser(auth.user);
  }, [auth.user, setAuthUser]);

  useEffect(() => {
    const loggedInUser = auth?.user?.id || null;
    const lastUser = sessionStorage.getItem('last_auth_user_id');

    // Clear active vehicle if transitioning from guest to logged-in user
    if (loggedInUser !== null && lastUser === 'guest') {
      clearVehicle();
    }

    // Keep track of the authentication state in sessionStorage
    sessionStorage.setItem('last_auth_user_id', loggedInUser ? String(loggedInUser) : 'guest');
  }, [auth?.user?.id, clearVehicle]);

  return (
    <>
      <Head title={title ?? 'Ford'} />

      <div className="min-h-screen flex flex-col bg-white dark:bg-gray-950 text-gray-900 dark:text-gray-100 transition-colors duration-300">
        {showNav && (
          <div className="w-full border-b border-gray-100">
            <Header title={title} />
          </div>
        )}

        {/* main will expand to fill available space so footer stays at the bottom */}
        <main className={`flex-1 mx-auto w-full max-w-7xl px-4 py-6 ${className}`}>
          {children}
        </main>

        {/* optional spacer to push footer further down. Change the class below to adjust:
            examples: h-24 (96px), h-32 (128px), h-48 (192px), h-64 (256px)
            or replace with inline style: style={{ height: '300px' }} */}
        <div className="h-24" aria-hidden="true" />

        {/* ensure footer is pushed to the bottom when main has little content */}
        <div className="mt-auto">
          <Footer />
        </div>
      </div>
      <Chatbot />
    </>
  );
}
