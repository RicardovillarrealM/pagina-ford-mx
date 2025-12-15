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
    if (links.length <= 3) {
        return null;
    }

    return (
        <nav className="flex justify-end mt-6 border-t pt-4">
            <div className="flex flex-wrap -mb-1">
                {links.map((link: LinkType, key) => {
                    const isPreviousOrNext = link.label.includes("Previous") || link.label.includes("Next");
                    
                    // Reemplaza "Previous" y "Next" por iconos o texto en español
                    let labelContent = link.label;
                    if (link.label === "&laquo; Previous") {
                        labelContent = "« Anterior";
                    } else if (link.label === "Next &raquo;") {
                        labelContent = "Siguiente »";
                    }

                    return (
                        <Link
                            key={key}
                            className={`
                                mr-1 mb-1 px-4 py-2 text-sm leading-4 border rounded-lg 
                                ${link.active 
                                    ? 'bg-indigo-600 text-white border-indigo-600 font-semibold shadow-md' // Estilo Activo
                                    : 'bg-white text-gray-700 hover:bg-gray-100' // Estilo Inactivo
                                }
                                ${!link.url && 'text-gray-400 cursor-default pointer-events-none bg-gray-50'} // Estilo Deshabilitado
                            `}
                            href={link.url || '#'} // Si la URL es null, usa '#'
                            dangerouslySetInnerHTML={{ __html: labelContent }}
                            preserveScroll={true} // Mantener la posición de scroll al cambiar de página
                        />
                    );
                })}
            </div>
        </nav>
    );
}