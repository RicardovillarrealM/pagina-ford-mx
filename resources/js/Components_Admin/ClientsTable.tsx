import React, { useState } from 'react';
import { router } from '@inertiajs/react';
import { Edit, Trash2, Eye, Search } from 'lucide-react';
import Paginator from '@/Components/Paginator';
import { Link } from '@inertiajs/react';
import { showAlert, showToast } from '@/Utils/Alert';


export interface Client {
    id: number;
    name: string;
    email: string;
}

interface ClientsTableProps {
    clients: {
        data: Client[];
        links: Array<{ url: string | null, label: string, active: boolean }>;
        current_page: number;
        last_page: number;
    };
    initialSearch: string;
}

const getStatusClasses = (isActive: boolean) => {
    return isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800';
};

export default function ClientsTable({ clients, initialSearch }: ClientsTableProps) {
    const [search, setSearch] = useState(initialSearch);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        router.get(
            route('admin.clients.index'),
            { search: search || undefined },
            { preserveState: true, replace: true }
        );
    };

    const handleAction = (clientId: number, action: 'Ver' | 'Editar' | 'Eliminar') => {
        const clientRoute = route('admin.clients.show', clientId);
        console.log('Botón presionado:', action, 'ID:', clientId);
        console.log('Navegando a:', clientRoute);
        console.log('ID del cliente:', clientId);

        switch (action) {
            case 'Ver':
                // Navegar a la página de vista/edición del cliente
                router.visit(clientRoute);
                break;

            case 'Editar':
                // Navegar a la página de edición (mismo que 'Ver' si usas el mismo formulario)
                router.visit(clientRoute);
                break;

            case 'Eliminar':
                showAlert({
                    title: '¿Estás seguro?',
                    text: "Se eliminará el cliente y todos sus datos asociados. Esta acción no se puede deshacer.",
                    icon: 'warning',
                    showCancelButton: true,
                    confirmButtonColor: '#d33',
                    cancelButtonColor: '#3085d6',
                    confirmButtonText: 'Sí, eliminar',
                    cancelButtonText: 'Cancelar'
                }).then((result) => {
                    if (result.isConfirmed) {
                        router.delete(route('admin.clients.destroy', clientId), {
                            preserveScroll: true,
                            onSuccess: () => {
                                showToast('¡Eliminado!', 'success');
                            },
                            onError: () => {
                                showToast('Error al eliminar cliente', 'error');
                            }
                        });
                    }
                });
                break;
            default:
                break;
        }
    };

    return (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700 p-4 sm:p-6 transition-colors">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                <h2 className="text-lg sm:text-xl font-semibold text-gray-800 dark:text-white">Lista de Clientes</h2>
                <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center w-full sm:w-auto">
                    {/* Buscador */}
                    <form onSubmit={handleSearch} className="relative flex-1 sm:flex-initial">
                        <input
                            type="text"
                            placeholder="Buscar Cliente..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full sm:w-64 pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                        />
                        <button type="submit" className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300">
                            <Search className="w-4 h-4" />
                        </button>
                    </form>

                    {/* Botón Nuevo Cliente  */}
                    <Link
                        href={route('admin.clients.create')}
                        className="bg-indigo-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors whitespace-nowrap flex items-center justify-center font-medium"
                    >
                        + Nuevo Cliente
                    </Link>
                </div>
            </div>

            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                    <thead className="bg-gray-50 dark:bg-gray-700/50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">ID Cliente</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Nombre</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Email</th>
                            {/* <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Teléfono</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Última Compra</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Total Gastado</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Estado</th> */}
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Acciones</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                        {clients.data.length === 0 ? (
                            <tr>
                                <td colSpan={8} className="px-6 py-4 text-center text-sm text-gray-500 dark:text-gray-400">
                                    No se encontraron clientes.
                                </td>
                            </tr>
                        ) : (
                            clients.data.map((client) => (
                                <tr key={client.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">{`#CLI-${client.id}`}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                                        <div className="flex items-center">
                                            <div className="flex-shrink-0 h-10 w-10">
                                                <div className="h-10 w-10 rounded-full bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center text-indigo-700 dark:text-indigo-400 font-bold">
                                                    {client.name.charAt(0).toUpperCase()}
                                                </div>
                                            </div>
                                            <div className="ml-4">
                                                <div className="text-sm font-medium text-gray-900 dark:text-white">{client.name}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">{client.email}</td>
                                    {/* NOTA: Estos campos son simulados; debes obtenerlos de tu BD */}
                                    {/* <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">{client.phone || 'N/A'}</td> 
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">{client.last_purchase_date || 'N/A'}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white font-bold">{`$${client.total_spent?.toLocaleString('es-MX') || '0'}`}</td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusClasses(client.is_active)}`}>
                                            {client.is_active ? 'Activo' : 'Inactivo'}
                                        </span>
                                    </td> */}
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                        <div className="flex gap-2">

                                            {/* Botón VER */}
                                            <button
                                                type="button" // Importante agregar type="button" para evitar submits accidentales
                                                onClick={() => handleAction(client.id, 'Ver')} // Fíjate que sea una arrow function
                                                className="text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
                                                title="Ver Detalles"
                                            >
                                                <Eye className="w-4 h-4" />
                                            </button>

                                            {/* Botón ELIMINAR */}
                                            <button
                                                type="button"
                                                onClick={() => handleAction(client.id, 'Eliminar')}
                                                className="text-red-600 dark:text-red-400 hover:text-red-900 dark:hover:text-red-300"
                                                title="Eliminar Cliente"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>

                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {clients.links.length > 3 && (
                <Paginator links={clients.links} />
            )}



        </div>
    );
}