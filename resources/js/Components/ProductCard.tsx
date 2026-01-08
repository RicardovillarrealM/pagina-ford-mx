import { Heart, Share2, ShoppingCart } from 'lucide-react';
import { Link } from '@inertiajs/react';
import { useState } from 'react';
import { useCart } from '@/Contexts/CartContext';
import { useWishlist } from '@/Contexts/WishListContext';
import StarRating from '@/Components/StarRating';

interface ProductCardProps {
  id: string;
  name: string;
  price: number;
  image: string;
  sku?: string;
  stock?: number;
  rating?: number;
}

export default function ProductCard({
  id,
  name,
  price,
  image,
  sku,
  stock,
  rating,
}: ProductCardProps) {
  const { addToCart } = useCart();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  const inWishlist = isInWishlist(id);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    addToCart({ id, name, price, image });
  };

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    if (inWishlist) {
      removeFromWishlist(id);
    } else {
      addToWishlist({ id, name, price, image });
    }
  };

  const handleShare = (e: React.MouseEvent) => {
    e.preventDefault();
    // Implementar lógica de compartir
    if (navigator.share) {
      navigator.share({
        title: name,
        text: `Mira este producto: ${name}`,
        url: window.location.href,
      });
    } else {
      // Fallback para navegadores que no soportan Web Share API
      console.log('Compartir:', { name, price, image });
    }
  };

  return (
    <Link
      href={`/producto/${id}`}
      className="flex flex-col w-full max-w-[260px] bg-white dark:bg-gray-900 rounded-lg overflow-hidden shadow-md hover:shadow-lg transition-all relative cursor-pointer h-full border border-transparent dark:border-gray-800"
    >
      {/* Product Image */}
      <div className="relative h-[220px] p-3 bg-gray-100 dark:bg-gray-800">
        <img
          src={image}
          alt={name}
          className="w-full h-full object-cover rounded-2xl"
        />

        {/* Action Buttons */}
        <div className="absolute bottom-6 right-6 flex items-center gap-1">
          <button
            onClick={handleToggleWishlist}
            className="w-8 h-8 rounded-full bg-[#060357] dark:bg-blue-600 flex items-center justify-center hover:bg-[#0a0449] dark:hover:bg-blue-700 transition-colors"
            title={inWishlist ? 'Remover de favoritos' : 'Agregar a favoritos'}
          >
            <Heart
              className={`w-4 h-4 ${inWishlist ? 'text-red-500 fill-red-500' : 'text-gray-300 dark:text-white'
                }`}
            />
          </button>
          <button
            onClick={handleShare}
            className="w-8 h-8 rounded-full bg-[#060357] dark:bg-blue-600 flex items-center justify-center hover:bg-[#0a0449] dark:hover:bg-blue-700 transition-colors"
            title="Compartir producto"
          >
            <Share2 className="w-4 h-4 text-gray-300 dark:text-white" />
          </button>
        </div>
      </div>

      {/* Product Info */}
      <div className="p-4 flex flex-col flex-grow">
        <div className="block h-[3rem] mb-1">
          <h3 className="text-[#060357] dark:text-gray-100 text-base font-bold hover:text-[#0a0449] dark:hover:text-blue-400 transition-colors line-clamp-2">
            {name}
          </h3>
        </div>
        {sku && <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">No. de parte: {sku}</p>}

        {/* Stock badge under SKU */}
        {typeof stock !== 'undefined' && stock !== null && (
          <div className="mb-2">
            {(() => {
              const s = Number(stock);
              if (isNaN(s)) return null;
              if (s >= 15) {
                return <span className="inline-block text-sm text-gray-500 dark:text-gray-400">En stock: {s}</span>;
              }
              if (s >= 8 && s <= 14) {
                return <span className="inline-block bg-yellow-400 text-black px-2 py-1 rounded text-sm font-semibold">En stock: {s}</span>;
              }
              if (s > 0) {
                return <span className="inline-block bg-red-500 text-white px-2 py-1 rounded text-sm font-semibold">En stock: {s}</span>;
              }
              return <span className="inline-block bg-red-500 text-white px-2 py-1 rounded text-sm font-semibold">Sin stock</span>;
            })()}
          </div>
        )}

        {/* Rating */}
        {rating !== undefined && rating > 0 && (
          <div className="mb-2">
            <StarRating rating={rating} size={4} />
          </div>
        )}

        <p className="text-[#060357] dark:text-blue-400 text-base font-semibold mb-4">
          {'$' + price.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </p>

        {/* Add to Cart Button */}
        <button
          onClick={handleAddToCart}
          disabled={typeof stock !== 'undefined' && stock !== null && stock <= 0}
          className={`w-full h-10 rounded-2xl flex items-center justify-center gap-2 mt-auto transition-colors ${typeof stock !== 'undefined' && stock !== null && stock <= 0
            ? 'bg-gray-200 dark:bg-gray-700 cursor-not-allowed'
            : 'bg-[#060357] dark:bg-blue-600 hover:bg-[#0a0449] dark:hover:bg-blue-700'
            }`}
        >
          <ShoppingCart className={`w-5 h-5 ${typeof stock !== 'undefined' && stock !== null && stock <= 0 ? 'text-gray-400 dark:text-gray-500' : 'text-white'}`} />
          <span className={`text-base font-semibold ${typeof stock !== 'undefined' && stock !== null && stock <= 0 ? 'text-gray-400 dark:text-gray-500' : 'text-white'}`}>
            {typeof stock !== 'undefined' && stock !== null && stock <= 0 ? 'Agotado' : 'Añadir al carrito'}
          </span>
        </button>
      </div>
    </Link>
  );
}
