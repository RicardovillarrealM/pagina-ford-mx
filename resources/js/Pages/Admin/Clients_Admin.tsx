import React, { useState, useEffect } from 'react';
import { Link, Head } from '@inertiajs/react';
import Sidebar from '@/Components_Admin/Sidebar';
import AdminHeader from '@/Components_Admin/AdminHeader';
// import StatsCard from '@/Components_Admin/StatsCard'; // Deprecated for this view
import ClientsTable, { Client } from '@/Components_Admin/ClientsTable';
import { Users, UserCheck, UserPlus, Wallet, TrendingUp } from 'lucide-react';

interface ClientsAdminProps {
    auth: {
        user: {
            name: string;
            email: string;
        };
    };
    clients: {
        data: Client[];
        links: Array<{
            url: string | null;
            label: string;
            active: boolean;
        }>;
        current_page: number;
        last_page: number;
    };
    stats: {
        totalClients: number;
        activeClients: number;
        avgOrders: number;
        avgSpent: string;
    };
    search?: string;
}

export default function Clients_Admin({ auth, clients, stats, search }: ClientsAdminProps) {
    const [searchTerm, setSearchTerm] = useState(search || '');


    return (
        <>
            <Head title="Admin Clientes" />

            <div className="flex bg-gray-50 dark:bg-gray-950 min-h-screen transition-colors duration-300">
                <Sidebar />

                <main className="flex-1 p-3 sm:p-6 lg:p-8 min-w-0 w-full overflow-x-hidden">
                    <AdminHeader title="Clientes" />

                    {/* Clients Dashboard */}
                    <div className="mb-6 sm:mb-8 space-y-4 sm:space-y-6">
                        {/* Hero Section */}
                        <div className="bg-gradient-to-r from-purple-900 to-indigo-900 rounded-xl sm:rounded-2xl p-5 sm:p-8 text-white shadow-xl relative overflow-hidden">
                            <div className="absolute top-0 right-0 opacity-10 transform translate-x-10 -translate-y-10 pointer-events-none">
                                <Users className="w-48 h-48 sm:w-64 sm:h-64" />
                            </div>
                            <div className="relative z-10">
                                <h2 className="text-xl sm:text-3xl font-bold mb-2">
                                    ¡Hola, Admin! Tienes {stats.totalClients} clientes registrados.
                                </h2>
                                <p className="text-purple-100 text-sm sm:text-lg opacity-90">
                                    Aquí puedes gestionar tu base de datos de clientes y ver sus estadísticas clave.
                                </p>
                            </div>
                        </div>

                        {/* Stats Grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                            {/* Card 1: Total Clients */}
                            <div className="bg-white dark:bg-gray-800 p-5 sm:p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 flex items-center justify-between group hover:border-indigo-200 dark:hover:border-indigo-700 transition-all">
                                <div>
                                    <p className="text-xs sm:text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Total Clientes</p>
                                    <p className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mt-1">{stats.totalClients}</p>
                                    <span className="text-green-600 dark:text-green-400 text-xs font-bold flex items-center mt-1">
                                        <TrendingUp className="w-3 h-3 mr-1" /> + Activos
                                    </span>
                                </div>
                                <div className="p-3 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg group-hover:bg-indigo-200 dark:group-hover:bg-indigo-800/50 transition-colors">
                                    <Users className="w-7 h-7 sm:w-8 sm:h-8 text-indigo-600 dark:text-indigo-400" />
                                </div>
                            </div>

                            {/* Card 2: Active Clients */}
                            <div className="bg-white dark:bg-gray-800 p-5 sm:p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 flex items-center justify-between group hover:border-green-200 dark:hover:border-green-700 transition-all">
                                <div>
                                    <p className="text-xs sm:text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Clientes Activos (90d)</p>
                                    <p className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mt-1">{stats.activeClients}</p>
                                    <span className="text-gray-400 dark:text-gray-500 text-xs mt-1">Recientes</span>
                                </div>
                                <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-lg group-hover:bg-green-200 dark:group-hover:bg-green-800/50 transition-colors">
                                    <UserCheck className="w-7 h-7 sm:w-8 sm:h-8 text-green-600 dark:text-green-400" />
                                </div>
                            </div>

                            {/* Card 3: Avg Spent */}
                            <div className="bg-white dark:bg-gray-800 p-5 sm:p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 flex items-center justify-between group hover:border-purple-200 dark:hover:border-purple-700 transition-all sm:col-span-2 lg:col-span-1">
                                <div>
                                    <p className="text-xs sm:text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Gasto Promedio</p>
                                    <p className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mt-1">{stats.avgSpent}</p>
                                    <span className="text-purple-600 dark:text-purple-400 text-xs font-bold mt-1">
                                        {stats.avgOrders} Pedidos/User
                                    </span>
                                </div>
                                <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-lg group-hover:bg-purple-200 dark:group-hover:bg-purple-800/50 transition-colors">
                                    <Wallet className="w-7 h-7 sm:w-8 sm:h-8 text-purple-600 dark:text-purple-400" />
                                </div>
                            </div>
                        </div>
                    </div>

                    <section>
                        <ClientsTable
                            clients={clients}
                            initialSearch={searchTerm}
                        />
                    </section>
                </main>
            </div>
        </>
    );
}