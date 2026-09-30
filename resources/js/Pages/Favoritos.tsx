import { ArrowLeft, Heart, Trash2 } from 'lucide-react';
import { Head, Link } from '@inertiajs/react';
import BaseLayout from '@/Layouts/BaseLayout';
import { useCart } from '@/Contexts/CartContext';
import { useWishlist } from '@/Contexts/WishListContext';

type WishlistProduct = {
  id: string;
  name: string;
  price: number;
  image: string;
};

export default function Favoritos() {
  const { addToCart } = useCart();
  const { items, removeFromWishlist, isInWishlist } = useWishlist();

  const handleRemoveItem = (productId: string) => {
    removeFromWishlist(productId);
  };

  const handleAddToCart = (item: WishlistProduct) => {
    addToCart({ id: item.id, name: item.name, price: item.price, image: item.image });
  };

  return (
    <BaseLayout>
      <Head title="Mis Favoritos" />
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
          <h1 className="text-4xl font-bold text-gray-900 mb-8">Mis favoritos</h1>

          {/* Grid / Empty State */}
          {items.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-2xl border border-gray-200 shadow-sm">
              <Heart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-xl text-gray-500 font-medium">No tienes productos en tu lista de favoritos</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
              {items.map((item) => (
                <div key={item.id} className="bg-white rounded-2xl border border-gray-200 shadow-sm hover:shadow-md overflow-hidden group transition-shadow">
                  <div className="relative">
                    <Link href={`/producto/${item.id}`}>
                      <img
                        src={item.image || 'https://via.placeholder.com/300'}
                        alt={item.name}
                        className="w-full h-64 object-cover"
                      />
                    </Link>
                    <button
                      onClick={() => handleRemoveItem(item.id)}
                      className="absolute top-2 right-2 bg-white rounded-full p-2 shadow-md hover:bg-red-50 transition-colors"
                      title="Eliminar de favoritos"
                    >
                      <Trash2 className="w-5 h-5 text-red-600" />
                    </button>
                  </div>
                  <div className="p-4">
                    <Link href={`/producto/${item.id}`}>
                      <h3 className="font-bold text-gray-900 mb-2 hover:text-[#DF0A22] transition-colors line-clamp-2">{item.name}</h3>
                    </Link>
                    <p className="text-xl font-bold text-[#DF0A22] mb-4">${item.price.toFixed(2)}</p>
                    <button
                      onClick={() => handleAddToCart(item)}
                      className="w-full py-2 bg-[#DF0A22] text-white rounded-lg hover:bg-[#C0091D] transition-colors font-semibold"
                    >
                      Agregar al carrito
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </BaseLayout>
  );
}
