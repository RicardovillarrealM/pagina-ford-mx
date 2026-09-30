import { ArrowLeft, Trash2, Plus, Minus } from 'lucide-react';
import { Link, Head } from '@inertiajs/react';
import BaseLayout from '@/Layouts/BaseLayout';
import { useCart } from '@/Contexts/CartContext';
import { useEffect, useRef, useState } from 'react';
import Swal from 'sweetalert2';

export default function Cart() {
  const { items, removeFromCart, updateQuantity, total, clearCart } = useCart();
  const [discountCode, setDiscountCode] = useState('');
  const [discountApplied, setDiscountApplied] = useState(false);

  const handleApplyDiscount = () => {
    // Lógica de descuento (ejemplo simple)
    if (discountCode.trim()) {
      setDiscountApplied(true);
    }
  };

  const handleClearCart = () => {
    Swal.fire({
      title: '¿Estás seguro?',
      text: "¡No podrás revertir esto! Tu carrito quedará vacío.",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#DF0A22',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Sí, vaciar carrito',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (result.isConfirmed) {
        clearCart();
        Swal.fire(
          '¡Vaciado!',
          'Tu carrito ha sido vaciado.',
          'success'
        )
      }
    })
  };

  // Calcular descuento (ejemplo: 10% si hay código)
  const discountAmount = discountApplied ? total * 0.1 : 0;
  const finalTotal = total - discountAmount;
  // La elección del método de pago ocurrirá dentro de Stripe Checkout

  return (
    <BaseLayout>
      <Head title="Mi Carrito" />

      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Back Button */}
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-gray-700 hover:text-[#DF0A22] transition-colors mb-8"
          >
            <ArrowLeft className="w-6 h-6" />
            <span className="text-2xl font-semibold">Volver</span>
          </Link>

          {/* Title */}
          <h1 className="text-4xl font-bold text-gray-900 mb-8">Mi Carrito</h1>

          <div className="flex flex-col lg:flex-row gap-8">
            {/* Cart Items */}
            <div className="flex-1">
              {items.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-2xl border border-gray-200 shadow-sm">
                  <svg
                    className="w-16 h-16 text-gray-400 mx-auto mb-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
                    />
                  </svg>
                  <p className="text-xl text-gray-500 font-medium mb-4">Tu carrito está vacío</p>
                  <Link
                    href="/categoria/todos"
                    className="inline-block px-6 py-2.5 bg-[#DF0A22] text-white font-bold rounded-lg hover:bg-[#C0091D] transition-colors shadow-sm"
                  >
                    Continuar comprando
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Clear Cart Button */}
                  <div className="flex justify-end mb-4">
                    <button
                      onClick={handleClearCart}
                      className="text-red-600 hover:text-red-800 text-sm font-semibold transition-colors"
                    >
                      Vaciar carrito
                    </button>
                  </div>

                  {/* Cart Items Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {items.map((item) => (
                      <div
                        key={item.id}
                        className="bg-white rounded-2xl border border-gray-200 p-[clamp(1rem,2vw,1.5rem)] relative shadow-sm hover:shadow-md transition-shadow"
                      >
                        <div className="flex gap-4">
                          {/* Product Image */}
                          <div className="w-32 h-32 bg-gray-100 rounded-2xl overflow-hidden flex-shrink-0">
                            <img
                              src={item.image}
                              alt={item.name}
                              className="w-full h-full object-cover"
                            />
                          </div>

                          {/* Product Info */}
                          <div className="flex-1 pr-12">
                            <h3 className="text-lg font-bold text-gray-900 mb-1 line-clamp-2 hover:text-[#DF0A22] transition-colors">
                              {item.name}
                            </h3>
                            <p className="text-gray-500 mb-2 text-sm">
                              Precio: {'$' + item.price.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </p>
                            <p className="text-gray-700 font-semibold mb-4 text-sm">
                              Subtotal: <span className="text-[#DF0A22] font-bold">{'$' + (item.price * item.quantity).toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                            </p>

                            {/* Quantity Controls */}
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() =>
                                  updateQuantity(item.id, item.quantity - 1)
                                }
                                className="w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors text-gray-700"
                                title="Disminuir cantidad"
                              >
                                <Minus className="w-3 h-3 text-gray-700" />
                              </button>
                              <div className="w-12 h-7 rounded border border-gray-300 flex items-center justify-center bg-white overflow-hidden">
                                <input
                                  type="number"
                                  min="1"
                                  value={item.quantity}
                                  onChange={(e) => {
                                    const val = parseInt(e.target.value);
                                    if (!isNaN(val) && val >= 1) {
                                      updateQuantity(item.id, val);
                                    }
                                  }}
                                  className="w-full h-full text-center text-gray-900 font-bold text-sm border-none focus:ring-0 p-0 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                />
                              </div>
                              <button
                                onClick={() =>
                                  updateQuantity(item.id, item.quantity + 1)
                                }
                                className="w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors text-gray-700"
                                title="Aumentar cantidad"
                              >
                                <Plus className="w-3 h-3 text-gray-700" />
                              </button>
                            </div>
                          </div>

                          {/* Delete Button */}
                          <button
                            onClick={() => removeFromCart(item.id)}
                            className="absolute top-4 right-4 flex flex-col items-center gap-1 group"
                            title="Eliminar del carrito"
                          >
                            <div className="w-8 h-8 rounded-full bg-gray-100 group-hover:bg-red-50 flex items-center justify-center transition-colors">
                              <Trash2 className="w-4 h-4 text-gray-400 group-hover:text-red-600 transition-colors" />
                            </div>
                            <span className="text-[11px] text-gray-400 group-hover:text-red-600 font-medium transition-colors">
                              Eliminar
                            </span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Order Summary */}
            {items.length > 0 && (
              <div className="lg:w-[357px]">
                <div className="bg-white rounded-2xl border border-gray-200 p-6 sticky top-24 shadow-sm">
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">
                    Resumen del pedido
                  </h2>

                  <div className="space-y-4 mb-6">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Subtotal</span>
                      <span className="text-sm font-semibold text-gray-900">
                        {'$' + total.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Envío</span>
                      <span className="text-sm font-semibold text-emerald-600">
                        Gratis
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Impuestos</span>
                      <span className="text-sm font-semibold text-gray-900">
                        $0.00
                      </span>
                    </div>
                    {discountApplied && (
                      <div className="flex justify-between items-center text-green-600">
                        <span className="text-sm font-semibold">Descuento (10%)</span>
                        <span className="text-sm font-semibold">
                          -{'$' + discountAmount.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="border-t border-gray-200 pt-4 mb-6">
                    <div className="flex justify-between items-center">
                      <span className="text-xl font-bold text-gray-900">Total</span>
                      <span className="text-2xl font-black text-[#DF0A22]">
                        {'$' + finalTotal.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                    </div>
                  </div>

                  {/* Discount Code */}
                  <div className="mb-6">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Código de descuento"
                        value={discountCode}
                        onChange={(e) => {
                          setDiscountCode(e.target.value);
                          setDiscountApplied(false);
                        }}
                        className="flex-1 h-10 px-4 rounded-lg border border-gray-300 bg-white text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#DF0A22]"
                      />
                      <button
                        onClick={handleApplyDiscount}
                        className="px-4 h-10 bg-[#DF0A22] text-white rounded-lg hover:bg-[#C0091D] transition-colors font-semibold text-sm"
                      >
                        Aplicar
                      </button>
                    </div>
                    {discountApplied && (
                      <p className="text-green-600 text-xs mt-2">
                        ✓ Código aplicado correctamente
                      </p>
                    )}
                  </div>

                  {/* Checkout Button */}
                  <Link
                    href="/checkout/delivery"
                    className="w-full h-11 bg-[#DF0A22] hover:bg-[#C0091D] transition-colors rounded-lg text-white font-bold flex items-center justify-center shadow-md shadow-red-500/20"
                  >
                    Proceder al pago
                  </Link>

                  {/* Continue Shopping */}
                  <Link
                    href="/categoria/todos"
                    className="w-full h-10 mt-3 bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400 transition-colors rounded-lg font-semibold text-sm flex items-center justify-center"
                  >
                    Continuar comprando
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </BaseLayout>
  );
}