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
  const { clearCart } = useCart();
  const [seconds, setSeconds] = useState(3);

  // Al completar el pago, vaciar el carrito explícitamente y redirigir
  useEffect(() => {
    clearCart();

    const interval = setInterval(() => {
      setSeconds((prev) => prev - 1);
    }, 1000);

    const timeout = setTimeout(() => {
        if (order) {
            router.get(route('orders.show', order.pedido_id));
        } else {
            router.get('/');
        }
    }, 3000);

    return () => {
        clearTimeout(timeout);
        clearInterval(interval);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <BaseLayout>
      <Head title="Pago exitoso" />
      {/* Modal Overlay / Wrapper */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-300">
        
        {/* Modal Card */}
        <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-sm w-full text-center transform transition-all animate-in zoom-in-95 duration-300">
          
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg 
              className="w-10 h-10 text-green-600" 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={3} 
                d="M5 13l4 4L19 7" 
              />
            </svg>
          </div>

          <h1 className="text-2xl font-black text-[#DF0A22] mb-2 uppercase tracking-wide">
            ¡PAGO COMPLETADO!
          </h1>
          
          <p className="text-gray-600 mb-8 leading-relaxed">
            Tu pedido ha sido procesado exitosamente.<br/>
            Redirigiendo a los detalles en...
          </p>

            <div className="flex justify-center items-center gap-2 mb-4">
                 <span className="text-4xl font-black text-blue-600 tabular-nums">
                    {seconds}
                 </span>
                 <span className="text-sm font-bold text-gray-400 uppercase tracking-widest">
                     Segundos
                 </span>
            </div>
            
             <div className="w-full bg-gray-100 rounded-full h-2 mb-6 overflow-hidden">
                <div 
                    className="bg-[#DF0A22] h-full transition-all duration-1000 ease-linear"
                    style={{ width: `${(seconds / 3) * 100}%` }}
                />
            </div>

            <p className="text-xs text-gray-400">
                ¿No redirige automáticamente?{' '}
                {order ? (
                    <Link href={route('orders.show', order.pedido_id)} className="text-blue-600 font-bold hover:underline">
                        Haz clic aquí
                    </Link>
                ) : (
                    <Link href="/" className="text-blue-600 font-bold hover:underline">
                        Haz clic aquí
                    </Link>
                )}
            </p>

        </div>
      </div>
    </BaseLayout>
  );
}
