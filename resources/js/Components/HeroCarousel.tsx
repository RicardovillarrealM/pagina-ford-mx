import { useState, useEffect } from 'react';
import { Link } from '@inertiajs/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface SlideItem {
    id: number;
    title: string;
    subtitle?: string | null;
    cta?: string | null;
    button_text?: string | null;
    link?: string | null;
    button_link?: string | null;
    color?: string | null;
    bg_color?: string | null;
    image?: string | null;
    image_url?: string | null;
    extra_data?: any;
}

const SLIDES: SlideItem[] = [
    {
        id: 1,
        title: "Repuestos Genuinos Ford",
        subtitle: "Mantén tu vehículo como nuevo con piezas originales.",
        cta: "Ver Catálogo",
        link: "/categoria/todos",
        color: "bg-gradient-to-r from-[#DF0A22] to-[#800512]", // Motorcraft Red Gradient
        image: null // Placeholder for now
    },
    {
        id: 2,
        title: "Envío Gratis a Todo México",
        subtitle: "En compras superiores a $2,999. Recibe en la puerta de tu casa.",
        cta: "Comprar Ahora",
        link: "/categoria/todos",
        color: "bg-gradient-to-r from-[#101010] to-[#2d2d2d]", // Sleek Dark
        image: null
    },
    {
        id: 3,
        title: "Accesorios Motorcraft",
        subtitle: "Calidad profesional garantizada por los expertos.",
        cta: "Ver Accesorios",
        link: "/categoria/todos",
        color: "bg-gradient-to-r from-[#d90000] to-[#b30000]", // Motorcraft Redish
        image: null
    }
];

interface HeroCarouselProps {
    slides?: SlideItem[];
}

export default function HeroCarousel({ slides }: HeroCarouselProps) {
    const activeSlides = (slides && slides.length > 0) ? slides : SLIDES;
    const [current, setCurrent] = useState(0);
    const [failedImages, setFailedImages] = useState<Record<string | number, boolean>>({});

    const handleImageError = (id: string | number) => {
        setFailedImages((prev) => ({ ...prev, [id]: true }));
    };

    useEffect(() => {
        if (activeSlides.length <= 1) return;
        const timer = setInterval(() => {
            setCurrent((prev) => (prev + 1) % activeSlides.length);
        }, 5000);
        return () => clearInterval(timer);
    }, [activeSlides.length]);

    const prevSlide = () => setCurrent((curr) => (curr === 0 ? activeSlides.length - 1 : curr - 1));
    const nextSlide = () => setCurrent((curr) => (curr + 1) % activeSlides.length);

    return (
        <div className="relative w-full aspect-[16/9] sm:aspect-[21/9] md:aspect-[16/7] min-h-[240px] max-h-[520px] overflow-hidden rounded-2xl shadow-2xl group bg-gray-950">
            {activeSlides.map((slide, index) => {
                const hasFailed = Boolean(failedImages[slide.id]);
                const rawImageUrl = slide.image_url || slide.image;
                const imageUrl = hasFailed ? null : rawImageUrl;
                const bgColor = slide.bg_color || slide.color || 'bg-gradient-to-r from-[#003478] to-[#001f4d]';
                const isGraphic = Boolean(
                    imageUrl && (
                        slide.extra_data?.is_graphic_banner === true ||
                        slide.extra_data?.is_graphic_banner === '1' ||
                        slide.extra_data?.banner_mode === 'graphic'
                    )
                );
                // Por defecto usar 'cover' para que la imagen ocupe el 100% del contenedor sin franjas ni recuadros grises
                const imageFit = slide.extra_data?.image_fit || 'cover';
                const showButton = (!isGraphic || !imageUrl) &&
                                   slide.extra_data?.show_button !== false &&
                                   slide.extra_data?.show_button !== '0' &&
                                   slide.extra_data?.show_button !== 0 &&
                                   Boolean(slide.button_text ?? slide.cta);
                const btnText = slide.button_text ?? slide.cta ?? 'Ver Catálogo';
                const btnLink = slide.button_link || slide.link || '/categoria/todos';

                return (
                    <div
                        key={slide.id}
                        className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
                            index === current
                                ? 'opacity-100 z-10'
                                : 'opacity-0 z-0 pointer-events-none'
                        } ${bgColor} flex items-center justify-center overflow-hidden`}
                    >
                        {isGraphic && imageUrl ? (
                            /* Modo Arte Gráfico: Imagen completa interactiva sin textos HTML superpuestos */
                            <Link
                                href={btnLink}
                                className="w-full h-full flex items-center justify-center relative cursor-pointer group/slide"
                            >
                                {imageFit === 'contain' ? (
                                    <>
                                        {/* Fondo difuminado que rellena elegantes laterales sin deformar */}
                                        <img
                                            src={imageUrl}
                                            alt=""
                                            aria-hidden="true"
                                            onError={() => handleImageError(slide.id)}
                                            className="absolute inset-0 w-full h-full object-cover blur-2xl opacity-70 scale-110 pointer-events-none"
                                        />
                                        <div className="absolute inset-0 bg-black/25"></div>
                                        {/* Imagen 100% nítida y completa al centro */}
                                        <img
                                            src={imageUrl}
                                            alt={slide.title || 'Slide Ford'}
                                            onError={() => handleImageError(slide.id)}
                                            className="relative z-10 w-full h-full object-contain mx-auto transition-transform duration-500 group-hover/slide:scale-[1.01]"
                                        />
                                    </>
                                ) : (
                                    /* Cover (Recomendado): Llena el 100% del contenedor sin bordes ni franjas grises */
                                    <img
                                        src={imageUrl}
                                        alt={slide.title || 'Slide Ford'}
                                        onError={() => handleImageError(slide.id)}
                                        className="w-full h-full object-cover object-center transition-transform duration-500 group-hover/slide:scale-[1.01]"
                                    />
                                )}
                            </Link>
                        ) : (
                            /* Modo Modular: Fondo + Textos editables en HTML (o Fallback si la imagen no carga) */
                            <>
                                {imageUrl && (
                                    <>
                                        <img
                                            src={imageUrl}
                                            alt={slide.title}
                                            onError={() => handleImageError(slide.id)}
                                            className="absolute inset-0 w-full h-full object-cover"
                                        />
                                        <div className="absolute inset-0 bg-black/45 backdrop-blur-[1px]"></div>
                                    </>
                                )}

                                {/* Background Pattern overlay (optional) */}
                                <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]"></div>

                                <div className="relative z-20 text-center px-6 max-w-4xl mx-auto py-8">
                                    <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold text-white mb-4 md:mb-6 tracking-tight drop-shadow-lg">
                                        {slide.title}
                                    </h2>
                                    {slide.subtitle && (
                                        <p className="text-sm sm:text-base md:text-xl lg:text-2xl text-gray-200 mb-6 md:mb-8 font-light max-w-2xl mx-auto leading-relaxed drop-shadow">
                                            {slide.subtitle}
                                        </p>
                                    )}
                                    {showButton && btnText && (
                                        <Link
                                            href={btnLink}
                                            className="inline-block bg-white text-[#DF0A22] px-6 sm:px-8 py-3 sm:py-4 rounded-full font-bold text-base sm:text-lg hover:bg-gray-100 hover:scale-105 transition-all shadow-lg transform"
                                        >
                                            {btnText}
                                        </Link>
                                    )}
                                </div>
                            </>
                        )}
                    </div>
                );
            })}

            {/* Controls */}
            {activeSlides.length > 1 && (
                <>
                    <button
                        onClick={prevSlide}
                        className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 z-30 p-2 sm:p-2.5 bg-black/40 hover:bg-black/70 rounded-full text-white backdrop-blur-md border border-white/10 transition-all opacity-0 group-hover:opacity-100 shadow-lg"
                        aria-label="Anterior"
                    >
                        <ChevronLeft size={28} />
                    </button>
                    <button
                        onClick={nextSlide}
                        className="absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 z-30 p-2 sm:p-2.5 bg-black/40 hover:bg-black/70 rounded-full text-white backdrop-blur-md border border-white/10 transition-all opacity-0 group-hover:opacity-100 shadow-lg"
                        aria-label="Siguiente"
                    >
                        <ChevronRight size={28} />
                    </button>

                    {/* Dots con cápsula flotante semitransparente para máxima legibilidad sobre cualquier imagen */}
                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-30 flex gap-2 bg-black/40 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-white/10 shadow-lg">
                        {activeSlides.map((_, idx) => (
                            <button
                                key={idx}
                                onClick={() => setCurrent(idx)}
                                className={`h-2 rounded-full transition-all duration-300 ${
                                    idx === current
                                        ? 'bg-white w-7'
                                        : 'bg-white/40 hover:bg-white/70 w-2'
                                }`}
                                aria-label={`Ir a slide ${idx + 1}`}
                            />
                        ))}
                    </div>
                </>
            )}
        </div>
    );
}
