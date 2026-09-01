import React, { useState, useRef } from 'react';
import { Head, router, usePage } from '@inertiajs/react';
import Sidebar from '@/Components_Admin/Sidebar';
import AdminHeader from '@/Components_Admin/AdminHeader';
import { User, Edit2, X, Eye, EyeOff, LogOut, AlertCircle, Trash2 } from 'lucide-react';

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

interface EditEmailData {
    email: string;
    current_password: string;
}

interface EditPasswordData {
    current_password: string;
    new_password: string;
    new_password_confirmation: string;
}

export default function AdminProfile() {
    const { auth } = usePage().props as { auth: { user: User } };
    const [user, setUser] = useState<User>(auth.user);

    const [showEditPersonal, setShowEditPersonal] = useState(false);
    const [showEditEmail, setShowEditEmail] = useState(false);
    const [showEditPasswordModal, setShowEditPasswordModal] = useState(false);

    const [showLogoutModal, setShowLogoutModal] = useState(false);
    const [showDeleteAvatarModal, setShowDeleteAvatarModal] = useState(false);

    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [personalData, setPersonalData] = useState<EditPersonalData>({
        name: user.name,
        phone: user.phone || ''
    });

    const [emailData, setEmailData] = useState<EditEmailData>({
        email: user.email,
        current_password: ''
    });

    const [passwordData, setPasswordData] = useState<EditPasswordData>({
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

    const handleDeleteAvatar = async () => {
        setShowDeleteAvatarModal(false);
        setLoading(true);

        try {
            const response = await fetch('/admin/profile/avatar', {
                method: 'DELETE',
                headers: {
                    'X-CSRF-TOKEN': getCsrfToken(),
                },
                credentials: 'same-origin',
            });

            const data = await response.json();

            if (response.ok) {
                setUser({ ...user, avatar: undefined }); // Limpiar avatar local
                showToast(data.message);
                setTimeout(() => router.reload(), 1000);
            } else {
                showToast(data.message || 'Error al eliminar la foto', 'error');
            }
        } catch (error) {
            showToast('Error al eliminar la foto', 'error');
        } finally {
            setLoading(false);
        }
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

    const handleUpdateEmail = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrors({});
        setLoading(true);

        try {
            const response = await fetch('/admin/profile/email', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': getCsrfToken(),
                },
                body: JSON.stringify(emailData),
                credentials: 'same-origin',
            });

            const data = await response.json();

            if (response.ok) {
                setUser(data.user);
                setShowEditEmail(false);
                setEmailData({ ...emailData, current_password: '' }); // Limpiar pass
                showToast(data.message);
            } else {
                setErrors(data.errors || {});
                showToast('Error al actualizar el correo', 'error');
            }
        } catch (error) {
            showToast('Error al actualizar el correo', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleUpdatePassword = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrors({});
        setLoading(true);

        try {
            const response = await fetch('/admin/profile/password', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': getCsrfToken(),
                },
                body: JSON.stringify(passwordData),
                credentials: 'same-origin',
            });

            const data = await response.json();

            if (response.ok) {
                setShowEditPasswordModal(false);
                setPasswordData({
                    current_password: '',
                    new_password: '',
                    new_password_confirmation: ''
                });
                showToast(data.message);
            } else {
                setErrors(data.errors || {});
                showToast('Error al actualizar la contraseña', 'error');
            }
        } catch (error) {
            showToast('Error al actualizar la contraseña', 'error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <Head title="Perfil - Administrador" />

            <div className="flex bg-gray-50 dark:bg-gray-950 min-h-screen transition-colors duration-300">
                <Sidebar />

                <main className="flex-1 p-3 sm:p-6 lg:p-8 min-w-0 w-full overflow-x-hidden">
                    {/* Toast */}
                    {toast && (
                        <div className={`fixed top-4 right-4 z-50 px-6 py-3 rounded-lg shadow-lg ${toast.type === 'success' ? 'bg-green-500' : 'bg-red-500'
                            } text-white animate-fade-in-down`}>
                            {toast.message}
                        </div>
                    )}

                    {/* Header */}
                    <AdminHeader title="Perfil" />

                    {/* Mis datos */}
                    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-4 sm:p-6 mb-6 transition-colors border border-gray-100 dark:border-gray-700">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white">Mis datos</h2>
                            <button
                                onClick={() => setShowEditPersonal(true)}
                                className="flex items-center gap-2 text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium text-sm"
                            >
                                <Edit2 className="w-4 h-4" />
                                Editar
                            </button>
                        </div>

                        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
                            {/* Avatar */}
                            <div className="flex flex-col items-center gap-3">
                                <div className="w-24 h-24 bg-indigo-100 dark:bg-indigo-900/30 rounded-full flex items-center justify-center border-4 border-indigo-200 dark:border-indigo-800 overflow-hidden flex-shrink-0">
                                    {user.avatar ? (
                                        <img
                                            src={`/storage/${user.avatar}`}
                                            alt="Avatar"
                                            className="w-full h-full object-cover"
                                        />
                                    ) : (
                                        <User className="w-12 h-12 text-indigo-600 dark:text-indigo-400" />
                                    )}
                                </div>
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/jpeg,image/jpg,image/png"
                                    onChange={handleAvatarChange}
                                    className="hidden"
                                />
                                <div className="flex flex-wrap justify-center gap-2 items-start">
                                    <div className="flex flex-col items-center gap-1">
                                        <button
                                            onClick={handleAvatarClick}
                                            disabled={loading}
                                            className="bg-indigo-600 dark:bg-indigo-500 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 dark:hover:bg-indigo-600 transition disabled:opacity-50"
                                        >
                                            {loading ? '...' : (user.avatar ? 'Cambiar foto' : 'Subir foto')}
                                        </button>
                                        <p className="text-xs text-gray-500 dark:text-gray-400">JPG, PNG O JPEG</p>
                                    </div>

                                    {user.avatar && (
                                        <button
                                            onClick={() => setShowDeleteAvatarModal(true)}
                                            disabled={loading}
                                            className="bg-white dark:bg-gray-700 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 px-4 py-2 rounded-lg text-sm font-medium hover:bg-red-50 dark:hover:bg-red-900/20 transition disabled:opacity-50 flex items-center gap-2"
                                            title="Eliminar foto"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                            Eliminar
                                        </button>
                                    )}
                                </div>
                            </div>

                            {/* Información personal */}
                            <div className="flex-1 w-full space-y-4">
                                <div className="bg-gray-50 dark:bg-gray-700/50 p-3.5 rounded-lg border border-gray-100 dark:border-gray-700">
                                    <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">Nombre:</label>
                                    <div className="text-base font-medium text-gray-900 dark:text-white">{user.name}</div>
                                </div>

                                <div className="bg-gray-50 dark:bg-gray-700/50 p-3.5 rounded-lg border border-gray-100 dark:border-gray-700">
                                    <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">Número de teléfono:</label>
                                    <div className="text-base font-medium text-gray-900 dark:text-white">{user.phone || '(No especificado)'}</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Correo y contraseña */}
                    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-4 sm:p-6 transition-colors border border-gray-100 dark:border-gray-700">
                        <h2 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white mb-6">Correo y contraseña</h2>

                        <div className="space-y-6">
                            {/* Correo electrónico */}
                            <div className="flex items-center justify-between">
                                <div className="flex-1">
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Correo electrónico:</label>
                                    <div className="text-base text-gray-900 dark:text-white">{user.email}</div>
                                </div>
                                <button
                                    onClick={() => setShowEditEmail(true)}
                                    className="flex items-center gap-2 text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium"
                                >
                                    <Edit2 className="w-4 h-4" />
                                    Editar
                                </button>
                            </div>

                            <div className="border-t border-gray-200 dark:border-gray-700 pt-6"></div>

                            {/* Contraseña */}
                            <div className="flex items-center justify-between">
                                <div className="flex-1">
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Contraseña:</label>
                                    <div className="text-base text-gray-900 dark:text-white">****************</div>
                                </div>
                                <button
                                    onClick={() => setShowEditPasswordModal(true)}
                                    className="flex items-center gap-2 text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium"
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
                            className="bg-red-600 dark:bg-red-500 text-white px-6 py-3 rounded-lg font-medium hover:bg-red-700 dark:hover:bg-red-600 transition flex items-center gap-2"
                        >
                            <LogOut className="w-5 h-5" />
                            Cerrar sesión
                        </button>
                    </div>
                </main>
            </div>

            {/* Modal Cerrar Sesión */}
            {showLogoutModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
                    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-md w-full p-6 animate-in fade-in zoom-in duration-200 border border-gray-100 dark:border-gray-700">
                        <div className="flex flex-col items-center text-center">
                            <div className="w-16 h-16 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mb-4">
                                <AlertCircle className="w-8 h-8 text-red-600 dark:text-red-400" />
                            </div>

                            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                                ¿Cerrar sesión?
                            </h3>

                            <p className="text-gray-600 dark:text-gray-300 mb-6">
                                ¿Estás seguro de que deseas cerrar sesión? Tendrás que iniciar sesión nuevamente para acceder al panel de administración.
                            </p>

                            <div className="flex gap-3 w-full">
                                <button
                                    onClick={() => setShowLogoutModal(false)}
                                    className="flex-1 px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-200 font-medium hover:bg-gray-50 dark:hover:bg-gray-700 transition"
                                >
                                    Cancelar
                                </button>
                                <button
                                    onClick={() => router.post('/logout')}
                                    className="flex-1 px-4 py-3 bg-red-600 dark:bg-red-500 text-white rounded-lg font-medium hover:bg-red-700 dark:hover:bg-red-600 transition flex items-center justify-center gap-2"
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
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
                    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-md w-full p-6 animate-in fade-in zoom-in duration-200 border border-gray-100 dark:border-gray-700">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-xl font-bold text-gray-900 dark:text-white">Editar Datos Personales</h3>
                            <button
                                onClick={() => setShowEditPersonal(false)}
                                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleUpdatePersonal} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Nombre *
                                </label>
                                <input
                                    type="text"
                                    value={personalData.name}
                                    onChange={(e) => setPersonalData({ ...personalData, name: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                    required
                                />
                                {errors.name && (
                                    <p className="text-red-500 text-sm mt-1">{errors.name[0]}</p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Teléfono
                                </label>
                                <input
                                    type="tel"
                                    value={personalData.phone}
                                    onChange={(e) => setPersonalData({ ...personalData, phone: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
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
                                    className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 transition"
                                    disabled={loading}
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 px-4 py-2 bg-indigo-600 dark:bg-indigo-500 text-white rounded-lg hover:bg-indigo-700 dark:hover:bg-indigo-600 transition disabled:opacity-50"
                                    disabled={loading}
                                >
                                    {loading ? 'Guardando...' : 'Guardar'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal Editar Correo */}
            {showEditEmail && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
                    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-md w-full p-6 animate-in fade-in zoom-in duration-200 border border-gray-100 dark:border-gray-700">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-xl font-bold text-gray-900 dark:text-white">Editar Correo Electrónico</h3>
                            <button
                                onClick={() => setShowEditEmail(false)}
                                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleUpdateEmail} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Correo electrónico *
                                </label>
                                <input
                                    type="email"
                                    value={emailData.email}
                                    onChange={(e) => setEmailData({ ...emailData, email: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                    required
                                />
                                {errors.email && (
                                    <p className="text-red-500 text-sm mt-1">{errors.email[0]}</p>
                                )}
                            </div>

                            <div className="pt-2">
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Contraseña actual (para confirmar) *
                                </label>
                                <div className="relative">
                                    <input
                                        type={showCurrentPassword ? "text" : "password"}
                                        value={emailData.current_password}
                                        onChange={(e) => setEmailData({ ...emailData, current_password: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent pr-10 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                                    >
                                        {showCurrentPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                    </button>
                                </div>
                                {errors.current_password && (
                                    <p className="text-red-500 text-sm mt-1">{errors.current_password[0]}</p>
                                )}
                            </div>

                            <div className="flex gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setShowEditEmail(false)}
                                    className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 transition"
                                    disabled={loading}
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 px-4 py-2 bg-indigo-600 dark:bg-indigo-500 text-white rounded-lg hover:bg-indigo-700 dark:hover:bg-indigo-600 transition disabled:opacity-50"
                                    disabled={loading}
                                >
                                    {loading ? 'Guardando...' : 'Guardar'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal Editar Contraseña */}
            {showEditPasswordModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
                    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-md w-full p-6 animate-in fade-in zoom-in duration-200 border border-gray-100 dark:border-gray-700">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-xl font-bold text-gray-900 dark:text-white">Cambiar Contraseña</h3>
                            <button
                                onClick={() => setShowEditPasswordModal(false)}
                                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleUpdatePassword} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Contraseña actual *
                                </label>
                                <div className="relative">
                                    <input
                                        type={showCurrentPassword ? "text" : "password"}
                                        value={passwordData.current_password}
                                        onChange={(e) => setPasswordData({ ...passwordData, current_password: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent pr-10 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                                    >
                                        {showCurrentPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                    </button>
                                </div>
                                {errors.current_password && (
                                    <p className="text-red-500 text-sm mt-1">{errors.current_password[0]}</p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Nueva contraseña *
                                </label>
                                <div className="relative">
                                    <input
                                        type={showNewPassword ? "text" : "password"}
                                        value={passwordData.new_password}
                                        onChange={(e) => setPasswordData({ ...passwordData, new_password: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent pr-10 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowNewPassword(!showNewPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                                    >
                                        {showNewPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                    </button>
                                </div>
                                {errors.new_password && (
                                    <p className="text-red-500 text-sm mt-1">{errors.new_password[0]}</p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Confirmar nueva contraseña *
                                </label>
                                <div className="relative">
                                    <input
                                        type={showConfirmPassword ? "text" : "password"}
                                        value={passwordData.new_password_confirmation}
                                        onChange={(e) => setPasswordData({ ...passwordData, new_password_confirmation: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent pr-10 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                                    >
                                        {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                    </button>
                                </div>
                            </div>

                            <div className="flex gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setShowEditPasswordModal(false)}
                                    className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 transition"
                                    disabled={loading}
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 px-4 py-2 bg-indigo-600 dark:bg-indigo-500 text-white rounded-lg hover:bg-indigo-700 dark:hover:bg-indigo-600 transition disabled:opacity-50"
                                    disabled={loading}
                                >
                                    {loading ? 'Guardando...' : 'Guardar'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
            {/* Modal Eliminar Foto */}
            {showDeleteAvatarModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
                    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-md w-full p-6 animate-in fade-in zoom-in duration-200 border border-gray-100 dark:border-gray-700">
                        <div className="flex flex-col items-center text-center">
                            <div className="w-16 h-16 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mb-4">
                                <AlertCircle className="w-8 h-8 text-red-600 dark:text-red-400" />
                            </div>

                            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                                ¿Eliminar foto de perfil?
                            </h3>

                            <p className="text-gray-600 dark:text-gray-300 mb-6">
                                ¿Estás seguro de que quieres eliminar tu foto de perfil? Esta acción no se puede deshacer.
                            </p>

                            <div className="flex gap-3 w-full">
                                <button
                                    onClick={() => setShowDeleteAvatarModal(false)}
                                    className="flex-1 px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-200 font-medium hover:bg-gray-50 dark:hover:bg-gray-700 transition"
                                >
                                    Cancelar
                                </button>
                                <button
                                    onClick={handleDeleteAvatar}
                                    className="flex-1 px-4 py-3 bg-red-600 dark:bg-red-500 text-white rounded-lg font-medium hover:bg-red-700 dark:hover:bg-red-600 transition flex items-center justify-center gap-2"
                                >
                                    <Trash2 className="w-5 h-5" />
                                    Eliminar
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
