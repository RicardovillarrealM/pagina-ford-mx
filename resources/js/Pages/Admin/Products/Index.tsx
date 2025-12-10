import React, { useState, useMemo } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import Sidebar from '@/Components_Admin/Sidebar';
import AdminHeader from '@/Components_Admin/AdminHeader';
import ProductCreateModal from './Create';
import ProductEditModal from './EditModal';
import { Plus, Edit, Trash, Search, AlertCircle } from 'lucide-react';

interface Product {
    producto_id: number;
    sku: string;
    nombre: string;
    descripcion: string;
    precio: number;
    stock: number;
    categoria_id: number;
    category: { nombre: string } | null;
    imagen_url: string | null;
    image_url: string | null;
    imagenes?: string[] | null;
    gallery_urls?: string[] | null;
    atributos?: any;
    compatibilidad?: string[] | null;
}

interface Props {
    auth: any;
    products: Product[];
    categories: any[];
}

const getStockColor = (stock: number) => {
    if (stock > 10) {
        return { bg: 'bg-blue-100', text: 'text-blue-700', label: 'En Stock' };
    } else if (stock > 0) {
        return { bg: 'bg-yellow-100', text: 'text-yellow-700', label: 'Bajo Stock' };
    } else {
        return { bg: 'bg-red-100', text: 'text-red-700', label: 'Sin Stock' };
    }
};

export default function ProductIndex({ auth, products, categories }: Props) {
    const [showCreate, setShowCreate] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [editProduct, setEditProduct] = useState<Product | null>(null);

    // Filtrado de productos
    const filteredProducts = useMemo(() => {
        return products.filter(p => {
            const matchesSearch = p.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                p.sku.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesCategory = selectedCategory === 'all' || p.category?.nombre === selectedCategory;
            return matchesSearch && matchesCategory;
        });
    }, [products, searchTerm, selectedCategory]);

    return (
        <div className="flex bg-gray-50 min-h-screen">
            <Sidebar />

            <main className="flex-1 p-8 overflow-y-auto h-screen">
                <AdminHeader />

                {/* Header Section */}
                <div className="flex justify-between items-center mb-6 mt-4">
                    <div>
                        
                        <p className="text-gray-500 text-sm">
                            Gestiona tu catálogo de refacciones • 
                            <span className="font-semibold text-indigo-600 ml-1">
                                {products.length} producto{products.length !== 1 ? 's' : ''} en total
                            </span>
                        </p> 
                    </div>
                    <button 
                        onClick={() => setShowCreate(true)}
                        className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition shadow-sm"
                    >
                        <Plus className="w-5 h-5" /> Nuevo Producto
                    </button>
                </div>

                {/* Gestion de Inventario Box */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-lg font-bold text-gray-800">Gestion de Inventario</h2>
                        {searchTerm || selectedCategory !== 'all' ? (
                            <p className="text-sm text-gray-600">
                                Mostrando <span className="font-semibold text-indigo-600">{filteredProducts.length}</span> de {products.length} productos
                            </p>
                        ) : null}
                    </div>
                    
                    {/* Search and Filter Section */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Search Bar */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Buscar Producto</label>
                            <div className="relative">
                                <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                                <input 
                                    type="text" 
                                    placeholder="Nombre o Código del producto" 
                                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>
                        </div>

                        {/* Category Filter */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Filtrar por categoría</label>
                            <select 
                                value={selectedCategory}
                                onChange={(e) => setSelectedCategory(e.target.value)}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                            >
                                <option value="all">Todas las Categorías</option>
                                {categories.map((cat) => (
                                    <option key={cat.categoria_id} value={cat.nombre}>
                                        {cat.nombre}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                </div>

                {/* Products Grid */}
                {filteredProducts.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                        {filteredProducts.map((product) => {
                            const stockInfo = getStockColor(product.stock);
                            return (
                                <div key={product.producto_id} className="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden hover:shadow-lg transition">
                                    <div className="flex">
                                        {/* Product Image - Left Side */}
                                        <div className="relative w-32 h-32 bg-gray-100 flex-shrink-0">
                                            {product.image_url ? (
                                                <img 
                                                    src={product.image_url} 
                                                    alt={product.nombre}
                                                    className="w-full h-full object-cover"
                                                />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center bg-gray-200">
                                                    <AlertCircle className="w-6 h-6 text-gray-400" />
                                                </div>
                                            )}
                                            
                                            {/* Stock Badge */}
                                            <div className={`absolute top-2 right-2 ${stockInfo.bg} ${stockInfo.text} px-2 py-0.5 rounded-full text-xs font-semibold`}>
                                                {product.stock > 0 ? product.stock : '0'}
                                            </div>
                                        </div>

                                        {/* Product Info - Right Side */}
                                        <div className="flex-1 p-3 flex flex-col justify-between">
                                            <div>
                                                <h3 className="text-sm font-bold text-gray-800 mb-1 line-clamp-2">{product.nombre}</h3>
                                                <p className="text-xs text-gray-500 mb-1">Código: {product.sku}</p>
                                                {product.category && (
                                                    <p className="text-xs text-gray-600 mb-2">Categoría: {product.category.nombre}</p>
                                                )}
                                                
                                                {/* Price */}
                                                <p className="text-lg font-bold text-gray-900 mb-2">${Number(product.precio).toFixed(2)}</p>
                                            </div>

                                            {/* Actions */}
                                            <div className="flex gap-2">
                                                <button
                                                    className="flex-1 flex items-center justify-center gap-1 bg-indigo-50 text-indigo-600 hover:bg-indigo-100 py-1.5 rounded transition text-xs font-medium"
                                                    onClick={() => setEditProduct(product)}
                                                >
                                                    <Edit className="w-3 h-3" /> Editar
                                                </button>
                                                <button className="flex-1 flex items-center justify-center gap-1 bg-red-50 text-red-600 hover:bg-red-100 py-1.5 rounded transition text-xs font-medium">
                                                    <Trash className="w-3 h-3" /> Borrar
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center">
                        <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                        <p className="text-gray-500">No se encontraron productos con los filtros seleccionados.</p>
                    </div>
                )}
            </main>

            {showCreate && (
                <ProductCreateModal
                    categories={categories}
                    onClose={() => setShowCreate(false)}
                    onCreated={() => {
                        router.visit(route('admin.products.index'), { only: ['products'], preserveScroll: true });
                    }}
                />
            )}

            {editProduct && (
                <ProductEditModal
                    product={{
                        ...editProduct,
                        gallery_urls: editProduct.gallery_urls || [],
                        atributos: editProduct.atributos || [],
                        compatibilidad: editProduct.compatibilidad || [],
                    }}
                    categories={categories}
                    onClose={() => setEditProduct(null)}
                    onUpdated={() => {
                        router.visit(route('admin.products.index'), { only: ['products'], preserveScroll: true });
                    }}
                />
            )}
        </div>
    );
}