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
    Shield,
    Palette,
    Percent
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

export const FRIENDLY_DESTINATIONS = [
    { label: '📦 Catálogo Completo (Todos los productos)', value: '/categoria/todos' },
    { label: '🚗 Refacciones Ford (Originales)', value: '/categoria/ford' },
    { label: '🔧 Refacciones Motorcraft', value: '/categoria/motorcraft' },
    { label: '🔋 Baterías y Acumuladores', value: '/categoria/baterias' },
    { label: '🧪 Químicos, Aceites y Líquidos', value: '/categoria/quimicos' },
    { label: '🛑 Frenos, Balatas y Discos', value: '/categoria/frenos' },
    { label: '⚡ Promociones y Ofertas', value: '/promociones' },
    { label: '📞 Contactar Asesor de Ventas', value: '/contactanos' },
    { label: '🔗 Escribir otro enlace manualmente...', value: 'custom' },
];

export const BRAND_SWATCHES = [
    { name: 'Azul Ford Zapata', hex: '#003478' },
    { name: 'Rojo Motorcraft', hex: '#DF0A22' },
    { name: 'Negro Carbón', hex: '#111827' },
    { name: 'Azul Noche Profundo', hex: '#001a3d' },
    { name: 'Naranja Zapata', hex: '#EA580C' },
    { name: 'Gris Titanio', hex: '#374151' },
    { name: 'Azul Real', hex: '#1D4ED8' },
    { name: 'Verde Éxito', hex: '#047857' },
];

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

    // Helper para extraer colores de un gradient si ya existe
    const parseColorsFromGradient = (gradStr: string | null | undefined) => {
        if (!gradStr) return { c1: '#003478', c2: '#001a3d' };
        const matches = gradStr.match(/#(?:[0-9a-fA-F]{3}){1,2}/g);
        if (matches && matches.length >= 2) {
            return { c1: matches[0], c2: matches[1] };
        }
        if (matches && matches.length === 1) {
            return { c1: matches[0], c2: '#001a3d' };
        }
        return { c1: '#003478', c2: '#001a3d' };
    };

    const initialLiqBg = liquidationBanner?.bg_color || '#003478';
    const isInitialGrad = initialLiqBg.includes('linear-gradient');
    const parsedInitColors = parseColorsFromGradient(initialLiqBg);

    // Campos Formulario Liquidación
    const [liqTitle, setLiqTitle] = useState(liquidationBanner?.title || 'REMATE DE REFACCIONES FORD');
    const [liqSubtitle, setLiqSubtitle] = useState(liquidationBanner?.subtitle || '');
    const [liqShowBadge, setLiqShowBadge] = useState(!!liquidationBanner?.badge);
    const [liqBadge, setLiqBadge] = useState(liquidationBanner?.badge || '¡Liquidación de Inventario!');
    const [liqButtonText, setLiqButtonText] = useState(liquidationBanner?.button_text || 'Ver Liquidación Ahora');
    const [liqShowButton, setLiqShowButton] = useState<boolean>(
        liquidationBanner?.extra_data?.show_button !== false &&
        liquidationBanner?.extra_data?.show_button !== '0' &&
        liquidationBanner?.extra_data?.show_button !== 0 &&
        Boolean(liquidationBanner?.button_text)
    );

    // Selector de destino amigable para liquidación
    const initialLiqLink = liquidationBanner?.button_link || '/categoria/ford';
    const isPresetLiqLink = FRIENDLY_DESTINATIONS.some(d => d.value === initialLiqLink);
    const [liqLinkType, setLiqLinkType] = useState<string>(isPresetLiqLink ? initialLiqLink : 'custom');
    const [liqButtonLink, setLiqButtonLink] = useState(initialLiqLink);

    // Color y mapa de colores de 1 o 2 colores
    const [liqColorMode, setLiqColorMode] = useState<'solid' | 'gradient'>(isInitialGrad ? 'gradient' : 'solid');
    const [liqColor1, setLiqColor1] = useState(isInitialGrad ? parsedInitColors.c1 : (initialLiqBg.startsWith('#') ? initialLiqBg : '#003478'));
    const [liqColor2, setLiqColor2] = useState(parsedInitColors.c2);
    const [liqGradientAngle, setLiqGradientAngle] = useState('135deg');
    const [liqBgColor, setLiqBgColor] = useState(initialLiqBg);

    // Sincronizador de color
    const handleSyncColor = (mode: 'solid' | 'gradient', c1: string, c2: string, angle: string) => {
        if (mode === 'solid') {
            setLiqBgColor(c1);
        } else {
            setLiqBgColor(`linear-gradient(${angle}, ${c1} 0%, ${c2} 100%)`);
        }
    };

    const [liqIsActive, setLiqIsActive] = useState(liquidationBanner ? liquidationBanner.is_active : true);

    // Tarjeta de descuento opcional
    const [liqShowDiscount, setLiqShowDiscount] = useState<boolean>(
        liquidationBanner?.extra_data?.show_discount !== false &&
        liquidationBanner?.extra_data?.show_discount !== '0' &&
        liquidationBanner?.extra_data?.show_discount !== 0
    );
    const [liqDiscountTitle, setLiqDiscountTitle] = useState(liquidationBanner?.extra_data?.discount_title || 'Descuentos de hasta');
    const [liqDiscountPercent, setLiqDiscountPercent] = useState(liquidationBanner?.extra_data?.discount_percent || '70%');
    const [liqDiscountCaption, setLiqDiscountCaption] = useState(liquidationBanner?.extra_data?.discount_caption || 'En piezas seleccionadas');

    const [liqImage, setLiqImage] = useState<File | null>(null);
    const [liqImagePreview, setLiqImagePreview] = useState<string | null>(liquidationBanner?.image_url || null);
    const [liqRemoveImage, setLiqRemoveImage] = useState(false);
    const [isLiqSubmitting, setIsLiqSubmitting] = useState(false);

    // Selector de destino amigable para Modal Slide/Promo
    const [formLinkType, setFormLinkType] = useState<string>('/categoria/todos');
    const [formShowButton, setFormShowButton] = useState<boolean>(true);

    // Abrir modal para crear
    const handleOpenCreateModal = (section: 'hero' | 'promo_card') => {
        setEditingBanner(null);
        setTargetSection(section);
        setFormTitle('');
        setFormSubtitle('');
        setFormBadge(section === 'promo_card' ? 'Oferta Limitada' : '');
        setFormShowButton(true);
        setFormButtonText(section === 'hero' ? 'Ver Catálogo' : 'Ver Oferta');
        setFormLinkType('/categoria/todos');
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
        const hasBtn = banner.extra_data?.show_button !== false && 
                       banner.extra_data?.show_button !== '0' && 
                       banner.extra_data?.show_button !== 0 && 
                       Boolean(banner.button_text);
        setFormShowButton(hasBtn);
        setFormButtonText(banner.button_text || '');
        const isPreset = FRIENDLY_DESTINATIONS.some(d => d.value === (banner.button_link || ''));
        setFormLinkType(isPreset ? (banner.button_link || '/categoria/todos') : 'custom');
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
        formData.append('button_text', formShowButton ? formButtonText : '');
        formData.append('button_link', formShowButton ? formButtonLink : '');
        formData.append('extra_data[show_button]', formShowButton ? '1' : '0');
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
        formData.append('button_text', liqShowButton ? liqButtonText : '');
        formData.append('button_link', liqShowButton ? liqButtonLink : '');
        formData.append('bg_color', liqBgColor);
        formData.append('is_active', liqIsActive ? '1' : '0');

        formData.append('extra_data[show_button]', liqShowButton ? '1' : '0');
        formData.append('extra_data[show_discount]', liqShowDiscount ? '1' : '0');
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
                                                {slide.button_text && slide.extra_data?.show_button !== false && slide.extra_data?.show_button !== '0' ? (
                                                    <span className="inline-block mt-3 px-3 py-1 bg-white text-[#DF0A22] text-xs font-bold rounded-full shadow">
                                                        {slide.button_text}
                                                    </span>
                                                ) : (
                                                    <span className="inline-block mt-3 px-2.5 py-0.5 bg-black/40 text-gray-300 text-[10px] font-medium rounded-full">
                                                        (Sin botón de acción)
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        {/* Acciones y Detalles */}
                                        <div className="p-4 flex-1 flex flex-col justify-between space-y-4">
                                            <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                                                <div className="flex items-center gap-1.5">
                                                    <ExternalLink size={14} />
                                                    <span className="truncate max-w-[220px]" title={slide.button_link || '#'}>
                                                        Destino: <strong className="text-gray-800 dark:text-gray-200">
                                                            {slide.button_text && slide.extra_data?.show_button !== false && slide.extra_data?.show_button !== '0'
                                                                ? (slide.button_link || 'Catálogo general')
                                                                : 'Sin botón (informativo)'}
                                                        </strong>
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
                                <div className="flex items-center justify-between">
                                    <label className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                        Previsualización en tiempo real
                                    </label>
                                    <span className="text-[11px] text-gray-500">
                                        Así es como tus clientes verán el banner en la tienda
                                    </span>
                                </div>

                                <div 
                                    className={`w-full text-white py-10 px-8 rounded-2xl relative overflow-hidden shadow-xl transition-all duration-300 ${!liqBgColor.startsWith('#') && !liqBgColor.startsWith('linear-gradient') ? liqBgColor : ''}`}
                                    style={liqBgColor.startsWith('#') || liqBgColor.startsWith('linear-gradient') ? { background: liqBgColor } : undefined}
                                >
                                    {liqImagePreview && (
                                        <>
                                            <img
                                                src={liqImagePreview}
                                                alt="Fondo Liquidación"
                                                className="absolute inset-0 w-full h-full object-cover"
                                            />
                                            {/* Sombra sutil de izquierda a derecha para legibilidad sin oscurecer ni teñir la imagen */}
                                            <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/35 to-transparent"></div>
                                        </>
                                    )}

                                    {/* Textura sutil deportiva */}
                                    <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] pointer-events-none"></div>

                                    <div className={`relative z-10 flex flex-col md:flex-row items-center ${liqShowDiscount ? 'justify-between gap-8' : 'justify-start gap-6'}`}>
                                        <div className={`${liqShowDiscount ? 'flex-1' : 'max-w-2xl'} text-center md:text-left`}>
                                            {liqShowBadge && (
                                                <span className="inline-block bg-orange-600 text-white text-xs font-bold px-3.5 py-1 rounded-full mb-3 uppercase tracking-wider shadow animate-pulse">
                                                    {liqBadge || '¡Liquidación!'}
                                                </span>
                                            )}
                                            <h2 className="text-2xl md:text-4xl font-black mb-3 leading-tight tracking-tight drop-shadow-md">
                                                {liqTitle || 'Título del Banner'}
                                            </h2>
                                            {liqSubtitle && (
                                                <p className="text-xs md:text-sm text-blue-100 max-w-xl line-clamp-2 mb-5 drop-shadow leading-relaxed">
                                                    {liqSubtitle}
                                                </p>
                                            )}
                                            {liqShowButton && liqButtonText && (
                                                <span className="inline-flex items-center gap-2 bg-white text-[#003478] px-6 py-2.5 rounded-xl font-bold text-xs shadow-md">
                                                    {liqButtonText} <Truck size={16} />
                                                </span>
                                            )}
                                        </div>

                                        {/* Tarjeta de Porcentaje Opcional */}
                                        {liqShowDiscount && (
                                            <div className="bg-white/10 backdrop-blur-md border border-white/25 p-6 rounded-2xl text-center min-w-[200px] shadow-2xl">
                                                <p className="text-blue-100 text-xs uppercase tracking-wider font-semibold">
                                                    {liqDiscountTitle || 'Descuentos de hasta'}
                                                </p>
                                                <p className="text-5xl font-black text-white my-1 tracking-tight">
                                                    {liqDiscountPercent || '70%'}
                                                </p>
                                                <p className="text-white text-xs border-t border-white/20 pt-2.5 mt-2">
                                                    {liqDiscountCaption || 'En piezas seleccionadas'}
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Formulario de Configuración de Liquidación */}
                            <form onSubmit={handleSaveLiquidation} className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-6 md:p-8 space-y-8 shadow-sm">
                                <div className="flex items-center justify-between pb-4 border-b border-gray-100 dark:border-gray-700">
                                    <div>
                                        <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                                            <Layers className="text-[#DF0A22]" size={20} />
                                            Configuración del Banner Ancho
                                        </h3>
                                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                                            Personaliza textos, enlaces de destino, colores de marca o degradados e imagen de fondo.
                                        </p>
                                    </div>

                                    {/* Switch Visibilidad */}
                                    <label className="flex items-center gap-2 cursor-pointer bg-gray-50 dark:bg-gray-700/50 px-3.5 py-1.5 rounded-xl border border-gray-200 dark:border-gray-600">
                                        <span className="text-xs font-semibold text-gray-700 dark:text-gray-200">
                                            {liqIsActive ? 'Visible en Tienda' : 'Pausado / Oculto'}
                                        </span>
                                        <input
                                            type="checkbox"
                                            checked={liqIsActive}
                                            onChange={(e) => setLiqIsActive(e.target.checked)}
                                            className="w-4 h-4 text-[#DF0A22] rounded focus:ring-[#DF0A22]"
                                        />
                                    </label>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {/* 1. Etiqueta Opcional (Badge Naranja) */}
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
                                                Mostrar etiqueta arriba del título
                                            </label>
                                        </div>
                                        {liqShowBadge && (
                                            <input
                                                type="text"
                                                value={liqBadge}
                                                onChange={(e) => setLiqBadge(e.target.value)}
                                                placeholder="Ej: ¡LIQUIDACIÓN DE INVENTARIO! u OFERTA DE TEMPORADA"
                                                className="w-full px-4 py-2 rounded-lg border border-orange-300 dark:border-orange-800 bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-orange-500"
                                            />
                                        )}
                                    </div>

                                    {/* 2. Título Principal */}
                                    <div className="space-y-1 md:col-span-2">
                                        <label className="text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300">
                                            Título Principal del Anuncio
                                        </label>
                                        <input
                                            type="text"
                                            value={liqTitle}
                                            onChange={(e) => setLiqTitle(e.target.value)}
                                            placeholder="Ej: REMATE DE REFACCIONES FORD"
                                            required
                                            className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm font-medium focus:ring-2 focus:ring-[#DF0A22]"
                                        />
                                    </div>

                                    {/* 3. Descripción / Subtítulo */}
                                    <div className="space-y-1 md:col-span-2">
                                        <label className="text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300">
                                            Descripción o Mensaje Secundario (Opcional)
                                        </label>
                                        <textarea
                                            value={liqSubtitle}
                                            onChange={(e) => setLiqSubtitle(e.target.value)}
                                            rows={2}
                                            placeholder="Ej: Oportunidad única para adquirir recambios originales Ford a precios de liquidación."
                                            className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-[#DF0A22]"
                                        />
                                    </div>

                                    {/* 4. Botón de Acción y Enlace (OPCIONAL) */}
                                    <div className="space-y-4 p-5 bg-blue-50/40 dark:bg-blue-950/20 border border-blue-200/60 dark:border-blue-900/40 rounded-xl md:col-span-2">
                                        <div className="flex items-center justify-between">
                                            <label className="text-sm font-bold text-gray-800 dark:text-gray-200 flex items-center gap-2">
                                                <ExternalLink className="w-4 h-4 text-[#003478] dark:text-blue-400" />
                                                Botón de Acción (Opcional)
                                            </label>
                                            <label className="flex items-center gap-2 text-xs font-semibold text-blue-700 dark:text-blue-300 cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={liqShowButton}
                                                    onChange={(e) => setLiqShowButton(e.target.checked)}
                                                    className="w-4 h-4 text-[#003478] rounded focus:ring-blue-500"
                                                />
                                                Incluir botón en este banner
                                            </label>
                                        </div>
                                        <p className="text-xs text-gray-500 dark:text-gray-400">
                                            {liqShowButton
                                                ? 'Escribe el texto que deseas en el botón y selecciona el destino al hacer clic.'
                                                : 'Desactivado: El banner se mostrará únicamente con la imagen y tus textos, sin ningún botón.'}
                                        </p>

                                        {liqShowButton && (
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                                                <div className="space-y-1">
                                                    <label className="text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300">
                                                        Texto en el Botón (Personalizable)
                                                    </label>
                                                    <input
                                                        type="text"
                                                        value={liqButtonText}
                                                        onChange={(e) => setLiqButtonText(e.target.value)}
                                                        placeholder="Ej: Ver Liquidación Ahora, Cotizar Pieza, etc."
                                                        className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-[#DF0A22]"
                                                    />
                                                </div>

                                                <div className="space-y-1">
                                                    <label className="text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300 flex items-center justify-between">
                                                        <span>¿A dónde debe llevar el botón?</span>
                                                        <span className="text-[11px] font-normal text-blue-600 dark:text-blue-400">
                                                            Fácil de elegir
                                                        </span>
                                                    </label>
                                                    <select
                                                        value={liqLinkType}
                                                        onChange={(e) => {
                                                            const val = e.target.value;
                                                            setLiqLinkType(val);
                                                            if (val !== 'custom') {
                                                                setLiqButtonLink(val);
                                                            }
                                                        }}
                                                        className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-[#DF0A22]"
                                                    >
                                                        {FRIENDLY_DESTINATIONS.map((dest) => (
                                                            <option key={dest.value} value={dest.value}>
                                                                {dest.label}
                                                            </option>
                                                        ))}
                                                    </select>
                                                </div>

                                                {/* Si eligen enlace personalizado */}
                                                {liqLinkType === 'custom' && (
                                                    <div className="space-y-1 md:col-span-2 p-3 bg-white dark:bg-gray-900 border border-blue-200 dark:border-blue-900 rounded-lg">
                                                        <label className="text-xs font-bold text-gray-700 dark:text-gray-300">
                                                            Escribe la dirección web o enlace externo:
                                                        </label>
                                                        <input
                                                            type="text"
                                                            value={liqButtonLink}
                                                            onChange={(e) => setLiqButtonLink(e.target.value)}
                                                            placeholder="Ejemplo: https://wa.me/5217711234567 o /promociones-especiales"
                                                            className="w-full px-4 py-2 rounded-lg border border-blue-300 dark:border-blue-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-blue-500"
                                                        />
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>

                                    {/* 6. Tarjeta Lateral de Descuento (OPCIONAL) */}
                                    <div className="space-y-3 p-5 bg-blue-50/40 dark:bg-blue-950/20 border border-blue-200/60 dark:border-blue-900/40 rounded-xl md:col-span-2">
                                        <div className="flex items-center justify-between">
                                            <label className="text-sm font-bold text-gray-800 dark:text-gray-200 flex items-center gap-2">
                                                <Percent className="w-4 h-4 text-blue-600" />
                                                Tarjeta Lateral de Descuento (Opcional)
                                            </label>
                                            <label className="flex items-center gap-2 text-xs font-semibold text-blue-700 dark:text-blue-300 cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={liqShowDiscount}
                                                    onChange={(e) => setLiqShowDiscount(e.target.checked)}
                                                    className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                                                />
                                                Mostrar recuadro de porcentaje en el banner
                                            </label>
                                        </div>
                                        <p className="text-xs text-gray-500 dark:text-gray-400">
                                            {liqShowDiscount
                                                ? 'La tarjeta se mostrará en el lado derecho. Ajusta el título, el número de descuento y la leyenda pequeña.'
                                                : 'Desactivada: El banner se mostrará limpio sin recuadro de porcentaje, ideal para avisos institucionales, promociones variadas o lanzamientos.'}
                                        </p>

                                        {liqShowDiscount && (
                                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                                                <div className="space-y-1">
                                                    <label className="text-[11px] font-bold uppercase text-gray-500">Cabecera</label>
                                                    <input
                                                        type="text"
                                                        value={liqDiscountTitle}
                                                        onChange={(e) => setLiqDiscountTitle(e.target.value)}
                                                        placeholder="Descuentos de hasta"
                                                        className="w-full px-3 py-2 text-xs rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
                                                    />
                                                </div>
                                                <div className="space-y-1">
                                                    <label className="text-[11px] font-bold uppercase text-gray-500">Porcentaje o Cifra</label>
                                                    <input
                                                        type="text"
                                                        value={liqDiscountPercent}
                                                        onChange={(e) => setLiqDiscountPercent(e.target.value)}
                                                        placeholder="70%"
                                                        className="w-full px-3 py-2 text-xs rounded-lg font-black text-[#DF0A22] border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900"
                                                    />
                                                </div>
                                                <div className="space-y-1">
                                                    <label className="text-[11px] font-bold uppercase text-gray-500">Leyenda Inferior</label>
                                                    <input
                                                        type="text"
                                                        value={liqDiscountCaption}
                                                        onChange={(e) => setLiqDiscountCaption(e.target.value)}
                                                        placeholder="En piezas seleccionadas"
                                                        className="w-full px-3 py-2 text-xs rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
                                                    />
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    {/* 7. Mapa de Colores y Combinación de 2 Colores (Degradado) */}
                                    <div className="space-y-4 p-5 bg-gray-50 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-700 rounded-xl md:col-span-2">
                                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-200 dark:border-gray-700">
                                            <div>
                                                <label className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-2">
                                                    <Palette className="w-4 h-4 text-[#DF0A22]" />
                                                    Mapa de Colores y Fondo
                                                </label>
                                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                                                    Elige un color sólido de marca o combina 2 colores para crear un degradado exclusivo si no usas imagen.
                                                </p>
                                            </div>

                                            {/* Selector Modo Sólido vs Degradado */}
                                            <div className="inline-flex p-1 bg-gray-200 dark:bg-gray-800 rounded-xl text-xs font-semibold">
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setLiqColorMode('solid');
                                                        handleSyncColor('solid', liqColor1, liqColor2, liqGradientAngle);
                                                    }}
                                                    className={`px-3 py-1.5 rounded-lg transition-all ${
                                                        liqColorMode === 'solid'
                                                            ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
                                                            : 'text-gray-600 dark:text-gray-400 hover:text-gray-900'
                                                    }`}
                                                >
                                                    Color Sólido (1 Color)
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setLiqColorMode('gradient');
                                                        handleSyncColor('gradient', liqColor1, liqColor2, liqGradientAngle);
                                                    }}
                                                    className={`px-3 py-1.5 rounded-lg transition-all ${
                                                        liqColorMode === 'gradient'
                                                            ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
                                                            : 'text-gray-600 dark:text-gray-400 hover:text-gray-900'
                                                    }`}
                                                >
                                                    ✨ Combinar 2 Colores (Degradado)
                                                </button>
                                            </div>
                                        </div>

                                        {/* Paleta rápida de colores de marca */}
                                        <div className="space-y-2">
                                            <span className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                                Paleta rápida de marca (Haz clic para aplicar):
                                            </span>
                                            <div className="flex flex-wrap gap-2">
                                                {BRAND_SWATCHES.map((swatch) => (
                                                    <button
                                                        key={swatch.hex}
                                                        type="button"
                                                        onClick={() => {
                                                            setLiqColor1(swatch.hex);
                                                            handleSyncColor(liqColorMode, swatch.hex, liqColor2, liqGradientAngle);
                                                        }}
                                                        className="group flex items-center gap-2 px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-blue-500 bg-white dark:bg-gray-800 transition-all text-xs"
                                                    >
                                                        <span
                                                            className="w-4 h-4 rounded-full border border-black/10 shadow-xs"
                                                            style={{ backgroundColor: swatch.hex }}
                                                        ></span>
                                                        <span className="font-medium text-gray-700 dark:text-gray-300">
                                                            {swatch.name}
                                                        </span>
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Opciones según el modo */}
                                        {liqColorMode === 'solid' ? (
                                            <div className="pt-2 flex items-center gap-4">
                                                <div className="flex items-center gap-3">
                                                    <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                                                        Selector de Color:
                                                    </label>
                                                    <input
                                                        type="color"
                                                        value={liqColor1.startsWith('#') ? liqColor1 : '#003478'}
                                                        onChange={(e) => {
                                                            setLiqColor1(e.target.value);
                                                            handleSyncColor('solid', e.target.value, liqColor2, liqGradientAngle);
                                                        }}
                                                        className="w-10 h-10 p-0.5 rounded-lg border border-gray-300 dark:border-gray-600 cursor-pointer"
                                                    />
                                                </div>
                                                <input
                                                    type="text"
                                                    value={liqColor1}
                                                    onChange={(e) => {
                                                        setLiqColor1(e.target.value);
                                                        handleSyncColor('solid', e.target.value, liqColor2, liqGradientAngle);
                                                    }}
                                                    placeholder="#003478"
                                                    className="w-32 px-3 py-1.5 text-xs rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 font-mono text-gray-900 dark:text-white"
                                                />
                                            </div>
                                        ) : (
                                            /* Modo Combinación de 2 Colores */
                                            <div className="space-y-4 pt-2">
                                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                    {/* Color 1 */}
                                                    <div className="space-y-2 p-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl">
                                                        <label className="text-xs font-bold text-gray-700 dark:text-gray-300 flex items-center justify-between">
                                                            <span>Color 1 (Inicial)</span>
                                                            <span className="font-mono text-[11px] text-gray-500">{liqColor1}</span>
                                                        </label>
                                                        <div className="flex items-center gap-3">
                                                            <input
                                                                type="color"
                                                                value={liqColor1.startsWith('#') ? liqColor1 : '#003478'}
                                                                onChange={(e) => {
                                                                    setLiqColor1(e.target.value);
                                                                    handleSyncColor('gradient', e.target.value, liqColor2, liqGradientAngle);
                                                                }}
                                                                className="w-9 h-9 p-0.5 rounded-lg border border-gray-300 dark:border-gray-600 cursor-pointer"
                                                            />
                                                            <input
                                                                type="text"
                                                                value={liqColor1}
                                                                onChange={(e) => {
                                                                    setLiqColor1(e.target.value);
                                                                    handleSyncColor('gradient', e.target.value, liqColor2, liqGradientAngle);
                                                                }}
                                                                className="flex-1 px-3 py-1.5 text-xs rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 font-mono text-gray-900 dark:text-white"
                                                            />
                                                        </div>
                                                    </div>

                                                    {/* Color 2 */}
                                                    <div className="space-y-2 p-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl">
                                                        <label className="text-xs font-bold text-gray-700 dark:text-gray-300 flex items-center justify-between">
                                                            <span>Color 2 (Final)</span>
                                                            <span className="font-mono text-[11px] text-gray-500">{liqColor2}</span>
                                                        </label>
                                                        <div className="flex items-center gap-3">
                                                            <input
                                                                type="color"
                                                                value={liqColor2.startsWith('#') ? liqColor2 : '#001a3d'}
                                                                onChange={(e) => {
                                                                    setLiqColor2(e.target.value);
                                                                    handleSyncColor('gradient', liqColor1, e.target.value, liqGradientAngle);
                                                                }}
                                                                className="w-9 h-9 p-0.5 rounded-lg border border-gray-300 dark:border-gray-600 cursor-pointer"
                                                            />
                                                            <input
                                                                type="text"
                                                                value={liqColor2}
                                                                onChange={(e) => {
                                                                    setLiqColor2(e.target.value);
                                                                    handleSyncColor('gradient', liqColor1, e.target.value, liqGradientAngle);
                                                                }}
                                                                className="flex-1 px-3 py-1.5 text-xs rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 font-mono text-gray-900 dark:text-white"
                                                            />
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Dirección del Degradado */}
                                                <div className="flex items-center gap-4">
                                                    <label className="text-xs font-bold text-gray-700 dark:text-gray-300 whitespace-nowrap">
                                                        Dirección de la mezcla:
                                                    </label>
                                                    <select
                                                        value={liqGradientAngle}
                                                        onChange={(e) => {
                                                            setLiqGradientAngle(e.target.value);
                                                            handleSyncColor('gradient', liqColor1, liqColor2, e.target.value);
                                                        }}
                                                        className="px-3 py-1.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-xs"
                                                    >
                                                        <option value="135deg">Diagonal Suave (135°)</option>
                                                        <option value="to right">Horizontal (Izquierda a Derecha)</option>
                                                        <option value="to bottom">Vertical (Arriba a Abajo)</option>
                                                        <option value="45deg">Diagonal Inversa (45°)</option>
                                                    </select>

                                                    {/* Muestra miniatura del degradado */}
                                                    <div
                                                        className="flex-1 h-8 rounded-lg shadow-inner border border-black/10"
                                                        style={{ background: `linear-gradient(${liqGradientAngle}, ${liqColor1} 0%, ${liqColor2} 100%)` }}
                                                        title="Muestra del degradado"
                                                    ></div>
                                                </div>
                                            </div>
                                        )}

                                        {liqImagePreview && (
                                            <p className="text-[11px] text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/30 p-2.5 rounded-lg border border-amber-200 dark:border-amber-900/50">
                                                💡 <strong>Aviso:</strong> Tienes una imagen subida. La imagen se mostrará con un degradado lateral de sombra para que los textos sean legibles y no se opaque. Si deseas que solo se vea tu mapa de colores o degradado, haz clic abajo en <em>&quot;Quitar imagen&quot;</em>.
                                            </p>
                                        )}
                                    </div>

                                    {/* 8. Imagen de Fondo Opcional */}
                                    <div className="space-y-3 md:col-span-2 p-5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <label className="text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300 flex items-center gap-2">
                                                    <ImageIcon size={16} className="text-[#DF0A22]" />
                                                    Imagen de Fondo Personalizada (Opcional)
                                                </label>
                                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                                                    Sube una fotografía de refacciones o promoción. Ahora la imagen se mantendrá nítida sin velos azules que la opaquen.
                                                </p>
                                            </div>

                                            <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 bg-[#003478] hover:bg-[#00285c] text-white rounded-xl text-xs font-bold shadow-sm transition-colors">
                                                <UploadCloud size={16} />
                                                Subir Fotografía
                                                <input
                                                    type="file"
                                                    accept="image/*"
                                                    onChange={handleLiqImageChange}
                                                    className="hidden"
                                                />
                                            </label>
                                        </div>

                                        {liqImagePreview && (
                                            <div className="pt-2 flex items-center gap-4">
                                                <div className="relative w-44 h-24 rounded-xl overflow-hidden border-2 border-blue-500 shadow-sm flex-shrink-0">
                                                    <img src={liqImagePreview} alt="Preview" className="w-full h-full object-cover" />
                                                </div>

                                                <div className="space-y-1">
                                                    <p className="text-xs font-semibold text-gray-800 dark:text-gray-200">
                                                        Fotografía activa para el banner
                                                    </p>
                                                    <p className="text-[11px] text-gray-500">
                                                        Los textos se protegen automáticamente con sombra elegante a la izquierda.
                                                    </p>
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setLiqImage(null);
                                                            setLiqImagePreview(null);
                                                            setLiqRemoveImage(true);
                                                        }}
                                                        className="inline-flex items-center gap-1.5 text-xs text-red-600 hover:text-red-700 font-bold pt-1"
                                                    >
                                                        <X size={14} /> Quitar imagen y usar solo el color / degradado
                                                    </button>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div className="pt-4 border-t border-gray-100 dark:border-gray-700 flex justify-end">
                                    <button
                                        type="submit"
                                        disabled={isLiqSubmitting}
                                        className="px-8 py-3 bg-[#DF0A22] hover:bg-[#b5071a] text-white font-bold rounded-xl shadow-lg hover:shadow-xl transition-all disabled:opacity-50 text-sm flex items-center gap-2"
                                    >
                                        {isLiqSubmitting ? 'Guardando cambios...' : 'Guardar y Publicar Banner'}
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
                                                {promoCards[0].button_text && promoCards[0].extra_data?.show_button !== false && promoCards[0].extra_data?.show_button !== '0' ? (
                                                    <span className="relative z-10 text-xs font-bold mt-2 text-white flex items-center gap-1">
                                                        {promoCards[0].button_text} <Truck size={14} />
                                                    </span>
                                                ) : (
                                                    <span className="relative z-10 text-[10px] text-gray-300/80 mt-2 italic">
                                                        (Sin botón de acción)
                                                    </span>
                                                )}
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
                                                {promoCards[1].button_text && promoCards[1].extra_data?.show_button !== false && promoCards[1].extra_data?.show_button !== '0' ? (
                                                    <span className="relative z-10 text-xs font-bold mt-2 text-white flex items-center gap-1">
                                                        {promoCards[1].button_text} <Shield size={14} />
                                                    </span>
                                                ) : (
                                                    <span className="relative z-10 text-[10px] text-gray-300/80 mt-2 italic">
                                                        (Sin botón de acción)
                                                    </span>
                                                )}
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

                            {/* Botón y Enlace (OPCIONAL) */}
                            <div className="space-y-3 p-4 bg-gray-50 dark:bg-gray-700/30 border border-gray-200 dark:border-gray-600 rounded-xl">
                                <div className="flex items-center justify-between">
                                    <label className="text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300">
                                        Botón de Acción (Opcional)
                                    </label>
                                    <label className="flex items-center gap-2 text-xs font-semibold text-blue-600 dark:text-blue-400 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={formShowButton}
                                            onChange={(e) => setFormShowButton(e.target.checked)}
                                            className="w-4 h-4 text-[#DF0A22] rounded focus:ring-[#DF0A22]"
                                        />
                                        Incluir botón
                                    </label>
                                </div>

                                {formShowButton ? (
                                    <div className="space-y-3 pt-1">
                                        <div className="space-y-1">
                                            <label className="text-xs font-bold text-gray-700 dark:text-gray-300">
                                                Texto del Botón (Personalizable)
                                            </label>
                                            <input
                                                type="text"
                                                value={formButtonText}
                                                onChange={(e) => setFormButtonText(e.target.value)}
                                                placeholder={targetSection === 'hero' ? 'Ej: Ver Catálogo, Comprar Ahora...' : 'Ej: Ver Oferta, Explorar...'}
                                                className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm"
                                            />
                                        </div>

                                        <div className="space-y-1">
                                            <label className="text-xs font-bold text-gray-700 dark:text-gray-300 flex items-center justify-between">
                                                <span>¿A dónde lleva este botón?</span>
                                                <span className="text-[11px] font-normal text-blue-600 dark:text-blue-400">Selector fácil</span>
                                            </label>
                                            <select
                                                value={formLinkType}
                                                onChange={(e) => {
                                                    const val = e.target.value;
                                                    setFormLinkType(val);
                                                    if (val !== 'custom') {
                                                        setFormButtonLink(val);
                                                    }
                                                }}
                                                className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm"
                                            >
                                                {FRIENDLY_DESTINATIONS.map((dest) => (
                                                    <option key={dest.value} value={dest.value}>
                                                        {dest.label}
                                                    </option>
                                                ))}
                                            </select>

                                            {formLinkType === 'custom' && (
                                                <div className="pt-1">
                                                    <input
                                                        type="text"
                                                        value={formButtonLink}
                                                        onChange={(e) => setFormButtonLink(e.target.value)}
                                                        placeholder="Ejemplo: https://wa.me/521... o /categoria/mi-oferta"
                                                        className="w-full px-3 py-2 rounded-lg border border-blue-300 dark:border-blue-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm"
                                                    />
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ) : (
                                    <p className="text-xs text-gray-500 italic">
                                        Este banner se mostrará como fotografía y texto de anuncio sin ningún botón.
                                    </p>
                                )}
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
