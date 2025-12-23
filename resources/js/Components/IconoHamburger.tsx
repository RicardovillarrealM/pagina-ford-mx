import { useState } from "react";
import { Link } from '@inertiajs/react';
import "../../css/Hamburger.css";

type CategoryNode = {
  label: string;
  slug: string;
  children?: CategoryNode[];
};

const categories: CategoryNode[] = [
  {
    label: 'Refacciones',
    slug: 'refacciones',
    children: [
      { label: 'Ford', slug: 'ford' },
      {
        label: 'Motorcraft',
        slug: 'motorcraft',
        children: [
          {
            label: 'Aceite de motor',
            slug: 'aceite-de-motor',
            children: [
              { label: 'Aceite para motor a Diesel', slug: 'aceite-diesel' },
              { label: 'Aceite para motor a gasolina', slug: 'aceite-gasolina' },
            ],
          },
          {
            label: 'Baterías',
            slug: 'baterias',
            children: [
              { label: 'Acumuladores AMG', slug: 'acumuladores-amg' },
              { label: 'Acumuladores AMG-Auxiliar', slug: 'acumuladores-amg-auxiliar' },
            ],
          },
          { label: 'Amortiguadores', slug: 'amortiguadores' },
          { label: 'Anticongelante', slug: 'anticongelante' },
          { label: 'Automotriz', slug: 'automotriz' },
          { label: 'Balatas', slug: 'balatas' },
          { label: 'Bandas', slug: 'bandas' },
          { label: 'Bobinas de ignición', slug: 'bobinas-ignicion' },
          { label: 'Bujías', slug: 'bujias' },
          { label: 'Cables para bujías', slug: 'cables-bujias' },
          { label: 'Condensadores', slug: 'condensadores' },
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
          { label: 'Fluidos de transmisión y eje trasero', slug: 'fluidos-transmision-eje' },
          { label: 'Grasas', slug: 'grasas' },
          { label: 'Kit de clutch', slug: 'kit-clutch' },
          { label: 'Liquido para frenos', slug: 'liquido-frenos' },
          { label: 'Mangueras', slug: 'mangueras' },
          { label: 'Platinos', slug: 'platinos' },
          { label: 'Plumas limpiaparabrisas', slug: 'plumas-limpiaparabrisas' },
          {
            label: 'Químicos',
            slug: 'quimicos',
            children: [
              { label: 'Químicos de aire acondicionado', slug: 'quimicos-aire-acondicionado' },
              { label: 'Químicos de motor', slug: 'quimicos-motor' },
              { label: 'Químicos y adhesivos', slug: 'quimicos-adhesivos' },
            ],
          },
          { label: 'Rotores de freno', slug: 'rotores-freno' },
          { label: 'Urea grado automotriz', slug: 'urea-automotriz' },
        ],
      },
    ],
  },
];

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
  const paddingLeft = 30 + level * 12;

  return (
    <li className="category-item">
      <div
        className="category-row"
        style={{ paddingLeft }}
        onClick={() => {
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
            } else {
              onNavigate();
            }
          }}
          className="category-link"
        >
          {node.label}
        </Link>
        {hasChildren && (
          <span className="category-toggle">{open ? '−' : '+'}</span>
        )}
      </div>
      {hasChildren && open && (
        <ul className="category-submenu">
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

export default function IconoHamburger() {
  const [isOpen, setIsOpen] = useState(false);

  const toggle = () => {
    setIsOpen((s) => {
      const newState = !s;
      if (newState) {
        document.body.classList.add('menu-open');
      } else {
        document.body.classList.remove('menu-open');
      }
      return newState;
    });
  };

  const close = () => {
    setIsOpen(false);
    document.body.classList.remove('menu-open');
  };

  return (
    <>
      {/* Botón visible sólo cuando el menú está cerrado */}
      {!isOpen && (
        <div
          className={`hamburger header`}
          onClick={toggle}
          role="button"
          aria-label="Abrir menú"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") toggle();
          }}
        >
          <div className="bar"></div>
          <div className="bar"></div>
          <div className="bar"></div>
          <div className="bar"></div>
        </div>
      )}

      {/* Menú lateral y overlay controlados por el mismo estado */}
      <nav className={`mobile-menu ${isOpen ? "open" : ""}`}>
        {/* Botón de cerrado dentro del menú, alineado a la derecha */}
        {isOpen && (
          <button className="close-btn" onClick={close} aria-label="Cerrar menú"></button>
        )}
        <ul className="menu-links">
          <li>
            <Link href="/" onClick={close}>
              Inicio
            </Link>
          </li>
          <li>
            <a href="/categoria/todos" onClick={close}>
              Todo
            </a>
          </li>
          {categories.map((cat) => (
            <CategoryItem key={cat.slug} node={cat} onNavigate={close} />
          ))}
          <li>
            <Link href="/aviso-de-privacidad" onClick={close}>
              Aviso de Privacidad
            </Link>
          </li>
          <li>
            <Link href="/contactanos" onClick={close}>
              Contacto
            </Link>
          </li>
          <li>
            <Link href="/envios-y-devoluciones" onClick={close}>
              Envíos y Devoluciones
            </Link>
          </li>
          <li>
            <Link href="/aviso-facturacion" onClick={close}>
              Políticas de Facturación
            </Link>
          </li>
          <li>
            <Link href="/terminos-y-condiciones" onClick={close}>
              Términos y Condiciones
            </Link>
          </li>
        </ul>
      </nav>

      {isOpen && <div className="overlay" onClick={close}></div>}
    </>
  );
}
