// resources/js/Pages/Admin/Orders_Admin.tsx

import React from 'react';
import Sidebar from '@/Components_Admin/Sidebar'; // Asegúrate de que la ruta sea correcta
import AdminHeader from '@/Components_Admin/AdminHeader'; // Asegúrate de que la ruta sea correcta
import StatsCard from '@/Components_Admin/StatsCard'; // Asegúrate de que la ruta sea correcta
import RecentOrdersTable from '@/Components_Admin/RecentOrdersTable';
import { Head, usePage } from '@inertiajs/react';

// Define la estructura de un Pedido (Order)
interface Order {
    id: string; 
    client: string;
    product: string;
    date: string;
    total: string;
    status: 'Completado' | 'Pendiente' | 'Cancelado'; 
}

// Define las props esperadas por la página (simulando datos de Laravel/Inertia)
interface OrdersAdminProps {
    [key: string]: any;
    
    auth: {
        user: {
            id: number;
            name: string;
            email: string;
        };
    };
    
    stats?: { // <--- Stats es una propiedad opcional (siempre es bueno tiparla)
        stock: number;
        ordersToday: number;
        monthlyIncome: string; // <--- Debe ser string si tiene el signo '$'
        newClients: number;
    }
    filters: { 
        status?: string; 
        date?: string; 
    } // Incluimos filters
}

export default function Orders_Admin({ auth, stats }: OrdersAdminProps) {
    
    const { filters } = usePage<OrdersAdminProps>().props;
    const { status: statusFilter = ''} = filters;
    
    // 2. Definición de los datos de prueba (MOCK DATA)
    const mockOrders: Order[] = [
        { id: '#ORD-7842', client: 'Juan Pérez', product: 'Filtro de Aceite', date: '1 dic 2025', total: '$599', status: 'Completado' },
        { id: '#ORD-7841', client: 'María García', product: 'Pastillas de Freno', date: '14 Nov 2025', total: '$1,299', status: 'Pendiente' },
        { id: '#ORD-7840', client: 'Carlos López', product: 'Batería', date: '3 Dic 2025', total: '$2,499', status: 'Completado' },
        { id: '#ORD-7839', client: 'Pedro Solis', product: 'Bujías', date: '13 Nov 2025', total: '$850', status: 'Pendiente' },
        { id: '#ORD-7838', client: 'Ana Torres', product: 'Aceite de Motor', date: '13 Nov 2025', total: '$1,100', status: 'Cancelado' },
        // Añadir uno antiguo para probar el filtro de fecha
        { id: '#ORD-7800', client: 'Viejo Cliente', product: 'Motor Completo', date: '01 Oct 2025', total: '$20,000', status: 'Completado' },
    ];

    // 3. Estado para guardar los pedidos filtrados
    const [ordersToDisplay, setOrdersToDisplay] = React.useState(mockOrders);

    // 4. useEffect para aplicar los filtros y el ORDENAMIENTO
    React.useEffect(() => {
        let filteredOrders = [...mockOrders]; // Clonamos el array original

        // --- Lógica de Filtrado por Estado (Se mantiene) ---
        if (statusFilter) {
            filteredOrders = filteredOrders.filter(order => order.status.toLowerCase() === statusFilter);
        }

        // 🚨 QUITAR: Se elimina la lógica de Filtrado por Fecha (dateFilter)

        // --- Lógica de Ordenamiento por Fecha (Más reciente primero - Se mantiene) ---
        filteredOrders.sort((a, b) => {
            // Asegúrate de que las fechas se puedan parsear. new Date("15 Nov 2023") funciona bien en JS.
            const dateA = new Date(a.date);
            const dateB = new Date(b.date);
            
            // Orden descendente (más reciente primero)
            return dateB.getTime() - dateA.getTime(); 
        });

        setOrdersToDisplay(filteredOrders);
    // 🚨 QUITAR: Quitar dateFilter de las dependencias
    }, [statusFilter]);
        // Usaremos un mock de datos para las tarjetas si no vienen en las props
    const defaultStats = {
        stock: 1247,
        ordersToday: 24,
        monthlyIncome: '$42,580',
        newClients: 48,
        ...(stats || {})
    };

    //const ordersToDisplay = mockOrders;

    return (
        <div className="flex bg-gray-50 min-h-screen">
            <Head title="Pedidos" /> 
            <Sidebar />

            <main className="flex-1 p-8">
                <AdminHeader title="Pedidos" /> 

                <section className="grid grid-cols-4 gap-4 mb-6">
                    <StatsCard title="Productos en Stock" value={defaultStats.stock} subtitle="+12 esta semana" />
                    <StatsCard title="Pedidos Hoy" value={defaultStats.ordersToday} subtitle="+3 vs ayer" />
                    <StatsCard title="Ingreso Mensual" value={defaultStats.monthlyIncome} subtitle="+8% vs mes anterior" />
                    <StatsCard title="Clientes Nuevos" value={defaultStats.newClients} subtitle="+15% este mes" />
                </section>

                <section>
                    {/* 🚨 Usamos los datos de prueba definidos en este archivo */}
                    <RecentOrdersTable orders={ordersToDisplay} isOrderPage={true} />
                </section>
            </main>
        </div>
    );
}

// Para propósitos de desarrollo o si Inertia te pasa los datos
// Ejemplo de datos que Laravel podría pasar a orders:
/*
[
    { id: '#ORD-7842', client: 'Juan Pérez', product: 'Filtro de Aceite', date: '15 Nov 2023', total: '$599', status: 'Completado' },
    { id: '#ORD-7841', client: 'María García', product: 'Pastillas de Freno', date: '14 Nov 2023', total: '$1,299', status: 'Pendiente' },
    // ... más pedidos
]
*/