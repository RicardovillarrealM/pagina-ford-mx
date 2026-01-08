import React from 'react';
import { router, usePage } from '@inertiajs/react';
import { User } from 'lucide-react';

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

    return (
        <header className="mb-6">
            <div className="bg-white rounded-lg p-6 shadow-sm flex items-center justify-between transition-colors duration-300">
                <h1 className="text-2xl font-semibold text-gray-900">{title}</h1>

                <div className="flex items-center gap-4">


                    <div className="text-right">
                        <div className="font-semibold text-gray-900">{user?.name || 'Administrador'}</div>
                        <div className="text-xs text-gray-500">{user?.email || 'admin@zapata.com'}</div>
                    </div>
                    <button
                        onClick={handleProfileClick}
                        className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center hover:bg-gray-300 transition-colors overflow-hidden"
                        title="Configuración de perfil"
                    >
                        {avatarSrc ? (
                            <img
                                src={avatarSrc.startsWith('http') ? avatarSrc : `/storage/${avatarSrc}`}
                                alt="Avatar"
                                className="w-full h-full object-cover"
                            />
                        ) : (
                            <span className="text-sm font-semibold text-gray-700">
                                {user?.name?.charAt(0).toUpperCase() || 'A'}
                            </span>
                        )}
                    </button>
                </div>
            </div>
        </header>
    );
}
