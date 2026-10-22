import { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Phone, User, Package, Search, ArrowRight, Calendar, DollarSign, Box, FileText } from 'lucide-react';
import axios from 'axios';
import { usePage } from '@inertiajs/react';

interface OrderDetails {
    id: string;
    status: string;
    date: string;
    total: string;
}

interface Message {
    id: string;
    text: string;
    sender: 'bot' | 'user';
    options?: MenuOption[];
    orderDetails?: OrderDetails;
}

interface MenuOption {
    label: string;
    action: () => void;
    icon?: any;
}

export default function Chatbot() {
    const { auth } = usePage<any>().props;
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([]);
    const [inputValue, setInputValue] = useState('');
    const [waitingFor, setWaitingFor] = useState<'none' | 'order_id'>('none');
    const [isLoading, setIsLoading] = useState(false);

    const messagesEndRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    // Placeholder WhatsApp number - Replace with real number
    const WHATSAPP_NUMBER = '5215500000000';

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isOpen]);

    useEffect(() => {
        if (waitingFor !== 'none' && isOpen) {
            setTimeout(() => inputRef.current?.focus(), 100);
        }
    }, [waitingFor, isOpen]);

    const handleWhatsAppRedirect = (reason: string) => {
        addUserMessage(`Quiero ${reason}`);
        addBotMessage(`¡Claro! Te estoy redirigiendo con nuestro Gerente de Refacciones por WhatsApp para atender tu solicitud de "${reason}".`);

        setTimeout(() => {
            const text = encodeURIComponent(`Hola, me comunico desde la página web. Me gustaría ${reason}.`);
            window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${text}`, '_blank');
        }, 1500);
    };

    const promptForOrderStatus = () => {
        addUserMessage("Consultar estatus de pedido");
        addBotMessage("Por favor, ingresa tu Número de Pedido (lo recibiste en tu correo de confirmación).");
        setWaitingFor('order_id');
    };

    useEffect(() => {
        const handleOpenEvent = (e: any) => {
            setIsOpen(true);
            if (e.detail?.reason) {
                handleWhatsAppRedirect(e.detail.reason);
            }
        };
        window.addEventListener('open-chatbot', handleOpenEvent);
        return () => window.removeEventListener('open-chatbot', handleOpenEvent);
    }, []);

    const mainMenu: MenuOption[] = [
        {
            label: 'Solicitar Factura Fiscal (CFDI)',
            icon: FileText,
            action: () => handleWhatsAppRedirect('solicitar la factura fiscal de mi pedido')
        },
        {
            label: 'Cotizar una pieza / Pedido especial',
            icon: Search,
            action: () => handleWhatsAppRedirect('cotizar una pieza o hacer un pedido especial')
        },
        {
            label: 'Estatus de mi pedido actual',
            icon: Package,
            action: () => {
                if (!auth.user) {
                    addUserMessage("Consultar estatus de pedido");
                    addBotMessage("⚠️ Para consultar el estatus de un pedido, necesitas iniciar sesión primero.");
                    return;
                }
                promptForOrderStatus();
            }
        },
        {
            label: 'Hablar con Gerente de Refacciones',
            icon: User,
            action: () => handleWhatsAppRedirect('hablar directamente con el Gerente de Refacciones')
        }
    ];

    useEffect(() => {
        if (isOpen && messages.length === 0) {
            // Initial greeting
            setMessages([
                {
                    id: '1',
                    text: 'Hola 👋 Bienvenido a Refacciones Ford Zapata. ¿En qué puedo ayudarte hoy?',
                    sender: 'bot',
                    options: mainMenu
                }
            ]);
        }
    }, [isOpen]);

    const addUserMessage = (text: string) => {
        setMessages(prev => [...prev, { id: Date.now().toString(), text, sender: 'user' }]);
    };

    const addBotMessage = (text: string, options?: MenuOption[], orderDetails?: OrderDetails) => {
        setIsLoading(true);
        setTimeout(() => {
            setMessages(prev => [...prev, {
                id: (Date.now() + 1).toString(),
                text,
                sender: 'bot',
                options,
                orderDetails
            }]);
            setIsLoading(false);
        }, 600);
    };

    const checkOrderStatus = async (orderId: string) => {
        setWaitingFor('none');

        try {
            const response = await axios.post('/chatbot/check-status', { order_id: orderId });
            const { status, date, total } = response.data;

            addBotMessage(
                `✅ ¡Encontré tu pedido! Aquí tienes los detalles:`,
                [
                    {
                        label: 'Consultar otro pedido',
                        action: () => promptForOrderStatus(),
                        icon: Package
                    },
                    {
                        label: 'Volver al menú principal',
                        action: () => addBotMessage('¿En qué más te puedo ayudar?', mainMenu),
                        icon: ArrowRight
                    }
                ],
                {
                    id: orderId,
                    status: status,
                    date: date,
                    total: Number(total).toFixed(2)
                }
            );
        } catch (error: any) {
            console.error(error);
            const errorMsg = error.response?.data?.error || "Hubo un error al consultar el pedido. Verifica que el número sea correcto.";
            addBotMessage(`❌ ${errorMsg}`, [
                {
                    label: 'Intentar nuevamente',
                    action: () => {
                        addBotMessage("Por favor, ingresa tu Número de Pedido.");
                        setWaitingFor('order_id');
                    },
                    icon: Package
                },
                {
                    label: 'Hablar con un humano',
                    action: () => handleWhatsAppRedirect('ayuda con mi estatus de pedido'),
                    icon: User
                }
            ]);
        }
    };

    const handleInputSubmit = (e?: React.FormEvent) => {
        e?.preventDefault();
        if (!inputValue.trim()) return;

        const text = inputValue.trim();
        setInputValue('');
        addUserMessage(text);

        if (waitingFor === 'order_id') {
            checkOrderStatus(text);
        } else {
            // Fallback for unknown input
            addBotMessage("Lo siento, soy un asistente virtual y funciono mejor si seleccionas las opciones del menú. Si tienes una consulta específica, te sugiero hablar con el Gerente.", mainMenu);
        }
    };

    // Helper for Status Badge Color
    const getStatusColor = (status: string) => {
        switch (status.toLowerCase()) {
            case 'pagado':
            case 'entregado':
                return 'bg-green-100 text-green-700 border-green-200';
            case 'enviado':
            case 'en_camino':
                return 'bg-blue-100 text-blue-700 border-blue-200';
            case 'cancelado':
                return 'bg-red-100 text-red-700 border-red-200';
            default:
                return 'bg-yellow-100 text-yellow-700 border-yellow-200';
        }
    };

    return (
        <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end pointer-events-none">
            {/* Chat Window */}
            <div
                className={`bg-white rounded-2xl shadow-2xl w-[350px] max-w-[calc(100vw-2rem)] mb-4 overflow-hidden transition-all duration-300 origin-bottom-right pointer-events-auto border border-gray-100 flex flex-col ${isOpen ? 'scale-100 opacity-100 translate-y-0 h-[550px]' : 'scale-90 opacity-0 translate-y-10 pointer-events-none h-0'
                    }`}
            >
                {/* Header */}
                <div className="bg-[#DF0A22] p-4 flex items-center justify-between shrink-0">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center backdrop-blur-sm">
                            <MessageCircle className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <h3 className="text-white font-bold">Asistente Ford</h3>
                            <p className="text-white/90 text-xs flex items-center gap-1 font-medium">
                                <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></span>
                                En línea
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={() => setIsOpen(false)}
                        className="text-white/80 hover:text-white hover:bg-white/10 p-1 rounded-lg transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Messages Area */}
                <div className="flex-1 overflow-y-auto p-4 bg-gray-50 flex flex-col gap-4">
                    {messages.map((msg) => (
                        <div
                            key={msg.id}
                            className={`flex flex-col max-w-[90%] ${msg.sender === 'user' ? 'self-end items-end' : 'self-start items-start'}`}
                        >
                            {/* Standard Text Bubble */}
                            <div
                                className={`p-3 rounded-2xl text-sm shadow-sm whitespace-pre-line ${msg.sender === 'user'
                                    ? 'bg-[#DF0A22] text-white rounded-br-none'
                                    : 'bg-white text-gray-800 border border-gray-100 rounded-tl-none'
                                    }`}
                            >
                                {msg.text}
                            </div>

                            {/* Order Details Card (if present) */}
                            {msg.orderDetails && (
                                <div className="mt-2 w-full bg-white rounded-xl border border-gray-200 shadow-md overflow-hidden animate-in slide-in-from-bottom-2 duration-300">
                                    <div className="bg-gray-50 px-4 py-3 border-b border-gray-100 flex justify-between items-center">
                                        <div className="flex gap-2 items-center">
                                            <Package className="w-4 h-4 text-[#DF0A22]" />
                                            <span className="font-bold text-[#DF0A22]">Pedido #{msg.orderDetails.id}</span>
                                        </div>
                                    </div>
                                    <div className="p-4 space-y-3">
                                        <div className="flex justify-between items-center bg-gray-50 p-2 rounded-lg">
                                            <span className="text-xs text-gray-500 font-medium">Estatus</span>
                                            <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${getStatusColor(msg.orderDetails.status)}`}>
                                                {msg.orderDetails.status.toUpperCase()}
                                            </span>
                                        </div>

                                        <div className="grid grid-cols-2 gap-3">
                                            <div className="flex flex-col">
                                                <span className="text-[10px] text-gray-400 uppercase tracking-wide">FECHA</span>
                                                <div className="flex items-center gap-1 text-gray-700 font-medium text-sm">
                                                    <Calendar className="w-3.5 h-3.5 text-gray-400" />
                                                    {msg.orderDetails.date}
                                                </div>
                                            </div>
                                            <div className="flex flex-col text-right">
                                                <span className="text-[10px] text-gray-400 uppercase tracking-wide">TOTAL</span>
                                                <div className="flex items-center justify-end gap-1 text-[#DF0A22] font-bold text-sm">
                                                    <DollarSign className="w-3.5 h-3.5" />
                                                    {msg.orderDetails.total}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Options Chips */}
                            {msg.options && (
                                <div className="flex flex-col gap-2 mt-3 w-full">
                                    {msg.options.map((opt, idx) => (
                                        <button
                                            key={idx}
                                            onClick={opt.action}
                                            className="flex items-center gap-3 w-full p-3 bg-white hover:bg-red-50 border border-gray-200 hover:border-red-200 rounded-xl text-left transition-all group active:scale-95 shadow-sm"
                                        >
                                            {opt.icon && <opt.icon className="w-5 h-5 text-[#DF0A22] group-hover:scale-110 transition-transform" />}
                                            <span className="text-sm font-medium text-gray-700 group-hover:text-[#DF0A22]">{opt.label}</span>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    ))}

                    {/* Loading Indicator */}
                    {isLoading && (
                        <div className="self-start bg-white p-3 rounded-2xl rounded-tl-none border border-gray-100 shadow-sm">
                            <div className="flex gap-1">
                                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></span>
                                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                {/* Input Area */}
                <div className="p-3 bg-white border-t border-gray-100 shrink-0">
                    <form
                        onSubmit={handleInputSubmit}
                        className={`flex items-center gap-2 transition-opacity duration-300 ${waitingFor !== 'none' ? 'opacity-100' : 'opacity-50'}`}
                    >
                        <input
                            ref={inputRef}
                            type="text"
                            value={inputValue}
                            onChange={(e) => setInputValue(e.target.value)}
                            placeholder={waitingFor === 'order_id' ? "Escribe tu número de pedido..." : "Selecciona una opción..."}
                            disabled={waitingFor === 'none'}
                            className="flex-1 bg-gray-50 border-gray-200 rounded-xl focus:ring-[#DF0A22] focus:border-[#DF0A22] text-sm py-2.5 disabled:cursor-not-allowed"
                        />
                        <button
                            type="submit"
                            disabled={!inputValue.trim() || waitingFor === 'none'}
                            className="bg-[#DF0A22] text-white p-2.5 rounded-xl hover:bg-[#C0091D] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            <Send className="w-4 h-4" />
                        </button>
                    </form>
                    {waitingFor === 'none' && (
                        <p className="text-[10px] text-gray-400 text-center mt-2">
                            Powered by Ford Zapata
                        </p>
                    )}
                </div>
            </div>

            {/* Toggle Button */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={`pointer-events-auto h-16 w-16 rounded-full shadow-lg flex items-center justify-center transition-all duration-300 hover:scale-110 active:scale-95 ${isOpen ? 'bg-gray-200 rotate-90' : 'bg-[#DF0A22] hover:bg-[#C0091D]'
                    }`}
            >
                {isOpen ? (
                    <X className="w-8 h-8 text-gray-600" />
                ) : (
                    <div className="relative">
                        <MessageCircle className="w-8 h-8 text-white" />
                        <span className="absolute top-0 right-0 -mt-1 -mr-1 flex h-3 w-3">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
                        </span>
                    </div>
                )}
            </button>
        </div>
    );
}
