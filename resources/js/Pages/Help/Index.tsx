
import React from 'react';
import BaseLayout from '@/Layouts/BaseLayout';
import { Head } from '@inertiajs/react';
import { HelpCircle, ShoppingCart, User, Lock, Mail, Camera } from 'lucide-react';

// Since I don't recall seeing a shadcn accordion in the file list, I'll build a custom simple one using state for now to be safe and dependency-free.
// Or better, I'll allow myself to create a simple collapsible component inline or just standard separate cards if complex.
// Actually, I'll make a clean custom Accordion component right here to keep it self-contained.

function SimpleAccordion({ title, icon: Icon, children }: { title: string, icon: any, children: React.ReactNode }) {
    const [isOpen, setIsOpen] = React.useState(false);

    return (
        <div className="border border-gray-200 rounded-xl overflow-hidden mb-4 bg-white shadow-sm">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-full flex items-center justify-between p-4 bg-white hover:bg-gray-50 transition-colors text-left"
            >
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-50 rounded-lg text-[#DF0A22]">
                        <Icon size={24} />
                    </div>
                    <span className="font-bold text-lg text-[#DF0A22]">{title}</span>
                </div>
                <span className={`transform transition-transform duration-200 text-gray-400 ${isOpen ? 'rotate-180' : ''}`}>
                    ▼
                </span>
            </button>
            {isOpen && (
                <div className="p-6 border-t border-gray-100 bg-gray-50 text-gray-700 leading-relaxed">
                    {children}
                </div>
            )}
        </div>
    );
}

export default function Index() {
    return (
        <BaseLayout>
            <Head title="Centro de Ayuda - Ford Zapata" />

            <div className="min-h-screen bg-gray-50 py-12">
                <div className="max-w-4xl mx-auto px-4 sm:px-6">

                    <div className="text-center mb-12">
                        <div className="inline-flex items-center justify-center p-4 bg-[#DF0A22]/10 rounded-full mb-4">
                            <HelpCircle className="w-12 h-12 text-[#DF0A22]" />
                        </div>
                        <h1 className="text-4xl font-bold text-[#DF0A22] mb-4">¿Cómo podemos ayudarte?</h1>
                        <p className="text-xl text-gray-600">Encuentra respuestas rápidas a las preguntas más frecuentes sobre nuestra plataforma.</p>
                    </div>

                    <div className="space-y-2">

                        <SimpleAccordion title="¿Cómo realizar una compra?" icon={ShoppingCart}>
                            <ol className="list-decimal list-inside space-y-2">
                                <li>Navega por nuestro catálogo o usa el buscador para encontrar tus refacciones.</li>
                                <li>Haz clic en <strong>"Agregar al carrito"</strong> en los productos que desees.</li>
                                <li>Ve a tu carrito de compras (icono en la esquina superior derecha).</li>
                                <li>Revisa tu pedido y haz clic en <strong>"Proceder al Pago"</strong>.</li>
                                <li>Selecciona tu método de entrega (Envío a domicilio o Recoger en tienda).</li>
                                <li>Ingresa tus datos de pago de forma segura y confirma tu orden.</li>
                                <li>¡Listo! Recibirás un correo de confirmación con los detalles de tu pedido.</li>
                            </ol>
                        </SimpleAccordion>

                        <SimpleAccordion title="Gestión de mi cuenta y perfil" icon={User}>
                            <p className="mb-4">Para editar tu información personal:</p>
                            <ol className="list-decimal list-inside space-y-2">
                                <li>Inicia sesión en tu cuenta.</li>
                                <li>Haz clic en el icono de usuario en la esquina superior derecha.</li>
                                <li>Selecciona <strong>"Cuenta"</strong> o <strong>"Configuraciones"</strong>.</li>
                                <li>Ahí podrás ver y editar tu nombre, teléfono y direcciones guardadas.</li>
                            </ol>
                        </SimpleAccordion>

                        <SimpleAccordion title="Cambiar mi contraseña" icon={Lock}>
                            <ol className="list-decimal list-inside space-y-2">
                                <li>Ve a tu perfil de usuario desde el menú.</li>
                                <li>Busca la sección de <strong>"Seguridad"</strong> o <strong>"Contraseña"</strong>.</li>
                                <li>Ingresa tu contraseña actual para verificar tu identidad.</li>
                                <li>Escribe tu nueva contraseña y confírmala.</li>
                                <li>Guarda los cambios.</li>
                            </ol>
                        </SimpleAccordion>

                        <SimpleAccordion title="Actualizar mi correo electrónico" icon={Mail}>
                            <ol className="list-decimal list-inside space-y-2">
                                <li>Accede a tu perfil de usuario.</li>
                                <li>En la sección de <strong>"Información de Contacto"</strong>, verás tu correo actual.</li>
                                <li>Haz clic en editar e ingresa el nuevo correo electrónico.</li>
                                <li>Es posible que debas verificar el nuevo correo mediante un enlace que te enviaremos.</li>
                            </ol>
                        </SimpleAccordion>

                        <SimpleAccordion title="Cambiar foto de perfil" icon={Camera}>
                            <ol className="list-decimal list-inside space-y-2">
                                <li>Ve a la sección "Cuenta" en el menú de usuario.</li>
                                <li>Verás tu foto actual o un icono predeterminado.</li>
                                <li>Haz clic sobre la imagen o el botón de editar foto.</li>
                                <li>Selecciona una nueva imagen desde tu dispositivo (JPG o PNG).</li>
                                <li>La imagen se actualizará automáticamente.</li>
                            </ol>
                        </SimpleAccordion>

                    </div>

                    <div className="mt-12 bg-blue-50 border border-blue-200 rounded-2xl p-8 text-center">
                        <h3 className="text-2xl font-bold text-[#DF0A22] mb-2">¿Aún tienes dudas?</h3>
                        <p className="text-gray-600 mb-6">Nuestro equipo de soporte está listo para ayudarte con cualquier problema específico.</p>
                        <a href="/contactanos" className="inline-flex items-center justify-center px-8 py-3 bg-[#DF0A22] text-white font-bold rounded-xl hover:bg-[#C0091D] transition-colors">
                            Contáctanos
                        </a>
                    </div>

                </div>
            </div>
        </BaseLayout>
    );
}
