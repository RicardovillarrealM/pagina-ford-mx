import React from 'react';
import { Link } from '@inertiajs/react';
import logoFord from '../../assets/images/logoFord.jpg';
import FacebookIcon from '@mui/icons-material/Facebook';

import InstagramIcon from '@mui/icons-material/Instagram';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';

export default function Footer() {
  return (
    <footer className="bg-gray-50 mt-8">
      <div className="mx-auto max-w-7xl px-4">

        {/* Row 1: logo (left) + social icons (right) */}
        <div className="flex items-center justify-between py-4">
          <div className="flex items-center">
            <Link href="#" className="inline-block">
              <img src={logoFord} alt="Ford logo" className="h-8 w-auto object-contain" />
            </Link>
          </div>

          <div className="flex items-center space-x-4">
            <a href="https://www.facebook.com/FordZapataPachuca" target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="text-gray-600 hover:text-gray-800">
              <FacebookIcon />
            </a>
            <a href="https://www.instagram.com/explore/locations/619321468407962/ford-zapata/" target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="text-gray-600 hover:text-gray-800">
              <InstagramIcon />
            </a>
            <a href="https://www.tiktok.com/@ford_zapata_pachuca" target="_blank" rel="noopener noreferrer" aria-label="TikTok" className="text-gray-600 hover:text-gray-800">
              <svg viewBox="0 0 24 24" fill="currentColor" width="24" height="24">
                <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
              </svg>
            </a>
          </div>
        </div>

        {/* Divider between row1 and row2 */}
        <div className="w-full h-[1px] bg-[#060357]" />

        {/* Row 2: three centered columns with links (vertical dividers on md+) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 py-4 text-center">
          <div className="">
            {/* Esta es la primera ubicacion, la de la izquierda */}
            {/* Esta es la primera ubicacion, la de la izquierda */}
            <a href="https://www.google.com.mx/maps/place/Zapata+Tulancingo/@20.0701877,-98.4054665,17z/data=!3m1!4b1!4m6!3m5!1s0x85d05425e5046b4b:0x80cb11840fbe956b!8m2!3d20.0701877!4d-98.4028916!16s%2Fg%2F1pp2t_n73?entry=ttu&g_ep=EgoyMDI1MTIwOS4wIKXMDSoASAFQAw%3D%3D" className="text-gray-700 hover:underline">
              <p><LocationOnOutlinedIcon className="inline mr-1" />
                <strong className='text-[#060357] text-xl'>Tulancingo</strong>
                <br />
                <br />
                <span className='text-[#060357]'>Carretera, Mexico - Tuxpan 1461, Reforma la Presa, 43645 Tulancingo, Hgo.</span>
              </p>

            </a>
          </div>
          <div className="md:border-l md:border-[#060357] md:pl-6 md:pr-6">
            {/* Esta es la segunda ubicacion, la del centro */}
            {/* Esta es la segunda ubicacion, la del centro */}
            <a href="https://www.google.com.mx/maps/place/Ford+Zapata+Pachuca/@20.0775706,-98.7780583,15z/data=!4m6!3m5!1s0x85d1a0e90aeef109:0xa374cd507f73452!8m2!3d20.0810678!4d-98.7733602!16s%2Fg%2F1td8zgcx?entry=ttu&g_ep=EgoyMDI1MTIwOS4wIKXMDSoASAFQAw%3D%3D" className="text-gray-700 hover:underline">
              <p><LocationOnOutlinedIcon className="inline mr-1" />
                <strong className='text-[#060357] text-xl'>Pachuca</strong>
                <br />
                <br />
                <span className='text-[#060357]'>Blvd. Felipe Ángeles 2307, Venta Prieta, 42083 Pachuca de Soto, Hgo.</span>
              </p>

            </a>
          </div>
          <div className="md:border-l md:border-[#060357] md:pl-6 md:pr-6">
            {/* Esta es la tercera ubicacion, la de la derecha */}
            {/* Esta es la tercera ubicacion, la de la derecha */}
            <a href="https://www.google.com.mx/maps/place/Ford+Zapata+Tula/@20.0528068,-99.3374533,17z/data=!3m1!4b1!4m6!3m5!1s0x85d22d16b0d04a83:0x9adac5bb057c4315!8m2!3d20.0528068!4d-99.3348784!16s%2Fg%2F12vtcz__q?entry=ttu&g_ep=EgoyMDI1MTIwOS4wIKXMDSoASAFQAw%3D%3D" className="text-gray-700 hover:underline">
              <p><LocationOnOutlinedIcon className="inline mr-1" />
                <strong className='text-[#060357] text-xl'>Tula</strong>
                <br />
                <br />
                <span className='text-[#060357]'>Calz Melchor Ocampo 104, San Pedro Alpuyeca, 42800 Tula de Allende, Hgo.</span>
              </p>

            </a>
          </div>
        </div>

        {/* Row 3: legal links */}
        <div className="py-4">
          <div className="flex flex-wrap justify-center gap-4 text-gray-600 text-sm">
            <Link href={route('aviso-facturacion')} className="hover:underline">
              Políticas de Facturación
            </Link>
            <span className="text-gray-400">|</span>
            <Link href={route('terminos')} className="hover:underline">
              Terminos de condiciones y uso
            </Link>
            <span className="text-gray-400">|</span>
            <Link href={route('aviso')} className="hover:underline">
              Aviso de privacidad
            </Link>
            <span className="text-gray-400">|</span>
            <Link href={route('envios')} className="hover:underline">
              Politicas de envio y devoluciones
            </Link>
            <span className="text-gray-400">|</span>
            <Link href={route('contactanos')} className="hover:underline">
              Contactanos
            </Link>
          </div>
        </div>

        {/* Row 4: copyright */}
        <div className="py-4 text-center text-sm text-gray-600">
          &copy; 2025 Ford Zapata. Todos los derechos reservados.
        </div>
      </div>
    </footer>
  );
}
