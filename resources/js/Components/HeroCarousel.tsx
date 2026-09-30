import { useState, useEffect } from 'react';
import { Link } from '@inertiajs/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const SLIDES = [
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

export default function HeroCarousel() {
    const [current, setCurrent] = useState(0);

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrent((prev) => (prev + 1) % SLIDES.length);
        }, 5000);
        return () => clearInterval(timer);
    }, []);

    const prevSlide = () => setCurrent((curr) => (curr === 0 ? SLIDES.length - 1 : curr - 1));
    const nextSlide = () => setCurrent((curr) => (curr + 1) % SLIDES.length);

    return (
        <div className="relative w-full h-[400px] md:h-[500px] overflow-hidden rounded-2xl shadow-2xl group">
            {SLIDES.map((slide, index) => (
                <div
                    key={slide.id}
                    className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${index === current ? 'opacity-100 z-10' : 'opacity-0 z-0'
                        } ${slide.color} flex items-center justify-center`}
                >
                    {/* Background Pattern overlay (optional) */}
                    <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]"></div>

                    <div className="relative z-20 text-center px-6 max-w-4xl mx-auto">
                        <h2 className="text-4xl md:text-6xl font-extrabold text-white mb-6 tracking-tight drop-shadow-lg">
                            {slide.title}
                        </h2>
                        <p className="text-lg md:text-2xl text-gray-200 mb-8 font-light max-w-2xl mx-auto leading-relaxed">
                            {slide.subtitle}
                        </p>
                        <Link
                            href={slide.link}
                            className="inline-block bg-white text-[#DF0A22] px-8 py-4 rounded-full font-bold text-lg hover:bg-gray-100 hover:scale-105 transition-all shadow-lg transform"
                        >
                            {slide.cta}
                        </Link>
                    </div>
                </div>
            ))}

            {/* Controls */}
            <button
                onClick={prevSlide}
                className="absolute left-4 top-1/2 -translate-y-1/2 z-30 p-2 bg-white/20 hover:bg-white/40 rounded-full text-white backdrop-blur-sm transition-all opacity-0 group-hover:opacity-100"
                aria-label="Anterior"
            >
                <ChevronLeft size={32} />
            </button>
            <button
                onClick={nextSlide}
                className="absolute right-4 top-1/2 -translate-y-1/2 z-30 p-2 bg-white/20 hover:bg-white/40 rounded-full text-white backdrop-blur-sm transition-all opacity-0 group-hover:opacity-100"
                aria-label="Siguiente"
            >
                <ChevronRight size={32} />
            </button>

            {/* Dots */}
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-30 flex gap-3">
                {SLIDES.map((_, idx) => (
                    <button
                        key={idx}
                        onClick={() => setCurrent(idx)}
                        className={`w-3 h-3 rounded-full transition-all ${idx === current ? 'bg-white w-8' : 'bg-white/50 hover:bg-white/80'
                            }`}
                        aria-label={`Ir a slide ${idx + 1}`}
                    />
                ))}
            </div>
        </div>
    );
}
