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
  const { vehicle, clearVehicle } = useVehicle();

  // Filtrar y ordenar productos
  const sortedProducts = useMemo(() => {
    let filtered = [...products];

    // 1. Filtrado por vehículo (si existe selección activa)
    if (vehicle) {
      const userBrand = (vehicle.brand || '').toLowerCase().trim();
      const userModel = (vehicle.model || '').toLowerCase().trim();
      const userVersion = (vehicle.version || '').toLowerCase().trim();
      const userYear = String(vehicle.year).trim();

      filtered = filtered.filter(p => {
        // Si no tiene lista de compatibilidad o está vacía, es universal (aceites universales, líquidos, etc.)
        if (!p.compatibilidad || p.compatibilidad.length === 0) {
          return true;
        }

        // Verificar si alguno de los items de compatibilidad coincide
        return p.compatibilidad.some((c: any) => {
          // Manejar legacy strings
          if (typeof c === 'string') {
            return c.toLowerCase().includes(userModel);
          }

          // 1. Match Marca
          const itemBrand = (c.marca || '').toLowerCase().trim();
          const isUniversalBrand = !itemBrand || itemBrand === 'todos' || itemBrand === 'todas';
          if (!isUniversalBrand && itemBrand !== userBrand) {
            return false;
          }

          // 2. Match Modelo
          const itemModel = (c.modelo || '').toLowerCase().trim();
          const isUniversalModel = !itemModel || itemModel === 'todos' || itemModel === 'todas';
          if (!isUniversalModel) {
            const cleanItemModel = itemModel.replace(/[-\s_]/g, '');
            const cleanUserModel = userModel.replace(/[-\s_]/g, '');
            const modelMatches = cleanItemModel === cleanUserModel ||
                                 cleanItemModel.includes(cleanUserModel) ||
                                 cleanUserModel.includes(cleanItemModel);
            if (!modelMatches) return false;
          }

          // 3. Match Año
          let matchYear = false;
          if (Array.isArray(c.anios) && c.anios.length > 0) {
            matchYear = c.anios.some((y: any) => String(y).trim() === userYear);
          } else if (c.ano) {
            matchYear = String(c.ano).trim() === userYear;
          } else {
            // Si el item no especifica rango de años, aplica a todos los años de ese modelo
            matchYear = true;
          }
          if (!matchYear) return false;

          // 4. Match Versión / Motor
          const itemVersion = (c.version || '').toLowerCase().trim();
          const isUniversalVersion = !itemVersion || itemVersion === 'todos' || itemVersion === 'todas';
          
          const userHasSpecificVersion = userVersion && 
                                         userVersion !== 'todas' && 
                                         userVersion !== 'todas las versiones' && 
                                         userVersion !== 'estandar' && 
                                         userVersion !== 'estándar';

          if (userHasSpecificVersion && !isUniversalVersion) {
            const cleanItemVer = itemVersion.replace(/[-\s_]/g, '');
            const cleanUserVer = userVersion.replace(/[-\s_]/g, '');
            const versionMatches = cleanItemVer.includes(cleanUserVer) || cleanUserVer.includes(cleanItemVer);
            if (!versionMatches) return false;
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
          <div className="mb-6">
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2 capitalize">
              {category === 'todos' ? 'Catálogo Completo' : category}
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Mostrando {sortedProducts.length} productos {vehicle ? 'compatibles' : 'disponibles'}
            </p>
          </div>

          {/* Active Vehicle Filter Banner */}
          {vehicle && (
            <div className="bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-xl p-4 mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="bg-[#DF0A22] text-white p-2.5 rounded-full flex-shrink-0 shadow-sm">
                  <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.5 16c-.83 0-1.5-.67-1.5-1.5S5.67 13 6.5 13s1.5.67 1.5 1.5S7.33 16 6.5 16zm11 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM5 11l1.5-4.5h11L19 11H5z" />
                  </svg>
                </div>
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 font-semibold uppercase tracking-wider">
                    Filtrando refacciones compatibles para:
                  </p>
                  <p className="text-base font-bold text-gray-900 dark:text-white">
                    {vehicle.year} {vehicle.brand} {vehicle.model} {vehicle.version && vehicle.version !== 'Todas' ? `· ${vehicle.version}` : ''}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 self-end sm:self-auto">
                <button 
                  type="button"
                  onClick={() => window.dispatchEvent(new CustomEvent('open-vehicle-modal'))}
                  className="text-xs font-semibold text-[#DF0A22] hover:underline px-2 py-1.5 cursor-pointer"
                >
                  Cambiar auto
                </button>
                <button 
                  type="button"
                  onClick={() => clearVehicle()}
                  className="text-xs font-semibold text-gray-700 dark:text-gray-200 hover:text-red-600 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 px-3 py-1.5 rounded-lg shadow-sm hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors cursor-pointer"
                >
                  ✕ Quitar filtro
                </button>
              </div>
            </div>
          )}

          {/* Filters and Sort Section */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 mb-8 transition-colors duration-300">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              {/* Filter Button */}
              <div className="flex items-center gap-2">
                <svg
                  className="w-5 h-5 text-[#DF0A22]"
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
                <span className="text-gray-900 dark:text-gray-100 font-bold">Filtro y Orden</span>
              </div>

              {/* Sort Dropdown */}
              <div className="flex items-center gap-2">
                <label htmlFor="sort" className="text-gray-700 dark:text-gray-300 font-semibold">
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
                {vehicle 
                  ? `No hay refacciones compatibles con tu ${vehicle.year} ${vehicle.brand} ${vehicle.model} en esta sección`
                  : 'No hay productos disponibles'}
              </h3>
              <p className="text-gray-500 dark:text-gray-400 max-w-md mx-auto">
                {vehicle 
                  ? 'Intenta seleccionar otra categoría o quita el filtro de vehículo para ver el catálogo completo.'
                  : 'Intenta con otra categoría o vuelve más tarde'}
              </p>
              {vehicle && (
                <button
                  type="button"
                  onClick={() => clearVehicle()}
                  className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 bg-[#DF0A22] text-white text-sm font-bold rounded-lg hover:bg-red-700 transition-colors shadow cursor-pointer"
                >
                  Ver productos sin filtro de vehículo
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </BaseLayout>
  );
}
