import { Heart, Share2, ShoppingCart } from 'lucide-react';
import { Link } from '@inertiajs/react';
import { useState } from 'react';
import { useCart } from '@/Contexts/CartContext';
import { useWishlist } from '@/Contexts/WishListContext';
import StarRating from '@/Components/StarRating';
import toast from 'react-hot-toast';

const copyToClipboardFallback = (text: string): Promise<void> => {
  return new Promise((resolve, reject) => {
    try {
      const textArea = document.createElement("textarea");
      textArea.value = text;
      
      // Evitar scroll
      textArea.style.top = "0";
      textArea.style.left = "0";
      textArea.style.position = "fixed";
      textArea.style.opacity = "0";
      
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      
      const successful = document.execCommand("copy");
      document.body.removeChild(textArea);
      
      if (successful) {
        resolve();
      } else {
        reject(new Error("Falló execCommand('copy')"));
      }
    } catch (err) {
      reject(err);
    }
  });
};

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
    e.stopPropagation();
    addToCart({ id, name, price, image });
  };

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (inWishlist) {
      removeFromWishlist(id);
    } else {
      addToWishlist({ id, name, price, image });
    }
  };

  const handleShare = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const shareUrl = `${window.location.origin}/producto/${id}`;

    if (navigator.share) {
      navigator.share({
        title: name,
        text: `Mira este producto: ${name}`,
        url: shareUrl,
      })
      .catch((error) => {
        if (error.name !== 'AbortError') {
          console.error('Error al compartir:', error);
        }
      });
    } else {
      // Intentar usar la API de clipboard moderna, de lo contrario usar el fallback clásico
      const copyPromise = (navigator.clipboard && navigator.clipboard.writeText)
        ? navigator.clipboard.writeText(shareUrl)
        : copyToClipboardFallback(shareUrl);

      copyPromise
        .then(() => {
          toast.success('¡Enlace del producto copiado al portapapeles!');
        })
        .catch((err) => {
          console.error('Error al copiar el enlace:', err);
          toast.error('No se pudo copiar el enlace al portapapeles.');
        });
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
        <div className="absolute bottom-5 right-5 flex items-center gap-1.5">
          <button
            onClick={handleToggleWishlist}
            className="w-8 h-8 rounded-full bg-white/95 dark:bg-gray-800/95 shadow-sm border border-gray-200/80 dark:border-gray-700 flex items-center justify-center hover:bg-white hover:scale-105 transition-all"
            title={inWishlist ? 'Remover de favoritos' : 'Agregar a favoritos'}
          >
            <Heart
              className={`w-4 h-4 transition-colors ${inWishlist ? 'text-[#DF0A22] fill-[#DF0A22]' : 'text-gray-600 hover:text-[#DF0A22] dark:text-gray-300'
                }`}
            />
          </button>
          <button
            onClick={handleShare}
            className="w-8 h-8 rounded-full bg-white/95 dark:bg-gray-800/95 shadow-sm border border-gray-200/80 dark:border-gray-700 flex items-center justify-center hover:bg-white hover:scale-105 transition-all text-gray-600 hover:text-[#DF0A22] dark:text-gray-300"
            title="Compartir producto"
          >
            <Share2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Product Info */}
      <div className="p-4 flex flex-col flex-grow">
        <div className="block h-[3rem] mb-1">
          <h3 className="text-gray-900 dark:text-gray-100 text-base font-bold hover:text-[#DF0A22] dark:hover:text-red-400 transition-colors line-clamp-2">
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

        <p className="text-[#DF0A22] dark:text-red-400 text-base font-bold mb-4">
          {'$' + price.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </p>

        {/* Add to Cart Button */}
        <button
          onClick={handleAddToCart}
          disabled={typeof stock !== 'undefined' && stock !== null && stock <= 0}
          className={`w-full h-10 rounded-2xl flex items-center justify-center gap-2 mt-auto transition-colors ${typeof stock !== 'undefined' && stock !== null && stock <= 0
            ? 'bg-gray-200 dark:bg-gray-700 cursor-not-allowed'
            : 'bg-[#DF0A22] dark:bg-blue-600 hover:bg-[#C0091D] dark:hover:bg-blue-700'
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
