import { Head, Link, usePage, router } from '@inertiajs/react';
import BaseLayout from '@/Layouts/BaseLayout';
export default function Welcome() {
    return (
        <BaseLayout>
            <Head title="Filtro de Vehículos" />
            <div className="min-h-screen bg-gray-50 py-12">


                <div className="flex flex-col items-center justify-center py-20 px-6 text-center">
                    <h1 className="mb-6 text-4xl font-bold text-gray-900">Bienvenido a la plataforma Ford</h1>
                    <p className="mb-8 text-lg text-gray-700">
                        Explora nuestra amplia gama de vehículos y descubre las últimas novedades de Ford.
                    </p>
                    <Link href="/categoria/todos" className="inline-block rounded bg-blue-600 px-4 py-2 text-white">
                        Explorar
                    </Link>
                </div>
            </div>

        </BaseLayout>

    );

}
