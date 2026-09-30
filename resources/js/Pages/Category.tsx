import { Head, usePage } from '@inertiajs/react';
import BaseLayout from '@/Layouts/BaseLayout';
import ProductCard from '@/Components/ProductCard';
import { useState, useMemo } from 'react';

import { useVehicle } from '@/Contexts/VehicleContext';

interface Product {
  id: string;
  name: string;
  price: number;
  image: string;
  sku?: string;
  stock?: number;
  category: string;
  compatibilidad?: any[];
  rating?: number;
}

interface CategoryPageProps {
  category: string;
  products: Product[];
}

export default function Category({ category, products }: CategoryPageProps) {
  const [sortBy, setSortBy] = useState<'relevance' | 'price-asc' | 'price-desc' | 'newest'>('relevance');
  const { vehicle } = useVehicle();

  // Filtrar y ordenar productos
  const sortedProducts = useMemo(() => {
    let filtered = [...products];

    // 1. Filtrado por vehículo (si existe selección) y NO estamos en "Todos"
    if (vehicle && category.toLowerCase() !== 'todos') {
      const userBrand = (vehicle.brand || '').toLowerCase().trim();
      const userModel = (vehicle.model || '').toLowerCase().trim();
      const userVersion = (vehicle.version || '').toLowerCase().trim();
      const userYear = String(vehicle.year).trim();

      filtered = filtered.filter(p => {
        // Si no tiene lista de compatibilidad, asumimos que es universal -> mostrar siempre
        if (!p.compatibilidad || p.compatibilidad.length === 0) {
          return true;
        }

        // Verificar si alguno de los items de compatibilidad coincide (Lógica Estricta)
        return p.compatibilidad.some((c: any) => {
          // Manejar legacy strings
          if (typeof c === 'string') {
            return c.toLowerCase().includes(userModel);
          }

          // Match Marca (Flexible: si el item tiene marca, debe coincidir, si no, se asume compatible)
          const itemBrand = (c.marca || '').toLowerCase().trim();
          if (itemBrand && itemBrand !== userBrand) return false;

          // Match Modelo (Estricto)
          const itemModel = (c.modelo || '').toLowerCase().trim();
          if (itemModel !== userModel) return false;

          // Match Año
          let matchYear = false;
          if (Array.isArray(c.anios)) {
            matchYear = c.anios.includes(userYear);
          } else if (c.ano) {
            matchYear = String(c.ano).trim() === userYear;
          } else {
            // Si no especifica año, es compatible con todos
            matchYear = true;
          }
          if (!matchYear) return false;

          // Match Versión (Si el item especifica versión, el usuario debe tenerla)
          const itemVersion = (c.version || '').toLowerCase().trim();
          if (itemVersion) {
            // El usuario debe tener esa versión ("Raptor" debe estar en "F-150 Raptor")
            if (!userVersion.includes(itemVersion)) return false;
          }

          return true;
        });
      });
    }

    // 2. Ordenamiento
    switch (sortBy) {
      case 'price-asc':
        return filtered.sort((a, b) => a.price - b.price);
      case 'price-desc':
        return filtered.sort((a, b) => b.price - a.price);
      case 'newest':
        return filtered.reverse();
      case 'relevance':
      default:
        return filtered;
    }
  }, [products, sortBy, vehicle]);

  return (
    <BaseLayout>
      <Head title={`${category} - Ford`} />

      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 py-8 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Category Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-[#DF0A22] dark:text-blue-400 mb-2">
              {category}
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Mostrando {sortedProducts.length} productos
            </p>
          </div>

          {/* Filters and Sort Section */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 mb-8 transition-colors duration-300">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              {/* Filter Button */}
              <div className="flex items-center gap-2">
                <svg
                  className="w-5 h-5 text-[#DF0A22] dark:text-blue-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"
                  />
                </svg>
                <span className="text-[#DF0A22] dark:text-blue-300 font-semibold">Filtro y Orden</span>
              </div>

              {/* Sort Dropdown */}
              <div className="flex items-center gap-2">
                <label htmlFor="sort" className="text-[#DF0A22] dark:text-blue-300 font-semibold">
                  Ordenar por:
                </label>
                <select
                  id="sort"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#DF0A22] dark:focus:ring-blue-500 text-gray-700 dark:text-gray-200 dark:bg-gray-700"
                >
                  <option value="relevance">Relevancia</option>
                  <option value="price-asc">Precio: Menor a Mayor</option>
                  <option value="price-desc">Precio: Mayor a Menor</option>
                  <option value="newest">Más Nuevos</option>
                </select>
              </div>
            </div>
          </div>

          {/* Products Grid */}
          {sortedProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6 auto-rows-max">
              {sortedProducts.map((product) => (
                <div key={product.id} className="flex justify-center">
                  <ProductCard
                    id={product.id}
                    name={product.name}
                    price={product.price}
                    image={product.image}
                    sku={product.sku}
                    stock={product.stock}
                    rating={product.rating}
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-12 text-center transition-colors duration-300">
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
                  d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
                />
              </svg>
              <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2">
                No hay productos disponibles
              </h3>
              <p className="text-gray-500 dark:text-gray-400">
                Intenta con otra categoría o vuelve más tarde
              </p>
            </div>
          )}
        </div>
      </div>
    </BaseLayout>
  );
}
