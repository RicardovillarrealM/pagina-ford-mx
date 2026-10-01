import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import Sidebar from '@/Components_Admin/Sidebar';
import AdminHeader from '@/Components_Admin/AdminHeader';
import {
    Plus,
    Trash2,
    Edit3,
    Eye,
    EyeOff,
    Image as ImageIcon,
    Lock,
    ExternalLink,
    Layers,
    Sparkles,
    UploadCloud,
    X,
    Check,
    AlertCircle,
    Truck,
    Shield
} from 'lucide-react';
import Swal from 'sweetalert2';

interface Banner {
    id: number;
    section: 'hero' | 'liquidation' | 'promo_card';
    title: string;
    subtitle: string | null;
    badge: string | null;
    button_text: string | null;
    button_link: string | null;
    image_path: string | null;
    image_url: string | null;
    bg_color: string | null;
    extra_data: any | null;
    order: number;
    is_active: boolean;
}

interface Props {
    auth: {
        user: any;
    };
    heroSlides: Banner[];
    liquidationBanner: Banner | null;
    promoCards: Banner[];
}

const PRESET_GRADIENTS = [
    { label: 'Rojo Motorcraft', value: 'bg-gradient-to-r from-[#DF0A22] to-[#800512]' },
    { label: 'Negro Elegante', value: 'bg-gradient-to-r from-[#101010] to-[#2d2d2d]' },
    { label: 'Rojo Deportivo', value: 'bg-gradient-to-r from-[#d90000] to-[#b30000]' },
    { label: 'Azul Ford Clásico', value: 'bg-gradient-to-r from-[#003478] to-[#001f4d]' },
    { label: 'Gris Oscuro Carbón', value: 'bg-gradient-to-br from-gray-900 to-gray-800' },
];

export default function BannersIndex({ auth, heroSlides, liquidationBanner, promoCards }: Props) {
    const [activeTab, setActiveTab] = useState<'hero' | 'liquidation' | 'promos'>('hero');

    // Estado Modal Slide/Promo
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingBanner, setEditingBanner] = useState<Banner | null>(null);
    const [targetSection, setTargetSection] = useState<'hero' | 'promo_card'>('hero');

    // Campos formulario modal
    const [formTitle, setFormTitle] = useState('');
    const [formSubtitle, setFormSubtitle] = useState('');
    const [formBadge, setFormBadge] = useState('');
    const [formButtonText, setFormButtonText] = useState('');
    const [formButtonLink, setFormButtonLink] = useState('');
    const [formBgColor, setFormBgColor] = useState(PRESET_GRADIENTS[0].value);
    const [formImage, setFormImage] = useState<File | null>(null);
    const [formImagePreview, setFormImagePreview] = useState<string | null>(null);
    const [formRemoveImage, setFormRemoveImage] = useState(false);
    const [formIsActive, setFormIsActive] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Campos Formulario Liquidación
    const [liqTitle, setLiqTitle] = useState(liquidationBanner?.title || 'REMATE DE REFACCIONES FORD');
    const [liqSubtitle, setLiqSubtitle] = useState(liquidationBanner?.subtitle || '');
    const [liqShowBadge, setLiqShowBadge] = useState(!!liquidationBanner?.badge);
    const [liqBadge, setLiqBadge] = useState(liquidationBanner?.badge || '¡Liquidación de Inventario!');
    const [liqButtonText, setLiqButtonText] = useState(liquidationBanner?.button_text || 'Ver Liquidación Ahora');
    const [liqButtonLink, setLiqButtonLink] = useState(liquidationBanner?.button_link || '/categoria/ford');
    const [liqBgColor, setLiqBgColor] = useState(liquidationBanner?.bg_color || 'bg-[#003478]');
    const [liqIsActive, setLiqIsActive] = useState(liquidationBanner ? liquidationBanner.is_active : true);
    const [liqDiscountTitle, setLiqDiscountTitle] = useState(liquidationBanner?.extra_data?.discount_title || 'Descuentos de hasta');
    const [liqDiscountPercent, setLiqDiscountPercent] = useState(liquidationBanner?.extra_data?.discount_percent || '70%');
    const [liqDiscountCaption, setLiqDiscountCaption] = useState(liquidationBanner?.extra_data?.discount_caption || 'En piezas seleccionadas');
    const [liqImage, setLiqImage] = useState<File | null>(null);
    const [liqImagePreview, setLiqImagePreview] = useState<string | null>(liquidationBanner?.image_url || null);
    const [liqRemoveImage, setLiqRemoveImage] = useState(false);
    const [isLiqSubmitting, setIsLiqSubmitting] = useState(false);

    // Abrir modal para crear
    const handleOpenCreateModal = (section: 'hero' | 'promo_card') => {
        setEditingBanner(null);
        setTargetSection(section);
        setFormTitle('');
        setFormSubtitle('');
        setFormBadge(section === 'promo_card' ? 'Oferta Limitada' : '');
        setFormButtonText(section === 'hero' ? 'Ver Catálogo' : 'Ver Oferta');
        setFormButtonLink('/categoria/todos');
        setFormBgColor(PRESET_GRADIENTS[0].value);
        setFormImage(null);
        setFormImagePreview(null);
        setFormRemoveImage(false);
        setFormIsActive(true);
        setIsModalOpen(true);
    };

    // Abrir modal para editar
    const handleOpenEditModal = (banner: Banner) => {
        setEditingBanner(banner);
        setTargetSection(banner.section as any);
        setFormTitle(banner.title);
        setFormSubtitle(banner.subtitle || '');
        setFormBadge(banner.badge || '');
        setFormButtonText(banner.button_text || '');
        setFormButtonLink(banner.button_link || '');
        setFormBgColor(banner.bg_color || PRESET_GRADIENTS[0].value);
        setFormImage(null);
        setFormImagePreview(banner.image_url || null);
        setFormRemoveImage(false);
        setFormIsActive(banner.is_active);
        setIsModalOpen(true);
    };

    // Manejo de archivo en modal
    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setFormImage(file);
            setFormImagePreview(URL.createObjectURL(file));
            setFormRemoveImage(false);
        }
    };

    // Manejo de archivo en liquidación
    const handleLiqImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setLiqImage(file);
            setLiqImagePreview(URL.createObjectURL(file));
            setLiqRemoveImage(false);
        }
    };

    // Guardar / Actualizar Slide o Promo Card
    const handleSubmitSlide = (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);

        const formData = new FormData();
        formData.append('section', targetSection);
        formData.append('title', formTitle);
        formData.append('subtitle', formSubtitle);
        formData.append('badge', formBadge);
        formData.append('button_text', formButtonText);
        formData.append('button_link', formButtonLink);
        formData.append('bg_color', formBgColor);
        formData.append('is_active', formIsActive ? '1' : '0');

        if (formImage) {
            formData.append('image', formImage);
        }
        if (formRemoveImage) {
            formData.append('remove_image', '1');
        }

        if (editingBanner) {
            router.post(route('admin.banners.update', editingBanner.id), formData, {
                onSuccess: () => {
                    setIsModalOpen(false);
                    setIsSubmitting(false);
                    Swal.fire({
                        title: '¡Actualizado!',
                        text: 'El banner ha sido modificado con éxito.',
                        icon: 'success',
                        confirmButtonColor: '#DF0A22',
                        timer: 2000,
                    });
                },
                onError: (errors) => {
                    setIsSubmitting(false);
                    Swal.fire('Error', Object.values(errors).flat().join('\n'), 'error');
                }
            });
        } else {
            router.post(route('admin.banners.store'), formData, {
                onSuccess: () => {
                    setIsModalOpen(false);
                    setIsSubmitting(false);
                    Swal.fire({
                        title: '¡Creado!',
                        text: 'El banner fue agregado a la portada.',
                        icon: 'success',
                        confirmButtonColor: '#DF0A22',
                        timer: 2000,
                    });
                },
                onError: (errors) => {
                    setIsSubmitting(false);
                    Swal.fire('Error', Object.values(errors).flat().join('\n'), 'error');
                }
            });
        }
    };

    // Guardar Banner de Liquidación
    const handleSaveLiquidation = (e: React.FormEvent) => {
        e.preventDefault();
        setIsLiqSubmitting(true);

        const formData = new FormData();
        formData.append('section', 'liquidation');
        formData.append('title', liqTitle);
        formData.append('subtitle', liqSubtitle);
        formData.append('badge', liqShowBadge ? liqBadge : '');
        formData.append('button_text', liqButtonText);
        formData.append('button_link', liqButtonLink);
        formData.append('bg_color', liqBgColor);
        formData.append('is_active', liqIsActive ? '1' : '0');

        formData.append('extra_data[discount_title]', liqDiscountTitle);
        formData.append('extra_data[discount_percent]', liqDiscountPercent);
        formData.append('extra_data[discount_caption]', liqDiscountCaption);

        if (liqImage) {
            formData.append('image', liqImage);
        }
        if (liqRemoveImage) {
            formData.append('remove_image', '1');
        }

        const endpoint = liquidationBanner
            ? route('admin.banners.update', liquidationBanner.id)
            : route('admin.banners.store');

        router.post(endpoint, formData, {
            onSuccess: () => {
                setIsLiqSubmitting(false);
                Swal.fire({
                    title: '¡Guardado!',
                    text: 'El banner de liquidación se ha actualizado en la portada.',
                    icon: 'success',
                    confirmButtonColor: '#DF0A22',
                    timer: 2000,
                });
            },
            onError: (err) => {
                setIsLiqSubmitting(false);
                Swal.fire('Error', Object.values(err).flat().join('\n'), 'error');
            }
        });
    };

    // Alternar Switch Activo/Pausado rápido
    const handleToggleStatus = (banner: Banner) => {
        router.patch(route('admin.banners.toggle-status', banner.id), {}, {
            preserveScroll: true,
        });
    };

    // Eliminar Banner
    const handleDeleteBanner = (banner: Banner) => {
        Swal.fire({
            title: '¿Eliminar este banner?',
            text: 'Esta acción no se puede deshacer y se borrará la imagen física.',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#DF0A22',
            cancelButtonColor: '#6B7280',
            confirmButtonText: 'Sí, eliminar',
            cancelButtonText: 'Cancelar'
        }).then((result) => {
            if (result.isConfirmed) {
                router.delete(route('admin.banners.destroy', banner.id), {
                    preserveScroll: true,
                    onSuccess: () => {
                        Swal.fire('Eliminado', 'El banner fue removido.', 'success');
                    }
                });
            }
        });
    };

    return (
        <div className="flex h-screen bg-gray-50 dark:bg-gray-900 font-sans transition-colors overflow-hidden">
            <Head title="Administración de Banners y Portada" />

            <Sidebar />

            <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
                <AdminHeader />

                <main className="p-6 md:p-8 max-w-7xl mx-auto w-full space-y-8">
                    {/* Header Principal */}
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-200 dark:border-gray-800 pb-6">
                        <div>
                            <div className="flex items-center gap-3">
                                <div className="p-2.5 bg-red-100 dark:bg-red-950/50 text-[#DF0A22] rounded-xl">
                                    <ImageIcon className="w-6 h-6" />
                                </div>
                                <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 dark:text-white">
                                    Banners y Portada
                                </h1>
                            </div>
                            <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
                                Gestiona las imágenes, promociones, botones y textos de la página principal en tiempo real.
                            </p>
                        </div>

                        {activeTab === 'hero' && (
                            <button
                                onClick={() => handleOpenCreateModal('hero')}
                                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#DF0A22] hover:bg-[#b5071a] text-white font-bold rounded-xl shadow-md transition-all transform hover:scale-[1.02]"
                            >
                                <Plus size={20} />
                                Nuevo Slide
                            </button>
                        )}
                    </div>

                    {/* Selector de Pestañas */}
                    <div className="flex flex-wrap gap-2 border-b border-gray-200 dark:border-gray-800">
                        <button
                            onClick={() => setActiveTab('hero')}
                            className={`flex items-center gap-2.5 px-5 py-3 border-b-2 font-bold text-sm transition-all ${
                                activeTab === 'hero'
                                    ? 'border-[#DF0A22] text-[#DF0A22]'
                                    : 'border-transparent text-gray-500 hover:text-gray-900 dark:hover:text-white'
                            }`}
                        >
                            <Layers size={18} />
                            1. Carrusel Principal (Slides)
                            <span className="ml-1 text-xs px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300">
                                {heroSlides.length}
                            </span>
                        </button>

                        <button
                            onClick={() => setActiveTab('liquidation')}
                            className={`flex items-center gap-2.5 px-5 py-3 border-b-2 font-bold text-sm transition-all ${
                                activeTab === 'liquidation'
                                    ? 'border-[#DF0A22] text-[#DF0A22]'
                                    : 'border-transparent text-gray-500 hover:text-gray-900 dark:hover:text-white'
                            }`}
                        >
                            <Sparkles size={18} />
                            2. Banner de Liquidación (Ancho)
                            <span className={`ml-1 text-xs px-2 py-0.5 rounded-full ${
                                liqIsActive ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300' : 'bg-gray-100 text-gray-500'
                            }`}>
                                {liqIsActive ? 'Activo' : 'Pausado'}
                            </span>
                        </button>

                        <button
                            onClick={() => setActiveTab('promos')}
                            className={`flex items-center gap-2.5 px-5 py-3 border-b-2 font-bold text-sm transition-all ${
                                activeTab === 'promos'
                                    ? 'border-[#DF0A22] text-[#DF0A22]'
                                    : 'border-transparent text-gray-500 hover:text-gray-900 dark:hover:text-white'
                            }`}
                        >
                            <Truck size={18} />
                            3. Tarjetas Promocionales (3 Bloques)
                            <span className="ml-1 text-xs px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300">
                                2 Editables + 1 Fija
                            </span>
                        </button>
                    </div>

                    {/* PESTAÑA 1: CARRUSEL PRINCIPAL (SLIDES) */}
                    {activeTab === 'hero' && (
                        <div className="space-y-6">
                            <div className="bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/50 rounded-2xl p-4 flex items-start gap-3">
                                <Sparkles className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
                                <p className="text-sm text-blue-900 dark:text-blue-200">
                                    Estos cuadros pasan cada 5 segundos en la parte superior de la portada. Puedes cambiar su orden, pausar promociones viejas o subir fondos diseñados en imagen.
                                </p>
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                {heroSlides.map((slide, idx) => (
                                    <div
                                        key={slide.id}
                                        className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl shadow-sm overflow-hidden flex flex-col"
                                    >
                                        {/* Vista previa en miniatura */}
                                        <div className={`relative h-44 ${slide.bg_color || 'bg-gray-900'} overflow-hidden flex items-center justify-center p-6 text-center`}>
                                            {slide.image_url && (
                                                <>
                                                    <img
                                                        src={slide.image_url}
                                                        alt={slide.title}
                                                        className="absolute inset-0 w-full h-full object-cover"
                                                    />
                                                    <div className="absolute inset-0 bg-black/50 backdrop-blur-[1px]"></div>
                                                </>
                                            )}
                                            <div className="relative z-10 text-white max-w-sm">
                                                <span className="text-[11px] font-bold bg-white/20 px-2.5 py-0.5 rounded-full uppercase tracking-wider mb-2 inline-block">
                                                    Slide #{idx + 1}
                                                </span>
                                                <h3 className="text-lg md:text-xl font-extrabold line-clamp-1">
                                                    {slide.title}
                                                </h3>
                                                {slide.subtitle && (
                                                    <p className="text-xs text-gray-200 mt-1 line-clamp-2">
                                                        {slide.subtitle}
                                                    </p>
                                                )}
                                                <span className="inline-block mt-3 px-3 py-1 bg-white text-[#DF0A22] text-xs font-bold rounded-full shadow">
                                                    {slide.button_text || 'Ver Catálogo'}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Acciones y Detalles */}
                                        <div className="p-4 flex-1 flex flex-col justify-between space-y-4">
                                            <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                                                <div className="flex items-center gap-1.5">
                                                    <ExternalLink size={14} />
                                                    <span className="truncate max-w-[200px]" title={slide.button_link || '#'}>
                                                        Destino: <strong className="text-gray-800 dark:text-gray-200">{slide.button_link || 'Todos'}</strong>
                                                    </span>
                                                </div>
                                                <span className={`px-2.5 py-1 rounded-full font-bold ${
                                                    slide.is_active
                                                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                                                        : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300'
                                                }`}>
                                                    {slide.is_active ? 'Activo en tienda' : 'Pausado'}
                                                </span>
                                            </div>

                                            <div className="flex items-center justify-between pt-3 border-t border-gray-100 dark:border-gray-700">
                                                <button
                                                    onClick={() => handleToggleStatus(slide)}
                                                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                                                        slide.is_active
                                                            ? 'bg-amber-50 hover:bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300'
                                                            : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                                                    }`}
                                                >
                                                    {slide.is_active ? <EyeOff size={14} /> : <Eye size={14} />}
                                                    {slide.is_active ? 'Pausar Slide' : 'Activar Slide'}
                                                </button>

                                                <div className="flex items-center gap-2">
                                                    <button
                                                        onClick={() => handleOpenEditModal(slide)}
                                                        className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors"
                                                        title="Editar contenido"
                                                    >
                                                        <Edit3 size={18} />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDeleteBanner(slide)}
                                                        className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors"
                                                        title="Eliminar slide"
                                                    >
                                                        <Trash2 size={18} />
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* PESTAÑA 2: BANNER DE LIQUIDACIÓN (IMAGEN 2) */}
                    {activeTab === 'liquidation' && (
                        <div className="space-y-8">
                            {/* Previsualización en Vivo */}
                            <div className="space-y-2">
                                <label className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                    Previsualización en tiempo real
                                </label>
                                <div className={`w-full ${liqBgColor} text-white py-8 px-6 rounded-2xl relative overflow-hidden shadow-lg`}>
                                    {liqImagePreview && (
                                        <>
                                            <img
                                                src={liqImagePreview}
                                                alt="Fondo Liquidación"
                                                className="absolute inset-0 w-full h-full object-cover"
                                            />
                                            <div className="absolute inset-0 bg-[#003478]/85"></div>
                                        </>
                                    )}
                                    <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
                                        <div className="flex-1 text-center md:text-left">
                                            {liqShowBadge && (
                                                <span className="inline-block bg-orange-600 text-white text-xs font-bold px-3 py-1 rounded-full mb-3 uppercase tracking-wider shadow">
                                                    {liqBadge || '¡Liquidación!'}
                                                </span>
                                            )}
                                            <h2 className="text-2xl md:text-3xl font-black mb-2">
                                                {liqTitle || 'Título de Liquidación'}
                                            </h2>
                                            <p className="text-xs md:text-sm text-blue-100 max-w-xl line-clamp-2 mb-4">
                                                {liqSubtitle || 'Descripción del remate y piezas originales.'}
                                            </p>
                                            <span className="inline-flex items-center gap-2 bg-white text-[#003478] px-5 py-2 rounded-lg font-bold text-xs shadow">
                                                {liqButtonText || 'Ver Liquidación'} <Truck size={16} />
                                            </span>
                                        </div>

                                        <div className="bg-white/10 backdrop-blur-sm border border-white/20 p-5 rounded-xl text-center min-w-[180px]">
                                            <p className="text-blue-200 text-xs uppercase tracking-wider">{liqDiscountTitle}</p>
                                            <p className="text-4xl font-black text-white">{liqDiscountPercent}</p>
                                            <p className="text-white text-xs border-t border-white/20 pt-2 mt-1">{liqDiscountCaption}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Formulario de Configuración de Liquidación */}
                            <form onSubmit={handleSaveLiquidation} className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-6 md:p-8 space-y-6 shadow-sm">
                                <div className="flex items-center justify-between pb-4 border-b border-gray-100 dark:border-gray-700">
                                    <div>
                                        <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                                            Contenido del Banner de Liquidación
                                        </h3>
                                        <p className="text-xs text-gray-500 dark:text-gray-400">
                                            Ajusta los textos, botón y el porcentaje de descuento que se mostrará a los clientes.
                                        </p>
                                    </div>

                                    {/* Switch Visibilidad */}
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <span className="text-xs font-semibold text-gray-600 dark:text-gray-300">
                                            {liqIsActive ? 'Visible en Tienda' : 'Oculto'}
                                        </span>
                                        <input
                                            type="checkbox"
                                            checked={liqIsActive}
                                            onChange={(e) => setLiqIsActive(e.target.checked)}
                                            className="w-5 h-5 text-[#DF0A22] rounded focus:ring-[#DF0A22]"
                                        />
                                    </label>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {/* Etiqueta Opcional (Badge Naranja) */}
                                    <div className="space-y-3 p-4 bg-orange-50/50 dark:bg-orange-950/20 border border-orange-200/60 dark:border-orange-900/40 rounded-xl md:col-span-2">
                                        <div className="flex items-center justify-between">
                                            <label className="text-sm font-bold text-gray-800 dark:text-gray-200 flex items-center gap-2">
                                                <Sparkles className="w-4 h-4 text-orange-600" />
                                                Etiqueta Destacada Naranja (Opcional)
                                            </label>
                                            <label className="flex items-center gap-2 text-xs font-medium text-gray-600 dark:text-gray-300 cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={liqShowBadge}
                                                    onChange={(e) => setLiqShowBadge(e.target.checked)}
                                                    className="w-4 h-4 text-orange-600 rounded focus:ring-orange-500"
                                                />
                                                Activar etiqueta
                                            </label>
                                        </div>
                                        {liqShowBadge && (
                                            <input
                                                type="text"
                                                value={liqBadge}
                                                onChange={(e) => setLiqBadge(e.target.value)}
                                                placeholder="Ej: ¡LIQUIDACIÓN DE INVENTARIO!"
                                                className="w-full px-4 py-2 rounded-lg border border-orange-300 dark:border-orange-800 bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-orange-500"
                                            />
                                        )}
                                    </div>

                                    {/* Título Principal */}
                                    <div className="space-y-1">
                                        <label className="text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300">
                                            Título Principal
                                        </label>
                                        <input
                                            type="text"
                                            value={liqTitle}
                                            onChange={(e) => setLiqTitle(e.target.value)}
                                            required
                                            className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-[#DF0A22]"
                                        />
                                    </div>

                                    {/* Enlace del Botón */}
                                    <div className="space-y-1">
                                        <label className="text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300">
                                            Enlace de Destino
                                        </label>
                                        <input
                                            type="text"
                                            value={liqButtonLink}
                                            onChange={(e) => setLiqButtonLink(e.target.value)}
                                            placeholder="/categoria/ford o URL completa"
                                            className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-[#DF0A22]"
                                        />
                                    </div>

                                    {/* Descripción / Subtítulo */}
                                    <div className="space-y-1 md:col-span-2">
                                        <label className="text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300">
                                            Descripción del Anuncio
                                        </label>
                                        <textarea
                                            value={liqSubtitle}
                                            onChange={(e) => setLiqSubtitle(e.target.value)}
                                            rows={2}
                                            className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-[#DF0A22]"
                                        />
                                    </div>

                                    {/* Texto del Botón */}
                                    <div className="space-y-1">
                                        <label className="text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300">
                                            Texto del Botón
                                        </label>
                                        <input
                                            type="text"
                                            value={liqButtonText}
                                            onChange={(e) => setLiqButtonText(e.target.value)}
                                            className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-[#DF0A22]"
                                        />
                                    </div>

                                    {/* Porcentaje de Descuento */}
                                    <div className="grid grid-cols-3 gap-2">
                                        <div className="space-y-1">
                                            <label className="text-[11px] font-bold uppercase text-gray-500">Cabecera</label>
                                            <input
                                                type="text"
                                                value={liqDiscountTitle}
                                                onChange={(e) => setLiqDiscountTitle(e.target.value)}
                                                className="w-full px-3 py-2 text-xs rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-[11px] font-bold uppercase text-gray-500">Porcentaje</label>
                                            <input
                                                type="text"
                                                value={liqDiscountPercent}
                                                onChange={(e) => setLiqDiscountPercent(e.target.value)}
                                                className="w-full px-3 py-2 text-xs rounded font-bold text-[#DF0A22] border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900"
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-[11px] font-bold uppercase text-gray-500">Leyenda</label>
                                            <input
                                                type="text"
                                                value={liqDiscountCaption}
                                                onChange={(e) => setLiqDiscountCaption(e.target.value)}
                                                className="w-full px-3 py-2 text-xs rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
                                            />
                                        </div>
                                    </div>

                                    {/* Imagen de Fondo Opcional */}
                                    <div className="space-y-2 md:col-span-2">
                                        <label className="text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300">
                                            Imagen de Fondo Personalizada (Opcional)
                                        </label>
                                        <div className="flex items-center gap-4">
                                            <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 text-gray-700 dark:text-gray-200 rounded-lg text-sm font-semibold transition-colors">
                                                <UploadCloud size={18} />
                                                Subir Imagen
                                                <input
                                                    type="file"
                                                    accept="image/*"
                                                    onChange={handleLiqImageChange}
                                                    className="hidden"
                                                />
                                            </label>

                                            {liqImagePreview && (
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setLiqImage(null);
                                                        setLiqImagePreview(null);
                                                        setLiqRemoveImage(true);
                                                    }}
                                                    className="inline-flex items-center gap-1.5 text-xs text-red-600 hover:text-red-700 font-semibold"
                                                >
                                                    <X size={16} /> Quitar imagen y usar color azul
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <div className="pt-4 border-t border-gray-100 dark:border-gray-700 flex justify-end">
                                    <button
                                        type="submit"
                                        disabled={isLiqSubmitting}
                                        className="px-6 py-2.5 bg-[#DF0A22] hover:bg-[#b5071a] text-white font-bold rounded-xl shadow-md transition-all disabled:opacity-50"
                                    >
                                        {isLiqSubmitting ? 'Guardando...' : 'Guardar Cambios de Liquidación'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}

                    {/* PESTAÑA 3: TARJETAS PROMOCIONALES (IMAGEN 3) */}
                    {activeTab === 'promos' && (
                        <div className="space-y-6">
                            <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 rounded-2xl p-4 flex items-start gap-3">
                                <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 mt-0.5 flex-shrink-0" />
                                <p className="text-sm text-amber-900 dark:text-amber-200">
                                    Las primeras <strong>2 tarjetas</strong> son promocionales y 100% editables (ofertas de afinación, accesorios, etc.). La <strong>tercera tarjeta (TikTok)</strong> es institucional fija para resguardar la presencia de la agencia en redes sociales.
                                </p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                {/* Tarjeta 1 (Editable) */}
                                {promoCards[0] && (
                                    <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-5 shadow-sm flex flex-col justify-between space-y-4">
                                        <div className="space-y-2">
                                            <div className="flex items-center justify-between">
                                                <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                                                    Tarjeta 1 (Izquierda)
                                                </span>
                                                <span className={`text-[11px] px-2 py-0.5 rounded-full font-bold ${
                                                    promoCards[0].is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-100 text-gray-600'
                                                }`}>
                                                    {promoCards[0].is_active ? 'Activa' : 'Pausada'}
                                                </span>
                                            </div>

                                            {/* Preview miniatura */}
                                            <div className={`h-40 rounded-xl p-4 ${promoCards[0].bg_color || 'bg-gray-900'} relative overflow-hidden flex flex-col justify-center text-white shadow-inner`}>
                                                {promoCards[0].image_url && (
                                                    <>
                                                        <img src={promoCards[0].image_url} alt="" className="absolute inset-0 w-full h-full object-cover" />
                                                        <div className="absolute inset-0 bg-black/60"></div>
                                                    </>
                                                )}
                                                {promoCards[0].badge && (
                                                    <span className="relative z-10 text-[10px] font-bold bg-red-600 text-white px-2 py-0.5 rounded-full w-max mb-1 uppercase tracking-wider">
                                                        {promoCards[0].badge}
                                                    </span>
                                                )}
                                                <h4 className="relative z-10 text-base font-extrabold line-clamp-2">
                                                    {promoCards[0].title}
                                                </h4>
                                                <p className="relative z-10 text-xs text-gray-300 mt-1 line-clamp-1">
                                                    {promoCards[0].subtitle}
                                                </p>
                                                <span className="relative z-10 text-xs font-bold mt-2 text-white flex items-center gap-1">
                                                    {promoCards[0].button_text || 'Ver Oferta'} <Truck size={14} />
                                                </span>
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-between pt-2 border-t border-gray-100 dark:border-gray-700">
                                            <button
                                                onClick={() => handleToggleStatus(promoCards[0])}
                                                className="text-xs text-gray-600 hover:text-gray-900 dark:text-gray-300 font-semibold"
                                            >
                                                {promoCards[0].is_active ? 'Pausar' : 'Activar'}
                                            </button>
                                            <button
                                                onClick={() => handleOpenEditModal(promoCards[0])}
                                                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg text-xs font-bold transition-colors"
                                            >
                                                <Edit3 size={14} /> Editar Tarjeta 1
                                            </button>
                                        </div>
                                    </div>
                                )}

                                {/* Tarjeta 2 (Editable) */}
                                {promoCards[1] && (
                                    <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-5 shadow-sm flex flex-col justify-between space-y-4">
                                        <div className="space-y-2">
                                            <div className="flex items-center justify-between">
                                                <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                                                    Tarjeta 2 (Centro)
                                                </span>
                                                <span className={`text-[11px] px-2 py-0.5 rounded-full font-bold ${
                                                    promoCards[1].is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-100 text-gray-600'
                                                }`}>
                                                    {promoCards[1].is_active ? 'Activa' : 'Pausada'}
                                                </span>
                                            </div>

                                            {/* Preview miniatura */}
                                            <div className={`h-40 rounded-xl p-4 ${promoCards[1].bg_color || 'bg-red-800'} relative overflow-hidden flex flex-col justify-center text-white shadow-inner`}>
                                                {promoCards[1].image_url && (
                                                    <>
                                                        <img src={promoCards[1].image_url} alt="" className="absolute inset-0 w-full h-full object-cover" />
                                                        <div className="absolute inset-0 bg-black/60"></div>
                                                    </>
                                                )}
                                                {promoCards[1].badge && (
                                                    <span className="relative z-10 text-[10px] font-bold bg-white/20 text-white px-2 py-0.5 rounded-full w-max mb-1 uppercase tracking-wider">
                                                        {promoCards[1].badge}
                                                    </span>
                                                )}
                                                <h4 className="relative z-10 text-base font-extrabold line-clamp-2">
                                                    {promoCards[1].title}
                                                </h4>
                                                <p className="relative z-10 text-xs text-white/90 mt-1 line-clamp-1">
                                                    {promoCards[1].subtitle}
                                                </p>
                                                <span className="relative z-10 text-xs font-bold mt-2 text-white flex items-center gap-1">
                                                    {promoCards[1].button_text || 'Explorar'} <Shield size={14} />
                                                </span>
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-between pt-2 border-t border-gray-100 dark:border-gray-700">
                                            <button
                                                onClick={() => handleToggleStatus(promoCards[1])}
                                                className="text-xs text-gray-600 hover:text-gray-900 dark:text-gray-300 font-semibold"
                                            >
                                                {promoCards[1].is_active ? 'Pausar' : 'Activar'}
                                            </button>
                                            <button
                                                onClick={() => handleOpenEditModal(promoCards[1])}
                                                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg text-xs font-bold transition-colors"
                                            >
                                                <Edit3 size={14} /> Editar Tarjeta 2
                                            </button>
                                        </div>
                                    </div>
                                )}

                                {/* Tarjeta 3 (FIJA INSTITUCIONAL - TikTok) */}
                                <div className="bg-gradient-to-br from-gray-900 to-black border-2 border-dashed border-[#fe2c55]/40 rounded-2xl p-5 flex flex-col justify-between text-white relative">
                                    <div className="absolute top-4 right-4 flex items-center gap-1 px-2.5 py-1 bg-[#fe2c55]/20 border border-[#fe2c55]/40 rounded-full text-[11px] font-bold text-[#fe2c55]">
                                        <Lock size={12} />
                                        Bloque Fijo
                                    </div>

                                    <div className="space-y-3 mt-4">
                                        <div className="flex items-center gap-2">
                                            <svg viewBox="0 0 24 24" className="w-5 h-5 fill-[#fe2c55]" xmlns="http://www.w3.org/2000/svg">
                                                <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.02 1.59 4.23.83.99 1.97 1.69 3.22 2.01.02 1.34-.01 2.68-.02 4.02-1.22-.09-2.42-.58-3.41-1.31-.86-.61-1.54-1.46-1.99-2.42V14.1c0 1.25-.26 2.5-.77 3.66-.75 1.63-2.14 2.92-3.83 3.53-1.63.6-3.45.6-5.08-.01-1.68-.61-3.07-1.89-3.83-3.52-.76-1.63-1-3.48-.68-5.26.47-2.39 2.04-4.52 4.23-5.49 1.48-.64 3.12-.76 4.67-.35v4.11c-.81-.29-1.7-.27-2.5.06-1.07.43-1.89 1.33-2.22 2.45-.33 1.13-.13 2.37.53 3.32.65.94 1.7 1.52 2.84 1.56 1.19.06 2.39-.49 3.02-1.52.41-.65.62-1.42.61-2.19V.02z" />
                                            </svg>
                                            <span className="text-xs font-bold text-gray-300">@ford_zapata_pachuca</span>
                                        </div>

                                        <h4 className="text-lg font-black text-white">
                                            Síguenos en <span className="text-[#fe2c55]">TikTok</span>
                                        </h4>

                                        <p className="text-xs text-gray-400 leading-relaxed">
                                            Tarjeta institucional protegida para la comunidad y redes sociales de la agencia Ford Zapata Pachuca.
                                        </p>
                                    </div>

                                    <div className="pt-4 border-t border-white/10 flex items-center justify-between">
                                        <span className="text-[11px] text-gray-500 font-medium">No editable</span>
                                        <a
                                            href="https://www.tiktok.com/@ford_zapata_pachuca"
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1.5 text-xs text-[#00f2ea] hover:underline font-bold"
                                        >
                                            Ver perfil <ExternalLink size={12} />
                                        </a>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </main>
            </div>

            {/* MODAL EDITAR / CREAR SLIDE O PROMO */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 overflow-y-auto">
                    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-lg w-full p-6 space-y-6 my-8">
                        <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-gray-700">
                            <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                                <Edit3 size={18} className="text-[#DF0A22]" />
                                {editingBanner ? 'Editar Banner' : 'Crear Nuevo Banner'}
                            </h3>
                            <button
                                onClick={() => setIsModalOpen(false)}
                                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmitSlide} className="space-y-4">
                            {/* Título */}
                            <div className="space-y-1">
                                <label className="text-xs font-bold uppercase text-gray-700 dark:text-gray-300">
                                    Título Principal *
                                </label>
                                <input
                                    type="text"
                                    value={formTitle}
                                    onChange={(e) => setFormTitle(e.target.value)}
                                    required
                                    placeholder="Ej: Repuestos Genuinos Ford"
                                    className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-[#DF0A22]"
                                />
                            </div>

                            {/* Subtítulo */}
                            <div className="space-y-1">
                                <label className="text-xs font-bold uppercase text-gray-700 dark:text-gray-300">
                                    Subtítulo / Frase explicativa
                                </label>
                                <textarea
                                    value={formSubtitle}
                                    onChange={(e) => setFormSubtitle(e.target.value)}
                                    rows={2}
                                    placeholder="Ej: Mantén tu vehículo como nuevo con piezas originales."
                                    className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-[#DF0A22]"
                                />
                            </div>

                            {/* Etiqueta (Badge) */}
                            {targetSection === 'promo_card' && (
                                <div className="space-y-1">
                                    <label className="text-xs font-bold uppercase text-gray-700 dark:text-gray-300">
                                        Etiqueta Superior (Badge)
                                    </label>
                                    <input
                                        type="text"
                                        value={formBadge}
                                        onChange={(e) => setFormBadge(e.target.value)}
                                        placeholder="Ej: OFERTA LIMITADA, NOVEDAD..."
                                        className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-[#DF0A22]"
                                    />
                                </div>
                            )}

                            {/* Botón y Enlace */}
                            <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-1">
                                    <label className="text-xs font-bold uppercase text-gray-700 dark:text-gray-300">
                                        Texto del Botón
                                    </label>
                                    <input
                                        type="text"
                                        value={formButtonText}
                                        onChange={(e) => setFormButtonText(e.target.value)}
                                        placeholder="Ver Catálogo"
                                        className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-xs font-bold uppercase text-gray-700 dark:text-gray-300">
                                        Enlace al Clic
                                    </label>
                                    <input
                                        type="text"
                                        value={formButtonLink}
                                        onChange={(e) => setFormButtonLink(e.target.value)}
                                        placeholder="/categoria/todos"
                                        className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm"
                                    />
                                </div>
                            </div>

                            {/* Imagen de Fondo */}
                            <div className="space-y-2 pt-2 border-t border-gray-100 dark:border-gray-700">
                                <label className="text-xs font-bold uppercase text-gray-700 dark:text-gray-300">
                                    Imagen de Fondo (Opcional)
                                </label>
                                <div className="flex items-center gap-4">
                                    <label className="cursor-pointer inline-flex items-center gap-2 px-3 py-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 text-gray-700 dark:text-gray-200 rounded-lg text-xs font-semibold">
                                        <UploadCloud size={16} /> Subir Imagen
                                        <input
                                            type="file"
                                            accept="image/*"
                                            onChange={handleImageChange}
                                            className="hidden"
                                        />
                                    </label>

                                    {formImagePreview && (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setFormImage(null);
                                                setFormImagePreview(null);
                                                setFormRemoveImage(true);
                                            }}
                                            className="text-xs text-red-600 hover:underline inline-flex items-center gap-1"
                                        >
                                            <X size={14} /> Quitar imagen
                                        </button>
                                    )}
                                </div>

                                {formImagePreview && (
                                    <div className="relative h-28 rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700 mt-2">
                                        <img src={formImagePreview} alt="Preview" className="w-full h-full object-cover" />
                                    </div>
                                )}
                            </div>

                            {/* Color de Fondo Predeterminado */}
                            {!formImagePreview && (
                                <div className="space-y-1">
                                    <label className="text-xs font-bold uppercase text-gray-700 dark:text-gray-300">
                                        Degradado de Fondo
                                    </label>
                                    <select
                                        value={formBgColor}
                                        onChange={(e) => setFormBgColor(e.target.value)}
                                        className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm"
                                    >
                                        {PRESET_GRADIENTS.map((p) => (
                                            <option key={p.value} value={p.value}>
                                                {p.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            )}

                            {/* Switch Activo */}
                            <div className="pt-2 flex items-center justify-between">
                                <label className="text-xs font-bold text-gray-700 dark:text-gray-300">
                                    Estado en Tienda
                                </label>
                                <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold">
                                    <input
                                        type="checkbox"
                                        checked={formIsActive}
                                        onChange={(e) => setFormIsActive(e.target.checked)}
                                        className="w-4 h-4 text-[#DF0A22] rounded focus:ring-[#DF0A22]"
                                    />
                                    {formIsActive ? 'Activo' : 'Pausado'}
                                </label>
                            </div>

                            {/* Botones de acción */}
                            <div className="pt-4 border-t border-gray-100 dark:border-gray-700 flex justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="px-4 py-2 text-sm text-gray-600 dark:text-gray-400 font-semibold"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="px-5 py-2 bg-[#DF0A22] hover:bg-[#b5071a] text-white text-sm font-bold rounded-xl shadow transition-all disabled:opacity-50"
                                >
                                    {isSubmitting ? 'Guardando...' : (editingBanner ? 'Actualizar' : 'Crear Slide')}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
