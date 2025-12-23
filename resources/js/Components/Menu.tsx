import React, { useState } from 'react';
import { Link } from '@inertiajs/react';

// IMPORTANTE: Aquí ponemos el nombre real de tu archivo
import './Hamburger.css';

export const Menu: React.FC = () => {
  const [isOpen, setIsOpen] = useState<boolean>(false);

  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };

  const closeMenu = () => {
    setIsOpen(false);
  };

  return (
    <>
      <header className="navbar-header">
        {/* BOTÓN HAMBURGUESA */}
        <div
          className={`hamburger ${isOpen ? 'open' : ''}`}
          onClick={toggleMenu}
        >
          <div className="bar"></div>
          <div className="bar"></div>
          <div className="bar"></div>
        </div>

        {/* LOGO */}
        <div className="logo">Mi Marca</div>
      </header>

      {/* MENÚ LATERAL */}
      <nav className={`mobile-menu ${isOpen ? 'open' : ''}`}>
        <ul className="menu-links">
          <li>
            <Link href="/" onClick={closeMenu} className="block">Inicio</Link>
          </li>
          <li>
            <Link href="/categoria/todos" onClick={closeMenu} className="block">Todo</Link>
          </li>
          <li>
            <Link href="/terminos-y-condiciones" onClick={closeMenu} className="block">Términos y Condiciones</Link>
          </li>
          <li>
            <Link href="/aviso-de-privacidad" onClick={closeMenu} className="block">Aviso de Privacidad</Link>
          </li>
          <li>
            <Link href="/envios-y-devoluciones" onClick={closeMenu} className="block">Envíos y Devoluciones</Link>
          </li>
          <li>
            <Link href="/aviso-facturacion" onClick={closeMenu} className="block">Políticas de Facturación</Link>
          </li>
        </ul>
      </nav>

      {/* OVERLAY */}
      {isOpen && <div className="overlay" onClick={closeMenu}></div>}
    </>
  );
};