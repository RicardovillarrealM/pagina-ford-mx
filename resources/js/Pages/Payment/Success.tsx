import BaseLayout from '@/Layouts/BaseLayout';
import { Head, Link, router } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { useCart } from '@/Contexts/CartContext';

interface Props {
  order?: {
    pedido_id: number;
    delivery_type: 'delivery' | 'pickup';
    pickup_token?: string;
  };
}

export default function Success({ order }: Props) {
  // Recibimos la orden (opcional) para redirigir
  const { clearCart } = useCart();
  const [countdown, setCountdown] = useState(4); 

  // Al completar el pago, vaciar el carrito explícitamente
  useEffect(() => {
    clearCart();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Redirección automática si hay order
  useEffect(() => {
    if (order) {
      const timer = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
             // Redirigir usando Inertia router manual o via window.location si se prefiere recarga total
             // Usamos router.visit
             router.visit(route('orders.show', order.pedido_id));
             return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [order]);

  return (
    <BaseLayout>
      <Head title="Pago exitoso" />
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl shadow-md p-8 max-w-md text-center">
          <svg className="w-16 h-16 text-green-600 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.5 19A9 9 0 1119 7.5 9 9 0 017.5 19z" />
          </svg>
          <h1 className="text-2xl font-bold text-[#060357] mb-2">¡Pago completado!</h1>
          <p className="text-gray-600 mb-6">Gracias por tu compra. Te hemos enviado un correo con los detalles.</p>

          {order && order.delivery_type === 'pickup' && order.pickup_token && (
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 mb-8 text-left">
              <h2 className="text-lg font-bold text-[#060357] mb-2">CÓDIGO DE RECOLECCIÓN</h2>
              <div className="text-4xl font-mono font-black text-blue-600 tracking-wider mb-2 select-all">
                {order.pickup_token}
              </div>
              <p className="text-sm text-gray-700">
                Presenta este código y tu identificación oficial (INE) al recoger tu pedido en la agencia.
              </p>
              <div className="mt-4 text-xs text-gray-500">
                Agencia Ford Zapata<br />
                Av. Sor Juana Inés de la Cruz 234, Tlalnepantla
              </div>
            </div>
          )}
          
          {order && (
             <p className="text-sm text-gray-400 mb-4 animate-pulse">
                Redirigiendo a tu pedido en {countdown} segundos...
             </p>
          )}

          <div className="flex gap-3 justify-center">
            {order ? (
                 <Link href={route('orders.show', order.pedido_id)} className="px-4 py-2 rounded-lg bg-[#060357] text-white hover:bg-[#0a0449]">
                    Ver mi pedido
                 </Link>
            ) : (
                <Link href="/" className="px-4 py-2 rounded-lg bg-[#060357] text-white hover:bg-[#0a0449]">Ir al inicio</Link>
            )}
             <Link href="/categoria/todos" className="px-4 py-2 rounded-lg bg-white border border-[#060357] text-[#060357] hover:bg-gray-50">Seguir comprando</Link>
          </div>
        </div>
      </div>
    </BaseLayout>
  );
}
