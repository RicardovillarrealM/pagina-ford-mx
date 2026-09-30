import React from 'react';
import { Head, Link } from '@inertiajs/react';
import BaseLayout from '@/Layouts/BaseLayout';
import { 
    Zap, 
    Disc, 
    Droplet, 
    Battery, 
    Filter, 
    Activity, 
    AlertTriangle, 
    CheckCircle2, 
    HelpCircle, 
    Wrench, 
    ShoppingBag, 
    ArrowRight, 
    ChevronRight,
    Sparkles,
    ShieldCheck,
    PhoneCall
} from 'lucide-react';

interface Symptom {
    title: string;
    desc: string;
    severity: string;
}

interface VisualDiagnostic {
    state: string;
    color: string;
    meaning: string;
    status: 'success' | 'warning' | 'danger';
}

interface GuideType {
    name: string;
    duration: string;
    bestFor: string;
}

interface GuideData {
    slug: string;
    categoryName: string;
    badge: string;
    title: string;
    subtitle: string;
    heroGradient: string;
    iconColor: string;
    iconName: string;
    description: string;
    symptoms: Symptom[];
    visualDiagnostics: VisualDiagnostic[];
    types: GuideType[];
    tips: string[];
}

interface Props {
    guide: GuideData;
    allGuides: GuideData[];
}

// Mapeo de iconos dinámicos
const iconComponents: Record<string, React.FC<any>> = {
    Zap,
    Disc,
    Droplet,
    Battery,
    Filter,
    Activity,
};

export default function GuideShow({ guide, allGuides }: Props) {
    const GuideIcon = iconComponents[guide.iconName] || Wrench;

    const getSeverityBadge = (severity: string) => {
        switch (severity.toLowerCase()) {
            case 'crítica':
                return 'bg-red-100 text-red-700 border-red-200';
            case 'alta':
                return 'bg-orange-100 text-orange-700 border-orange-200';
            case 'media':
                return 'bg-amber-100 text-amber-700 border-amber-200';
            default:
                return 'bg-blue-100 text-blue-700 border-blue-200';
        }
    };

    return (
        <BaseLayout>
            <Head title={`${guide.categoryName} - Guía Técnica y Diagnóstico | Ford Zapata Pachuca`} />

            <div className="bg-gray-50/50 dark:bg-gray-900 min-h-screen pb-20">
                
                {/* 1. BREADCRUMBS Y SELECTOR RÁPIDO DE GUÍAS */}
                <div className="bg-white dark:bg-gray-800 border-b border-gray-200/80 dark:border-gray-700 sticky top-16 z-20 shadow-xs">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
                        {/* Breadcrumbs */}
                        <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400 mb-2">
                            <Link href="/" className="hover:text-[#DF0A22] dark:hover:text-blue-400 transition-colors">
                                Inicio
                            </Link>
                            <ChevronRight className="w-3 h-3 text-gray-400" />
                            <span className="text-gray-700 dark:text-gray-200 font-medium">
                                Guías Técnicas
                            </span>
                            <ChevronRight className="w-3 h-3 text-gray-400" />
                            <span className="text-[#DF0A22] dark:text-blue-400 font-semibold truncate">
                                {guide.categoryName}
                            </span>
                        </div>

                        {/* Pills de navegación horizontal entre las 6 guías */}
                        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar text-xs">
                            {allGuides.map((g) => {
                                const ItemIcon = iconComponents[g.iconName] || Wrench;
                                const isActive = g.slug === guide.slug;
                                return (
                                    <Link
                                        key={g.slug}
                                        href={`/guias/${g.slug}`}
                                        className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full font-medium transition-all whitespace-nowrap flex-shrink-0 ${
                                            isActive
                                                ? 'bg-[#DF0A22] text-white shadow-xs font-semibold'
                                                : 'bg-gray-100 hover:bg-gray-200/80 text-gray-600 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600'
                                        }`}
                                    >
                                        <ItemIcon className="w-3.5 h-3.5" />
                                        <span>{g.categoryName}</span>
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {/* 2. HERO PRINCIPAL */}
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12">
                    <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 sm:p-10 border border-gray-200/80 dark:border-gray-700 shadow-sm relative overflow-hidden">
                        {/* Fondo decorativo */}
                        <div className={`absolute top-0 right-0 w-96 h-96 bg-gradient-to-br ${guide.heroGradient} rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none`} />

                        <div className="relative z-10 max-w-3xl">
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-[#DF0A22] dark:bg-blue-900/30 dark:text-blue-300 border border-blue-100 dark:border-blue-800 mb-4">
                                <Sparkles className="w-3.5 h-3.5" />
                                <span>{guide.badge} · Ford Zapata Pachuca</span>
                            </div>

                            <h1 className="text-2xl sm:text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight mb-4">
                                {guide.title}
                            </h1>

                            <p className="text-base sm:text-lg text-gray-600 dark:text-gray-300 leading-relaxed mb-6">
                                {guide.subtitle}
                            </p>

                            <div className="p-4 sm:p-5 bg-gray-50 dark:bg-gray-700/50 rounded-2xl border border-gray-100 dark:border-gray-700 flex items-start gap-4">
                                <div className={`p-3 rounded-xl ${guide.iconColor} flex-shrink-0`}>
                                    <GuideIcon className="w-6 h-6" />
                                </div>
                                <div className="text-sm text-gray-700 dark:text-gray-300">
                                    <strong className="font-semibold block text-gray-900 dark:text-white mb-1">
                                        ¿Qué función cumple en tu vehículo?
                                    </strong>
                                    {guide.description}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* 3. SECCIÓN: SÍNTOMAS DE FALLA Y ALERTAS */}
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10">
                    <div className="mb-6">
                        <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                            <AlertTriangle className="w-6 h-6 text-amber-500" />
                            <span>Señales y Síntomas de que Debes Cambiarlo</span>
                        </h2>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                            Si notas alguna de estas conductas en tu auto, programa su reemplazo preventivo para evitar averías mayores.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                        {guide.symptoms.map((symptom, idx) => (
                            <div
                                key={idx}
                                className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-200/80 dark:border-gray-700 shadow-xs hover:shadow-md transition-shadow"
                            >
                                <div className="flex items-center justify-between gap-2 mb-2">
                                    <h3 className="font-bold text-gray-900 dark:text-white text-base">
                                        {symptom.title}
                                    </h3>
                                    <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${getSeverityBadge(symptom.severity)} flex-shrink-0`}>
                                        Alerta {symptom.severity}
                                    </span>
                                </div>
                                <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                                    {symptom.desc}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>

                {/* 4. SECCIÓN: DIAGNÓSTICO VISUAL Y ESTADO */}
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
                    <div className="mb-6">
                        <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                            <HelpCircle className="w-6 h-6 text-blue-600" />
                            <span>Diagnóstico Visual: ¿Cómo identificar su estado?</span>
                        </h2>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                            Aprende a interpretar el aspecto físico y las condiciones de desgaste.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        {guide.visualDiagnostics.map((diag, idx) => {
                            const isSuccess = diag.status === 'success';
                            const isWarning = diag.status === 'warning';
                            return (
                                <div 
                                    key={idx}
                                    className={`p-5 rounded-2xl border bg-white dark:bg-gray-800 flex flex-col justify-between ${
                                        isSuccess 
                                            ? 'border-emerald-200 dark:border-emerald-900/50' 
                                            : isWarning 
                                                ? 'border-amber-200 dark:border-amber-900/50' 
                                                : 'border-red-200 dark:border-red-900/50'
                                    }`}
                                >
                                    <div>
                                        <div className="flex items-center gap-2 mb-3">
                                            {isSuccess ? (
                                                <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0" />
                                            ) : isWarning ? (
                                                <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0" />
                                            ) : (
                                                <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0" />
                                            )}
                                            <span className="font-bold text-gray-900 dark:text-white text-sm">
                                                {diag.state}
                                            </span>
                                        </div>

                                        <div className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-2">
                                            Aspecto / Medición:
                                            <span className="block text-gray-800 dark:text-gray-200 font-medium mt-0.5">
                                                {diag.color}
                                            </span>
                                        </div>

                                        <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed mt-2">
                                            {diag.meaning}
                                        </p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* 5. SECCIÓN: TIPOS Y DURABILIDAD RECOMENDADA */}
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
                    <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 sm:p-8 border border-gray-200/80 dark:border-gray-700 shadow-xs">
                        <div className="mb-6">
                            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
                                Tipos Disponibles y Vida Útil Estimada
                            </h2>
                            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                                Elige la opción adecuada de acuerdo a las especificaciones de tu motor y exigencia de manejo.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {guide.types.map((type, idx) => (
                                <div 
                                    key={idx}
                                    className="p-5 bg-gray-50/70 dark:bg-gray-700/40 rounded-2xl border border-gray-100 dark:border-gray-700 flex flex-col justify-between"
                                >
                                    <div>
                                        <h3 className="font-bold text-gray-900 dark:text-white text-base mb-1">
                                            {type.name}
                                        </h3>
                                        <div className="inline-block text-xs font-bold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-900/40 px-2.5 py-1 rounded-md mb-3">
                                            ⏱ Duración: {type.duration}
                                        </div>
                                        <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">
                                            {type.bestFor}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* 6. CONSEJOS DEL TALLER FORD ZAPATA PACHUCA */}
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10">
                    <div className="bg-gradient-to-br from-blue-900 to-[#DF0A22] rounded-3xl p-6 sm:p-8 text-white shadow-md relative overflow-hidden">
                        <div className="flex items-center gap-3 mb-4">
                            <ShieldCheck className="w-7 h-7 text-emerald-400 flex-shrink-0" />
                            <h3 className="text-lg sm:text-xl font-bold text-white">
                                Consejos del Taller Certificado Ford Zapata Pachuca
                            </h3>
                        </div>

                        <ul className="space-y-3 max-w-4xl text-sm text-blue-100">
                            {guide.tips.map((tip, idx) => (
                                <li key={idx} className="flex items-start gap-2.5">
                                    <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full mt-2 flex-shrink-0" />
                                    <span>{tip}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                {/* 7. MASTER CALL TO ACTION (CATÁLOGO COMPLETO Y ASESORÍA) */}
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-14">
                    <div className="bg-white dark:bg-gray-800 rounded-3xl p-8 sm:p-12 border-2 border-[#DF0A22]/10 dark:border-blue-900/50 shadow-xl text-center relative overflow-hidden">
                        
                        <div className="max-w-2xl mx-auto">
                            <div className="inline-flex items-center justify-center p-3 bg-blue-50 text-[#DF0A22] rounded-2xl mb-4">
                                <ShoppingBag className="w-8 h-8" />
                            </div>

                            <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight mb-3">
                                ¿Listo para equipar o dar mantenimiento a tu auto?
                            </h2>

                            <p className="text-sm sm:text-base text-gray-600 dark:text-gray-300 mb-8 leading-relaxed">
                                Explora todo nuestro inventario de refacciones, consumibles y kits de afinación oficiales <strong>Motorcraft y Ford</strong> con garantía de distribuidor autorizado.
                            </p>

                            {/* BOTONES DE ACCIÓN */}
                            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                                {/* Botón principal al catálogo completo */}
                                <Link
                                    href="/categoria/todos"
                                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-4 bg-[#DF0A22] hover:bg-blue-900 text-white rounded-full font-bold text-sm sm:text-base shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-0.5 cursor-pointer"
                                >
                                    <span>Explorar Catálogo Completo</span>
                                    <ArrowRight className="w-5 h-5" />
                                </Link>

                                {/* Botón secundario para contactar a un asesor */}
                                <Link
                                    href="/contactanos"
                                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-4 bg-gray-100 hover:bg-gray-200/80 text-gray-800 dark:bg-gray-700 dark:text-white rounded-full font-semibold text-sm transition-colors cursor-pointer"
                                >
                                    <PhoneCall className="w-4 h-4 text-blue-600" />
                                    <span>Hablar con un Asesor Ford Zapata</span>
                                </Link>
                            </div>

                            <p className="text-xs text-gray-400 mt-5">
                                Envíos a todo México · Refacciones 100% Originales · Facturación Inmediata
                            </p>
                        </div>
                    </div>
                </div>

            </div>
        </BaseLayout>
    );
}
