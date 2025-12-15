import React, { useState, useEffect } from 'react';
import { Link, Head } from '@inertiajs/react';
import Sidebar from '@/Components_Admin/Sidebar';
import AdminHeader from '@/Components_Admin/AdminHeader';
import StatsCard from '@/Components_Admin/StatsCard'; 
import ClientsTable, { Client } from '@/Components_Admin/ClientsTable';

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

            <div className="flex bg-gray-50 min-h-screen">
                <Sidebar />

                <main className="flex-1 p-8">
                    <AdminHeader title="Clientes" />

                    <section className="grid grid-cols-4 gap-4 mb-6">
                        <StatsCard 
                            title="Total de Clientes" 
                            value={stats.totalClients.toLocaleString('es-MX')} 
                            subtitle="+48 este mes"
                        />
                        <StatsCard 
                            title="Clientes Activos" 
                            value={stats.activeClients.toLocaleString('es-MX')} 
                            subtitle="+32 este mes"
                        />
                        <StatsCard 
                            title="Pedidos Promedio" 
                            value={stats.avgOrders.toFixed(1)} 
                            subtitle="+0.3 este trimestre"
                        />
                        <StatsCard 
                            title="Total Gastado Promedio" 
                            value={stats.avgSpent} 
                            subtitle="+5% este mes"
                        />
                    </section>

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