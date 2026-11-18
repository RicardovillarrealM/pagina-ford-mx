<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use App\Models\Product;
use Illuminate\Support\Str;

class CategoryController extends Controller
{
    /**
     * Display products for a specific category.
     */
    public function show(string $category): Response
    {
        // Intentar obtener productos activos desde la base de datos.
        $query = Product::where('status', 'active');

        // Filtrado por búsqueda (Global)
        if (request()->has('search') && !empty(request('search'))) {
            $searchTerm = trim(request('search'));
            $cleanSearch = str_replace(['á', 'é', 'í', 'ó', 'ú'], ['a', 'e', 'i', 'o', 'u'], mb_strtolower($searchTerm));

            $terms = array_unique(array_filter([
                $searchTerm,
                $cleanSearch,
                (str_ends_with(strtolower($searchTerm), 's') && strlen($searchTerm) > 3) ? substr($searchTerm, 0, -1) : null,
                (str_ends_with(strtolower($searchTerm), 'es') && strlen($searchTerm) > 4) ? substr($searchTerm, 0, -2) : null,
            ]));

            $query->where(function ($q) use ($terms) {
                foreach ($terms as $term) {
                    $q->orWhere('nombre', 'like', '%' . $term . '%')
                      ->orWhere('sku', 'like', '%' . $term . '%');
                }
            });
        }

        $dbProducts = $query->with(['category', 'vehicles.brand', 'vehicles.model', 'vehicles.version'])
            ->withAvg('reviews', 'rating')
            ->get();

        if ($dbProducts && $dbProducts->count() > 0) {
            $allProducts = $dbProducts->map(function (Product $p) {
                return [
                    'id' => (string) $p->producto_id,
                    'name' => $p->nombre,
                    'price' => (float) $p->precio,
                    'image' => $p->imagen_url ?? 'https://via.placeholder.com/260x220?text=Sin+imagen',
                    'category' => $p->category ? $p->category->slug : '',
                    'categoria_id' => $p->categoria_id,
                    'sku' => $p->sku ?? null,
                    'stock' => (int) ($p->stock ?? 0),
                    'marca_producto' => $p->marca_producto ?? null,
                    'compatibilidad' => $p->vehicles->isNotEmpty() 
                        ? $p->vehicles->groupBy(function($v) {
                            return $v->brand->name . '|' . $v->model->name . '|' . ($v->version ? $v->version->name : '');
                          })->map(function($group) {
                            $first = $group->first();
                            return [
                                'marca' => $first->brand->name,
                                'modelo' => $first->model->name,
                                'version' => $first->version ? $first->version->name : null,
                                'anios' => $group->map(fn($v) => (string)$v->year)->unique()->values()->all()
                            ];
                          })->values()->all()
                        : ($p->compatibilidad ?? []),
                    'rating' => round($p->reviews_avg_rating ?? 0), // Add rating (rounded)
                ];
            })->toArray();

            // Filtrado personalizado por slug especial
            switch ($category) {
                case 'todos':
                    // "Todo": Mostrar todos los productos
                    $filtered = $allProducts;
                    break;

                case 'outlet':
                case 'ford':
                    // "Outlet": Filtrar refacciones de liquidación de la marca Ford
                    $filtered = array_filter($allProducts, function ($product) {
                        $isFord = ($product['marca_producto'] ?? '') === 'Ford';
                        $isChemical = ($product['categoria_id'] ?? null) == 32 || ($product['category'] ?? '') === 'quimicos';
                        return $isFord && !$isChemical;
                    });
                    break;

                case 'motorcraft':
                    // "Motorcraft": Filtrar por marca Motorcraft
                    $filtered = array_filter($allProducts, function ($product) {
                        return ($product['marca_producto'] ?? '') === 'Motorcraft';
                    });
                    break;

                case 'baterias':
                    // "Acumuladores (Baterías)": Mostrar todas las baterías y acumuladores (AGM, SLI, Auxiliar)
                    $filtered = array_filter($allProducts, function ($product) {
                        $cat = $product['category'] ?? '';
                        return $cat === 'baterias' || str_starts_with($cat, 'acumuladores-');
                    });
                    break;

                case 'aceites':
                    // "Aceites": Mostrar todos los aceites de motor
                    $filtered = array_filter($allProducts, function ($product) {
                        $cat = $product['category'] ?? '';
                        return $cat === 'aceites' || str_starts_with($cat, 'aceite-');
                    });
                    break;

                case 'aceites-moto':
                case 'motocicleta':
                    // "Aceites Para Moto": Filtrar aceites y productos para moto
                    $filtered = array_filter($allProducts, function ($product) {
                        $name = mb_strtolower($product['name'] ?? '');
                        $cat = $product['category'] ?? '';
                        return str_contains($name, 'moto') || str_contains($name, 'motocicleta') || $cat === 'motocicleta' || $cat === 'aceites-moto';
                    });
                    break;

                case 'motos':
                    // "Motos": Filtrar productos relacionados con motocicletas
                    $filtered = array_filter($allProducts, function ($product) {
                        $name = mb_strtolower($product['name'] ?? '');
                        $cat = mb_strtolower($product['category'] ?? '');
                        return str_contains($name, 'moto') || str_contains($name, 'motocicleta') || str_contains($cat, 'moto');
                    });
                    break;

                case 'filtros':
                    // "Filtros": Mostrar todos los filtros (aceite, aire, cabina, combustible)
                    $filtered = array_filter($allProducts, function ($product) {
                        $cat = $product['category'] ?? '';
                        return $cat === 'filtros' || str_starts_with($cat, 'filtros-');
                    });
                    break;

                case 'platinos-condensadores':
                    // "Platinos y Condensadores": Mostrar platinos y condensadores
                    $filtered = array_filter($allProducts, function ($product) {
                        $cat = $product['category'] ?? '';
                        return $cat === 'platinos' || $cat === 'condensadores';
                    });
                    break;

                case 'liquido-atf':
                    // "Líquido para ATF": Fluidos para transmisión automática y dirección
                    $filtered = array_filter($allProducts, function ($product) {
                        $cat = $product['category'] ?? '';
                        $name = mb_strtolower($product['name'] ?? '');
                        return $cat === 'fluidos-transmision-eje' || str_contains($name, 'atf') || str_contains($name, 'transmision') || str_contains($name, 'transmission');
                    });
                    break;

                case 'limpiador-inyectores':
                    // "Limpiador de Inyectores": Químicos para inyectores
                    $filtered = array_filter($allProducts, function ($product) {
                        $name = mb_strtolower($product['name'] ?? '');
                        return str_contains($name, 'inyector') || str_contains($name, 'inyectores');
                    });
                    break;

                default:
                    // Comportamiento por defecto: Filtrar por slug de categoría (DB column 'slug')
                    $filtered = array_filter($allProducts, function ($product) use ($category) {
                        // $product['category'] ya contiene el slug (ver map arriba)
                        return ($product['category'] ?? '') === $category;
                    });
                    break;
            }

            $categoryTitles = [
                'todos' => 'Catálogo Completo',
                'outlet' => 'Outlet - Refacciones Ford',
                'ford' => 'Outlet - Refacciones Ford',
                'motorcraft' => 'Refacciones Motorcraft',
                'baterias' => 'Acumuladores (Baterías)',
                'aceites' => 'Aceites de Motor',
                'aceites-moto' => 'Aceites Para Moto',
                'motos' => 'Motos',
                'filtros' => 'Filtros Automotrices',
                'platinos-condensadores' => 'Platinos y Condensadores',
                'liquido-atf' => 'Líquido para ATF y Transmisión',
                'limpiador-inyectores' => 'Limpiador de Inyectores',
                'liquido-frenos' => 'Líquido para Frenos',
                'anticongelante' => 'Anticongelantes',
            ];
            $displayTitle = $categoryTitles[$category] ?? ucfirst(str_replace('-', ' ', $category));

            $products = empty($filtered) ? [] : array_values($filtered);

            return Inertia::render('Category', [
                'category' => $displayTitle,
                'products' => $products,
            ]);
        }

        // Si la tabla productos está vacía, retornar vacío (desactivar Demo Mode)
        // $products = $this->getProductsByCategory($category);
        $products = [];

        return Inertia::render('Category', [
            'category' => ucfirst(str_replace('-', ' ', $category)),
            'products' => $products,
        ]);
    }

    /**
     * Get products for a specific category.
     * 
     * @param string $category
     * @return array
     */
    private function getProductsByCategory(string $category): array
    {
        // Datos de ejemplo - en producción vendrían de la base de datos
        $allProducts = [
            [
                'id' => '1',
                'name' => 'Aceite de Motor Sintético 5W-40',
                'price' => 599.00,
                'image' => 'https://via.placeholder.com/260x220?text=Aceite+Motor',
                'category' => 'aceites',
                'sku' => 'OIL-5W40-001',
            ],
            [
                'id' => '2',
                'name' => 'Filtro de Aire Premium',
                'price' => 299.00,
                'image' => 'https://via.placeholder.com/260x220?text=Filtro+Aire',
                'category' => 'filtros',
                'sku' => 'FIL-AIR-001',
            ],
            [
                'id' => '3',
                'name' => 'Pastillas de Freno Cerámicas',
                'price' => 899.00,
                'image' => 'https://via.placeholder.com/260x220?text=Pastillas+Freno',
                'category' => 'frenos',
                'sku' => 'BRK-PAD-001',
            ],
            [
                'id' => '4',
                'name' => 'Bujías de Iridio',
                'price' => 450.00,
                'image' => 'https://via.placeholder.com/260x220?text=Bujias',
                'category' => 'encendido',
                'sku' => 'SPK-IRD-001',
            ],
            [
                'id' => '5',
                'name' => 'Batería 12V 100Ah',
                'price' => 1299.00,
                'image' => 'https://via.placeholder.com/260x220?text=Bateria',
                'category' => 'electricidad',
                'sku' => 'BAT-12V-001',
            ],
            [
                'id' => '6',
                'name' => 'Correa de Distribución',
                'price' => 749.00,
                'image' => 'https://via.placeholder.com/260x220?text=Correa',
                'category' => 'motor',
                'sku' => 'BLT-DST-001',
            ],
            [
                'id' => '7',
                'name' => 'Amortiguadores Delanteros',
                'price' => 1599.00,
                'image' => 'https://via.placeholder.com/260x220?text=Amortiguadores',
                'category' => 'suspension',
                'sku' => 'SUS-AMR-001',
            ],
            [
                'id' => '8',
                'name' => 'Radiador de Aluminio',
                'price' => 1099.00,
                'image' => 'https://via.placeholder.com/260x220?text=Radiador',
                'category' => 'refrigeracion',
                'sku' => 'RAD-ALU-001',
            ],
            [
                'id' => '9',
                'name' => 'Termostato Automotriz',
                'price' => 349.00,
                'image' => 'https://via.placeholder.com/260x220?text=Termostato',
                'category' => 'refrigeracion',
                'sku' => 'THR-AUT-001',
            ],
            [
                'id' => '10',
                'name' => 'Sensor de Oxígeno',
                'price' => 599.00,
                'image' => 'https://via.placeholder.com/260x220?text=Sensor',
                'category' => 'sensores',
                'sku' => 'SEN-OXY-001',
            ],
            [
                'id' => '11',
                'name' => 'Alternador 120A',
                'price' => 1399.00,
                'image' => 'https://via.placeholder.com/260x220?text=Alternador',
                'category' => 'electricidad',
                'sku' => 'ALT-120A-001',
            ],
            [
                'id' => '12',
                'name' => 'Compresor de Aire Acondicionado',
                'price' => 1899.00,
                'image' => 'https://via.placeholder.com/260x220?text=Compresor',
                'category' => 'climatizacion',
                'sku' => 'CMP-AC-001',
            ],
            [
                'id' => '13',
                'name' => 'Aceite de Motor Mineral 10W-30',
                'price' => 399.00,
                'image' => 'https://via.placeholder.com/260x220?text=Aceite+Mineral',
                'category' => 'aceites',
                'sku' => 'OIL-10W30-001',
            ],
            [
                'id' => '14',
                'name' => 'Aceite de Transmisión ATF',
                'price' => 549.00,
                'image' => 'https://via.placeholder.com/260x220?text=Aceite+ATF',
                'category' => 'aceites',
                'sku' => 'OIL-ATF-001',
            ],
            [
                'id' => '15',
                'name' => 'Filtro de Cabina',
                'price' => 199.00,
                'image' => 'https://via.placeholder.com/260x220?text=Filtro+Cabina',
                'category' => 'filtros',
                'sku' => 'FIL-CAB-001',
            ],
            [
                'id' => '16',
                'name' => 'Filtro de Combustible',
                'price' => 249.00,
                'image' => 'https://via.placeholder.com/260x220?text=Filtro+Combustible',
                'category' => 'filtros',
                'sku' => 'FIL-FUL-001',
            ],
        ];

        // Filtrar productos por categoría
        $filtered = array_filter($allProducts, function ($product) use ($category) {
            return $product['category'] === $category;
        });

        // Si no hay productos en la categoría, retornar todos
        if (empty($filtered)) {
            return $allProducts;
        }

        return array_values($filtered);
    }
}
