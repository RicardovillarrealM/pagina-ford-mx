import React, { useState, useRef } from 'react';
import { Head, router, usePage } from '@inertiajs/react';
import Sidebar from '@/Components_Admin/Sidebar';
import { User, Edit2, X, Eye, EyeOff, LogOut, AlertCircle } from 'lucide-react';

interface User {
    name: string;
    email: string;
    phone?: string;
    avatar?: string;
}

interface EditPersonalData {
    name: string;
    phone: string;
}

interface EditSecurityData {
    email: string;
    current_password: string;
    new_password: string;
    new_password_confirmation: string;
}

export default function AdminProfile() {
    const { auth } = usePage().props as { auth: { user: User } };
    const [user, setUser] = useState<User>(auth.user);
    
    const [showEditPersonal, setShowEditPersonal] = useState(false);
    const [showEditSecurity, setShowEditSecurity] = useState(false);
    const [showLogoutModal, setShowLogoutModal] = useState(false);
    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    
    const [personalData, setPersonalData] = useState<EditPersonalData>({
        name: user.name,
        phone: user.phone || ''
    });
    
    const [securityData, setSecurityData] = useState<EditSecurityData>({
        email: user.email,
        current_password: '',
        new_password: '',
        new_password_confirmation: ''
    });
    
    const [errors, setErrors] = useState<any>({});
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
    const [loading, setLoading] = useState(false);
    
    const fileInputRef = useRef<HTMLInputElement>(null);

    const showToast = (message: string, type: 'success' | 'error' = 'success') => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 5000);
    };

    const getCsrfToken = () => {
        const token = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
        return token || '';
    };

    const handleAvatarClick = () => {
        fileInputRef.current?.click();
    };

    const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Validar tipo de archivo
        if (!file.type.match(/^image\/(jpeg|jpg|png)$/)) {
            showToast('Solo se permiten archivos JPG, JPEG o PNG', 'error');
            return;
        }

        // Validar tamaño (2MB)
        if (file.size > 2 * 1024 * 1024) {
            showToast('La imagen no debe superar los 2MB', 'error');
            return;
        }

        const formData = new FormData();
        formData.append('avatar', file);
        formData.append('_token', getCsrfToken());

        setLoading(true);

        try {
            const response = await fetch('/admin/profile/avatar', {
                method: 'POST',
                body: formData,
                credentials: 'same-origin',
                headers: {
                    'X-CSRF-TOKEN': getCsrfToken(),
                },
            });

            const data = await response.json();

            if (response.ok) {
                setUser({ ...user, avatar: data.avatar });
                showToast(data.message);
                // Recargar la página para actualizar el avatar en el header
                setTimeout(() => router.reload(), 1000);
            } else {
                showToast(data.message || 'Error al actualizar la foto', 'error');
            }
        } catch (error) {
            showToast('Error al actualizar la foto de perfil', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleUpdatePersonal = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrors({});
        setLoading(true);

        try {
            const response = await fetch('/admin/profile/personal', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': getCsrfToken(),
                },
                body: JSON.stringify(personalData),
                credentials: 'same-origin',
            });

            const data = await response.json();

            if (response.ok) {
                setUser(data.user);
                setShowEditPersonal(false);
                showToast(data.message);
            } else {
                setErrors(data.errors || {});
                showToast('Error al actualizar los datos', 'error');
            }
        } catch (error) {
            showToast('Error al actualizar los datos personales', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateSecurity = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrors({});
        setLoading(true);

        try {
            const response = await fetch('/admin/profile/security', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': getCsrfToken(),
                },
                body: JSON.stringify(securityData),
                credentials: 'same-origin',
            });

            const data = await response.json();

            if (response.ok) {
                setUser(data.user);
                setShowEditSecurity(false);
                setSecurityData({
                    email: data.user.email,
                    current_password: '',
                    new_password: '',
                    new_password_confirmation: ''
                });
                showToast(data.message);
            } else {
                setErrors(data.errors || {});
                showToast('Error al actualizar los datos de seguridad', 'error');
            }
        } catch (error) {
            showToast('Error al actualizar los datos de seguridad', 'error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <Head title="Perfil - Administrador" />
            
            <div className="flex bg-gray-50 min-h-screen">
                <Sidebar />
                
                <main className="flex-1 p-4 md:p-8">
                    {/* Toast */}
                    {toast && (
                        <div className={`fixed top-4 right-4 z-50 px-6 py-3 rounded-lg shadow-lg ${
                            toast.type === 'success' ? 'bg-green-500' : 'bg-red-500'
                        } text-white animate-fade-in-down`}>
                            {toast.message}
                        </div>
                    )}

                    {/* Header */}
                    <div className="bg-white rounded-lg shadow-sm p-6 mb-6 flex items-center justify-between">
                        <h1 className="text-3xl font-bold text-gray-900">Perfil</h1>
                        
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center overflow-hidden">
                                {user.avatar ? (
                                    <img 
                                        src={`/storage/${user.avatar}`} 
                                        alt="Avatar" 
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <User className="w-6 h-6 text-gray-600" />
                                )}
                            </div>
                            <div className="text-right">
                                <div className="font-semibold text-gray-900">{user.name}</div>
                                <div className="text-sm text-gray-500">{user.email}</div>
                            </div>
                        </div>
                    </div>

                    {/* Mis datos */}
                    <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-bold text-gray-900">Mis datos</h2>
                            <button
                                onClick={() => setShowEditPersonal(true)}
                                className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium"
                            >
                                <Edit2 className="w-4 h-4" />
                                Editar
                            </button>
                        </div>

                        <div className="flex items-start gap-6">
                            {/* Avatar */}
                            <div className="flex flex-col items-center gap-3">
                                <div className="w-24 h-24 bg-indigo-100 rounded-full flex items-center justify-center border-4 border-indigo-200 overflow-hidden">
                                    {user.avatar ? (
                                        <img 
                                            src={`/storage/${user.avatar}`} 
                                            alt="Avatar" 
                                            className="w-full h-full object-cover"
                                        />
                                    ) : (
                                        <User className="w-12 h-12 text-indigo-600" />
                                    )}
                                </div>
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/jpeg,image/jpg,image/png"
                                    onChange={handleAvatarChange}
                                    className="hidden"
                                />
                                <button 
                                    onClick={handleAvatarClick}
                                    disabled={loading}
                                    className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition disabled:opacity-50"
                                >
                                    {loading ? 'Subiendo...' : 'Subir nueva foto'}
                                </button>
                                <p className="text-xs text-gray-500">JPG, PNG O JPEG</p>
                            </div>

                            {/* Información personal */}
                            <div className="flex-1 space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Nombre:</label>
                                    <div className="text-base text-gray-900">{user.name}</div>
                                </div>
                                
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Número de teléfono:</label>
                                    <div className="text-base text-gray-900">{user.phone || '(No especificado)'}</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Correo y contraseña */}
                    <div className="bg-white rounded-lg shadow-sm p-6">
                        <h2 className="text-xl font-bold text-gray-900 mb-6">Correo y contraseña</h2>

                        <div className="space-y-6">
                            {/* Correo electrónico */}
                            <div className="flex items-center justify-between">
                                <div className="flex-1">
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Correo electrónico:</label>
                                    <div className="text-base text-gray-900">{user.email}</div>
                                </div>
                                <button
                                    onClick={() => setShowEditSecurity(true)}
                                    className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium"
                                >
                                    <Edit2 className="w-4 h-4" />
                                    Editar
                                </button>
                            </div>

                            <div className="border-t border-gray-200 pt-6"></div>

                            {/* Contraseña */}
                            <div className="flex items-center justify-between">
                                <div className="flex-1">
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Contraseña:</label>
                                    <div className="text-base text-gray-900">****************</div>
                                </div>
                                <button
                                    onClick={() => setShowEditSecurity(true)}
                                    className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium"
                                >
                                    <Edit2 className="w-4 h-4" />
                                    Editar
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Botón cerrar sesión */}
                    <div className="mt-8 flex justify-center">
                        <button
                            onClick={() => setShowLogoutModal(true)}
                            className="bg-red-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-red-700 transition flex items-center gap-2"
                        >
                            <LogOut className="w-5 h-5" />
                            Cerrar sesión
                        </button>
                    </div>
                </main>
            </div>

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
                                    onClick={() => router.post('/logout')}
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

            {/* Modal Editar Datos Personales */}
            {showEditPersonal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-xl font-bold text-gray-900">Editar Datos Personales</h3>
                            <button
                                onClick={() => setShowEditPersonal(false)}
                                className="text-gray-400 hover:text-gray-600"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleUpdatePersonal} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Nombre *
                                </label>
                                <input
                                    type="text"
                                    value={personalData.name}
                                    onChange={(e) => setPersonalData({ ...personalData, name: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                    required
                                />
                                {errors.name && (
                                    <p className="text-red-500 text-sm mt-1">{errors.name[0]}</p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Teléfono
                                </label>
                                <input
                                    type="tel"
                                    value={personalData.phone}
                                    onChange={(e) => setPersonalData({ ...personalData, phone: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                    placeholder="10 dígitos"
                                />
                                {errors.phone && (
                                    <p className="text-red-500 text-sm mt-1">{errors.phone[0]}</p>
                                )}
                            </div>

                            <div className="flex gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setShowEditPersonal(false)}
                                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition"
                                    disabled={loading}
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition disabled:opacity-50"
                                    disabled={loading}
                                >
                                    {loading ? 'Guardando...' : 'Guardar'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal Editar Seguridad */}
            {showEditSecurity && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-xl font-bold text-gray-900">Editar Seguridad</h3>
                            <button
                                onClick={() => setShowEditSecurity(false)}
                                className="text-gray-400 hover:text-gray-600"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleUpdateSecurity} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Correo electrónico *
                                </label>
                                <input
                                    type="email"
                                    value={securityData.email}
                                    onChange={(e) => setSecurityData({ ...securityData, email: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                    required
                                />
                                {errors.email && (
                                    <p className="text-red-500 text-sm mt-1">{errors.email[0]}</p>
                                )}
                            </div>

                            <div className="border-t border-gray-200 pt-4 mt-4">
                                <p className="text-sm text-gray-600 mb-4">
                                    Deja estos campos vacíos si no deseas cambiar tu contraseña
                                </p>
                                
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Contraseña actual
                                        </label>
                                        <div className="relative">
                                            <input
                                                type={showCurrentPassword ? "text" : "password"}
                                                value={securityData.current_password}
                                                onChange={(e) => setSecurityData({ ...securityData, current_password: e.target.value })}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent pr-10"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                                                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                            >
                                                {showCurrentPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                            </button>
                                        </div>
                                        {errors.current_password && (
                                            <p className="text-red-500 text-sm mt-1">{errors.current_password[0]}</p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Nueva contraseña
                                        </label>
                                        <div className="relative">
                                            <input
                                                type={showNewPassword ? "text" : "password"}
                                                value={securityData.new_password}
                                                onChange={(e) => setSecurityData({ ...securityData, new_password: e.target.value })}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent pr-10"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowNewPassword(!showNewPassword)}
                                                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                            >
                                                {showNewPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                            </button>
                                        </div>
                                        {errors.new_password && (
                                            <p className="text-red-500 text-sm mt-1">{errors.new_password[0]}</p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Confirmar nueva contraseña
                                        </label>
                                        <div className="relative">
                                            <input
                                                type={showConfirmPassword ? "text" : "password"}
                                                value={securityData.new_password_confirmation}
                                                onChange={(e) => setSecurityData({ ...securityData, new_password_confirmation: e.target.value })}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent pr-10"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                            >
                                                {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="flex gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setShowEditSecurity(false)}
                                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition"
                                    disabled={loading}
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition disabled:opacity-50"
                                    disabled={loading}
                                >
                                    {loading ? 'Guardando...' : 'Guardar'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
}
