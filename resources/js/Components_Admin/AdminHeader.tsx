import React from 'react';
import { router, usePage } from '@inertiajs/react';
import { Menu } from 'lucide-react';

interface UserType {
    name: string;
    email: string;
    avatar?: string;
}

export default function AdminHeader({ title = 'Menú de Administrador' }: { title?: string }) {
    const { auth } = usePage().props as { auth?: { user: UserType } };
    const user = auth?.user;
    const avatarSrc = user?.avatar || (user as any)?.profile_photo_url || null;

    const handleProfileClick = () => {
        router.visit(route('admin.profile'));
    };

    const handleToggleSidebar = () => {
        window.dispatchEvent(new CustomEvent('admin-toggle-sidebar'));
    };

    return (
        <header className="mb-6">
            <div className="bg-white dark:bg-gray-800 rounded-xl p-4 sm:p-5 shadow-sm flex items-center justify-between gap-3 transition-colors duration-300 border border-gray-100 dark:border-gray-700">
                {/* Left section: Hamburger button (mobile only) + Title */}
                <div className="flex items-center gap-3 min-w-0">
                    <button
                        type="button"
                        onClick={handleToggleSidebar}
                        className="lg:hidden p-2 -ml-1 rounded-lg text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors"
                        aria-label="Abrir menú de navegación"
                    >
                        <Menu className="w-6 h-6" />
                    </button>

                    <h1 className="text-lg sm:text-2xl font-bold text-gray-900 dark:text-white truncate">
                        {title}
                    </h1>
                </div>

                {/* Right section: User info + Avatar */}
                <div className="flex items-center gap-3 flex-shrink-0">
                    <div className="text-right hidden sm:block">
                        <div className="font-semibold text-gray-900 dark:text-white text-sm">
                            {user?.name || 'Administrador'}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400 truncate max-w-[150px]">
                            {user?.email || 'admin@zapata.com'}
                        </div>
                    </div>

                    <button
                        onClick={handleProfileClick}
                        className="w-10 h-10 bg-indigo-50 dark:bg-gray-700 border border-indigo-100 dark:border-gray-600 rounded-full flex items-center justify-center hover:ring-2 hover:ring-indigo-500 transition-all overflow-hidden flex-shrink-0"
                        title="Configuración de perfil"
                    >
                        {avatarSrc ? (
                            <img
                                src={avatarSrc.startsWith('http') ? avatarSrc : `/storage/${avatarSrc}`}
                                alt="Avatar"
                                className="w-full h-full object-cover"
                            />
                        ) : (
                            <span className="text-sm font-bold text-indigo-700 dark:text-indigo-300">
                                {user?.name?.charAt(0).toUpperCase() || 'A'}
                            </span>
                        )}
                    </button>
                </div>
            </div>
        </header>
    );
}
