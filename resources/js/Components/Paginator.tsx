import { Link } from "@inertiajs/react";
import React from "react";

// Tipado para un enlace de paginación individual
interface LinkType {
    url: string | null;
    label: string;
    active: boolean;
}

interface PaginatorProps {
    // Array de enlaces tal como lo devuelve Laravel/Inertia
    links: LinkType[];
}

export default function Paginator({ links }: PaginatorProps) {
    // No renderizar si solo hay una página (menos de 4 enlaces: Prev, 1, Next)
    if (!links || links.length <= 3) {
        return null;
    }

    return (
        <nav className="flex justify-end mt-6 border-t border-gray-200 dark:border-gray-700 pt-4">
            <div className="flex flex-wrap -mb-1">
                {links.map((link: LinkType, key) => {
                    // Reemplaza "Previous" y "Next" por iconos o texto en español
                    let labelContent = link.label;
                    if (link.label === "&laquo; Previous" || link.label.includes("Previous")) {
                        labelContent = "« Anterior";
                    } else if (link.label === "Next &raquo;" || link.label.includes("Next")) {
                        labelContent = "Siguiente »";
                    }

                    // Asegurar que la URL sea relativa para evitar Mixed Content y bloqueos de protocolo en Render
                    let safeUrl: string | null = null;
                    if (link.url) {
                        try {
                            const parsed = new URL(link.url, typeof window !== 'undefined' ? window.location.origin : 'http://localhost');
                            safeUrl = parsed.pathname + parsed.search;
                        } catch (e) {
                            safeUrl = link.url.replace(/^http:\/\//i, 'https://');
                        }
                    }

                    return (
                        <Link
                            key={key}
                            className={`
                                mr-1 mb-1 px-4 py-2 text-sm leading-4 border rounded-lg transition-all
                                ${link.active 
                                    ? 'bg-indigo-600 text-white border-indigo-600 font-semibold shadow-md' // Estilo Activo
                                    : 'bg-white text-gray-700 hover:bg-gray-100 dark:bg-gray-800 dark:text-gray-200 dark:border-gray-700 dark:hover:bg-gray-700' // Estilo Inactivo
                                }
                                ${!safeUrl && 'text-gray-400 cursor-default pointer-events-none bg-gray-50 dark:bg-gray-800/40 opacity-50'} // Estilo Deshabilitado
                            `}
                            href={safeUrl || '#'}
                            dangerouslySetInnerHTML={{ __html: labelContent }}
                            preserveScroll={true}
                            preserveState={true}
                        />
                    );
                })}
            </div>
        </nav>
    );
}