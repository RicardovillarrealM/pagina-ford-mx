import BaseLayout from '@/Layouts/BaseLayout';
import { Head, Link } from '@inertiajs/react';

export default function Cancel() {
  return (
    <BaseLayout>
      <Head title="Pago cancelado" />
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl shadow-md p-8 max-w-md text-center">
          <svg className="w-16 h-16 text-red-600 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2M12 22a10 10 0 100-20 10 10 0 000 20z" />
          </svg>
          <h1 className="text-2xl font-bold text-[#DF0A22] mb-2">Pago cancelado</h1>
          <p className="text-gray-600 mb-6">No se ha realizado ningún cargo. Puedes intentar de nuevo.</p>
          <div className="flex gap-3 justify-center">
            <Link href="/carrito" className="px-4 py-2 rounded-lg bg-[#DF0A22] text-white hover:bg-[#C0091D]">Volver al carrito</Link>
            <Link href="/categoria/todos" className="px-4 py-2 rounded-lg bg-white border border-[#DF0A22] text-[#DF0A22] hover:bg-gray-50">Seguir comprando</Link>
          </div>
        </div>
      </div>
    </BaseLayout>
  );
}
