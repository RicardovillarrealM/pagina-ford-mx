import { useState, useEffect } from "react";
import { Link, usePage } from '@inertiajs/react';
import {
  X,
  Home,
  Grid,
  ShieldCheck,
  Phone,
  Truck,
  FileText,
  HelpCircle,
  ChevronRight,
  ChevronDown,
  Menu as MenuIcon
} from 'lucide-react';

type CategoryNode = {
  label: string;
  slug: string;
  badge?: string;
  children?: CategoryNode[];
};

const categories: CategoryNode[] = [
  {
    label: 'Outlet',
    slug: 'outlet',
    badge: 'Outlet',
  },
  {
    label: 'Aceites',
    slug: 'aceites',
    children: [
      { label: 'Aceite para motor a gasolina', slug: 'aceite-gasolina' },
      { label: 'Aceite para motor a Diesel', slug: 'aceite-diesel' },
    ],
  },
  {
    label: 'Aceites Para Moto',
    slug: 'aceites-moto',
  },
  {
    label: 'Motos',
    slug: 'motos',
  },
  {
    label: 'Acumuladores (Baterías)',
    slug: 'baterias',
  },
  {
    label: 'Anticongelantes',
    slug: 'anticongelante',
  },
  {
    label: 'Balatas',
    slug: 'balatas',
  },
  {
    label: 'Bujías',
    slug: 'bujias',
  },
  {
    label: 'Filtros',
    slug: 'filtros',
    children: [
      { label: 'Filtros de aceite', slug: 'filtros-aceite' },
      { label: 'Filtros de aire', slug: 'filtros-aire' },
      { label: 'Filtros de cabina', slug: 'filtros-cabina' },
      { label: 'Filtros de combustible', slug: 'filtros-combustible' },
    ],
  },
  {
    label: 'Limpiador de Inyectores',
    slug: 'limpiador-inyectores',
  },
  {
    label: 'Líquido para ATF',
    slug: 'liquido-atf',
  },
  {
    label: 'Líquido para frenos',
    slug: 'liquido-frenos',
  },
  {
    label: 'Platinos y Condensadores',
    slug: 'platinos-condensadores',
  },
  {
    label: 'Amortiguadores',
    slug: 'amortiguadores',
  },
  {
    label: 'Bandas',
    slug: 'bandas',
  },
  {
    label: 'Bobinas de ignición',
    slug: 'bobinas-ignicion',
  },
  {
    label: 'Cables para bujías',
    slug: 'cables-bujias',
  },
  {
    label: 'Kit de clutch',
    slug: 'kit-clutch',
  },
  {
    label: 'Mangueras',
    slug: 'mangueras',
  },
  {
    label: 'Plumas limpiaparabrisas',
    slug: 'plumas-limpiaparabrisas',
  },
  {
    label: 'Químicos',
    slug: 'quimicos',
    children: [
      { label: 'Químicos de aire acondicionado', slug: 'quimicos-aire-acondicionado' },
      { label: 'Químicos de motor', slug: 'quimicos-motor' },
      { label: 'Químicos y adhesivos', slug: 'quimicos-adhesivos' },
    ],
  },
  {
    label: 'Rotores de freno',
    slug: 'rotores-freno',
  },
  {
    label: 'Urea grado automotriz',
    slug: 'urea-automotriz',
  },
];

import logoMotorcraft from '../../assets/images/motorcraft-vector-logo.png';

function CategoryItem({
  node,
  level = 0,
  onNavigate,
}: {
  node: CategoryNode;
  level?: number;
  onNavigate: () => void;
}) {
  const [open, setOpen] = useState(false);
  const hasChildren = !!node.children?.length;
  // Dynamic indentation replaced with fixed nesting layout
  // const paddingLeft = `${(level * 1.5) + 1}rem`;

  return (
    <li className="mb-1">
      <div
        className={`flex items-center justify-between py-2.5 px-3 rounded-lg cursor-pointer transition-colors group ${
          level === 0 ? 'hover:bg-gray-100 dark:hover:bg-gray-800' : 'hover:bg-gray-50 dark:hover:bg-gray-800'
        }`}
        // Removed inline dynamic padding to fix excessive indentation
        onClick={(e) => {
          // If it has children, toggling is the primary action for the row container
          // unless dragging/clicking specific link. We allow row click to toggle.
          if (hasChildren) {
            setOpen(!open);
          }
        }}
      >
        <Link
          href={`/categoria/${node.slug}`}
          onClick={(e) => {
            if (hasChildren) {
              e.preventDefault();
              setOpen(!open);
            } else {
              onNavigate();
            }
          }}
          className={`flex-1 text-left transition-colors flex items-center justify-between pr-2 text-sm ${
            level === 0
              ? 'font-bold text-gray-900 dark:text-white group-hover:text-[#DF0A22]'
              : 'font-normal text-gray-600 dark:text-gray-300 group-hover:text-[#DF0A22]'
          }`}
        >
          <span>{node.label}</span>
          {node.badge && (
            <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-red-100 text-[#DF0A22] border border-red-200">
              {node.badge}
            </span>
          )}
        </Link>
        {hasChildren && (
          <div
            role="button"
            className="p-1 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
            onClick={(e) => {
              e.stopPropagation();
              setOpen(!open);
            }}
          >
            {open ? (
              <ChevronDown size={18} className="text-[#DF0A22]" />
            ) : (
              <ChevronRight size={18} className="text-gray-400 group-hover:text-[#DF0A22] transition-colors" />
            )}
          </div>
        )}
      </div>

      {/* Animate height could be added here for extra polish */}
      {hasChildren && open && (
        <ul className="border-l border-gray-200 ml-4 pl-1 mt-1 mb-2 animate-in slide-in-from-left-2 fade-in duration-200">
          {node.children!.map((child) => (
            <CategoryItem
              key={child.slug}
              node={child}
              level={level + 1}
              onNavigate={onNavigate}
            />
          ))}
        </ul>
      )}
    </li>
  );
}

export default function IconoHamburger({
  customTrigger,
  buttonClassName = "p-2 text-[#DF0A22] dark:text-white hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors focus:outline-none",
}: {
  customTrigger?: (toggle: () => void) => React.ReactNode;
  buttonClassName?: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const { dbCategories } = usePage().props as any;

  // Filtrar de manera recursiva el árbol de categorías contra las de la base de datos
  const filterCategories = (nodes: CategoryNode[]): CategoryNode[] => {
    if (!dbCategories) return nodes;

    return nodes
      .map(node => {
        if (node.children) {
          const filteredChildren = filterCategories(node.children);
          return { ...node, children: filteredChildren };
        }
        return node;
      })
      .filter(node => {
        const isVirtual = [
          'todos',
          'outlet',
          'baterias',
          'aceites',
          'aceites-moto',
          'motos',
          'filtros',
          'limpiador-inyectores',
          'liquido-atf',
          'platinos-condensadores'
        ].includes(node.slug);
        const hasActiveChildren = !!node.children && node.children.length > 0;
        const existsInDb = dbCategories.includes(node.slug);

        return isVirtual || existsInDb || hasActiveChildren;
      });
  };

  const filteredCategories = filterCategories(categories);

  // Lock body scroll when menu is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  const toggle = () => setIsOpen(!isOpen);
  const close = () => setIsOpen(false);

  return (
    <>
      {customTrigger ? (
        customTrigger(toggle)
      ) : (
        <button
          onClick={toggle}
          className={buttonClassName}
          aria-label="Abrir menú"
        >
          <MenuIcon size={24} strokeWidth={2.5} />
        </button>
      )}

      {/* Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[9998] transition-opacity duration-300"
          onClick={close}
          aria-hidden="true"
        />
      )}

      {/* Sidebar Panel */}
      <nav
        className={`fixed top-0 left-0 w-[85vw] max-w-sm h-full bg-white dark:bg-gray-900 z-[9999] shadow-2xl transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
      >
        {/* Header inside Menu */}
        <div className="flex items-center justify-between p-5 border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm gap-3">
          <Link href="/" onClick={close} className="flex-1 min-w-0 hover:opacity-90 transition-opacity">
            <img
              src={logoMotorcraft}
              alt="Motorcraft Logo"
              className="h-10 sm:h-12 w-auto max-w-[220px] sm:max-w-[250px] object-contain"
            />
          </Link>
          <button
            onClick={close}
            className="p-2 text-gray-500 hover:text-[#DF0A22] dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors flex-shrink-0"
          >
            <X size={24} />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto h-[calc(100%-80px)] p-4 custom-scrollbar bg-white dark:bg-gray-900">
          <ul className="space-y-1">
            <MenuItem href="/" icon={Home} label="Inicio" onClick={close} />
            <MenuItem href="/categoria/todos" icon={Grid} label="Catálogo Completo" onClick={close} />

            <div className="my-4 border-t border-gray-100 dark:border-gray-800" />
            <p className="px-4 text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Categorías</p>

            {filteredCategories.map((cat) => (
              <CategoryItem key={cat.slug} node={cat} onNavigate={close} />
            ))}

            <div className="my-4 border-t border-gray-100 dark:border-gray-800" />
            <p className="px-4 text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Ayuda y Soporte</p>

            <MenuItem href="/envios-y-devoluciones" icon={Truck} label="Envíos y Devoluciones" onClick={close} />
            <MenuItem href="/aviso-facturacion" icon={FileText} label="Facturación" onClick={close} />
            <MenuItem href="/contactanos" icon={Phone} label="Contáctanos" onClick={close} />
            <MenuItem href="/aviso-de-privacidad" icon={ShieldCheck} label="Privacidad" onClick={close} />
            <MenuItem href="/terminos-y-condiciones" icon={HelpCircle} label="Términos y Condiciones" onClick={close} />
          </ul>

          {/* Footer inside Menu */}
          <div className="mt-8 px-4 pb-8 text-center border-t border-gray-50 dark:border-gray-800 pt-8">
            <p className="text-xs text-gray-400">
              © {new Date().getFullYear()} Ford Parts.
              <br />Todos los derechos reservados.
            </p>
          </div>
        </div>
      </nav>
    </>
  );
}

function MenuItem({ href, icon: Icon, label, onClick }: { href: string; icon: any; label: string; onClick: () => void }) {
  return (
    <li>
      <Link
        href={href}
        onClick={onClick}
        className="flex items-center gap-3 px-4 py-2.5 text-gray-600 dark:text-gray-300 hover:text-[#DF0A22] dark:hover:text-white hover:bg-gray-50 dark:hover:bg-gray-800 rounded-lg transition-all group"
      >
        <Icon size={18} className="text-gray-400 dark:text-gray-500 group-hover:text-[#DF0A22] dark:group-hover:text-[#DF0A22] transition-colors" />
        <span className="text-sm font-bold">{label}</span>
        <ChevronRight size={16} className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity text-[#DF0A22] dark:text-[#DF0A22]" />
      </Link>
    </li>
  );
}

// Add simple scrollbar styling for this component
const style = document.createElement('style');
style.textContent = `
  .custom-scrollbar::-webkit-scrollbar {
    width: 6px;
  }
  .custom-scrollbar::-webkit-scrollbar-track {
    background: #ffffff; 
  }
  .custom-scrollbar::-webkit-scrollbar-thumb {
    background: #e2e8f0; 
    border-radius: 3px;
  }
  .custom-scrollbar::-webkit-scrollbar-thumb:hover {
    background: #cbd5e1; 
  }
`;
document.head.appendChild(style);
