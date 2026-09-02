import React, { useState, useEffect, useRef } from 'react';
import { Html5Qrcode, Html5QrcodeSupportedFormats } from 'html5-qrcode';
import QRCode from 'qrcode';
import { Camera, Smartphone, X, QrCode, CheckCircle2, Loader2, Sparkles, RefreshCw } from 'lucide-react';
import axios from 'axios';

interface Props {
    isOpen: boolean;
    onClose: () => void;
    onScanSuccess: (sku: string) => void;
}

export default function BarcodeScannerModal({ isOpen, onClose, onScanSuccess }: Props) {
    const [mode, setMode] = useState<'phone' | 'webcam'>('phone');
    const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
    const [bridgeUrl, setBridgeUrl] = useState<string | null>(null);
    const [sessionId, setSessionId] = useState<string | null>(null);
    const [isLoadingSession, setIsLoadingSession] = useState(false);
    const [scannedResult, setScannedResult] = useState<string | null>(null);
    const [webcamError, setWebcamError] = useState<string | null>(null);

    const pollingIntervalRef = useRef<any>(null);
    const webcamScannerRef = useRef<Html5Qrcode | null>(null);

    // Iniciar sesión para el Celular (Puente QR)
    const initPhoneBridge = async () => {
        setIsLoadingSession(true);
        setScannedResult(null);
        try {
            const res = await axios.post('/api/scanner-bridge/session');
            const { session, bridge_url } = res.data;
            setSessionId(session);
            setBridgeUrl(bridge_url);

            const qrUrl = await QRCode.toDataURL(bridge_url, {
                width: 260,
                margin: 2,
                color: {
                    dark: '#060357',
                    light: '#ffffff',
                },
            });
            setQrDataUrl(qrUrl);
        } catch (err) {
            console.error('Error creating scanner bridge session:', err);
        } finally {
            setIsLoadingSession(false);
        }
    };

    // Polling del celular hacia la PC
    useEffect(() => {
        if (isOpen && mode === 'phone' && sessionId && !scannedResult) {
            pollingIntervalRef.current = setInterval(async () => {
                try {
                    const res = await axios.get(`/api/scanner-bridge/${sessionId}/poll`);
                    if (res.data.status === 'scanned' && res.data.sku) {
                        const sku = res.data.sku;
                        setScannedResult(sku);
                        clearInterval(pollingIntervalRef.current);

                        // Breve feedback visual antes de cerrar
                        setTimeout(() => {
                            onScanSuccess(sku);
                            onClose();
                        }, 1200);
                    }
                } catch (e) {
                    // Ignore transient network errors during polling
                }
            }, 1000);
        }

        return () => {
            if (pollingIntervalRef.current) {
                clearInterval(pollingIntervalRef.current);
            }
        };
    }, [isOpen, mode, sessionId, scannedResult]);

    // Iniciar escáner de Webcam
    const startWebcam = async () => {
        setWebcamError(null);
        try {
            if (webcamScannerRef.current) {
                try {
                    await webcamScannerRef.current.stop();
                } catch (e) {}
            }

            const scanner = new Html5Qrcode('webcam-modal-reader', {
                formatsToSupport: [
                    Html5QrcodeSupportedFormats.CODE_128,
                    Html5QrcodeSupportedFormats.EAN_13,
                    Html5QrcodeSupportedFormats.EAN_8,
                    Html5QrcodeSupportedFormats.UPC_A,
                    Html5QrcodeSupportedFormats.UPC_E,
                    Html5QrcodeSupportedFormats.CODE_39,
                    Html5QrcodeSupportedFormats.QR_CODE,
                ],
                verbose: false,
            });

            webcamScannerRef.current = scanner;

            await scanner.start(
                { facingMode: 'user' },
                {
                    fps: 15,
                    qrbox: { width: 280, height: 160 },
                    aspectRatio: 1.0,
                },
                (decodedText) => {
                    const sku = decodedText.trim();
                    setScannedResult(sku);
                    scanner.stop().catch(() => {});
                    setTimeout(() => {
                        onScanSuccess(sku);
                        onClose();
                    }, 1000);
                },
                () => {}
            );
        } catch (err: any) {
            console.error('Error starting webcam:', err);
            setWebcamError('No se pudo acceder a la cámara web. Verifica los permisos de tu navegador.');
        }
    };

    // Al abrir el modal
    useEffect(() => {
        if (isOpen) {
            setScannedResult(null);
            if (mode === 'phone') {
                initPhoneBridge();
            } else {
                startWebcam();
            }
        } else {
            if (pollingIntervalRef.current) clearInterval(pollingIntervalRef.current);
            if (webcamScannerRef.current) webcamScannerRef.current.stop().catch(() => {});
        }
    }, [isOpen, mode]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
            <div className="bg-white dark:bg-gray-900 rounded-3xl shadow-2xl border border-gray-100 dark:border-gray-800 max-w-lg w-full overflow-hidden transition-all">
                {/* Header */}
                <div className="flex items-center justify-between p-5 border-b border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/40">
                    <div className="flex items-center gap-2.5">
                        <div className="w-10 h-10 rounded-2xl bg-blue-50 dark:bg-blue-900/40 text-[#060357] dark:text-blue-400 flex items-center justify-center font-bold shadow-sm">
                            <Camera className="w-5 h-5" />
                        </div>
                        <div>
                            <h3 className="font-black text-gray-900 dark:text-white text-base">
                                Escanear Código de Barras (SKU)
                            </h3>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                Captura el número de parte sin escribir a mano
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-400 hover:text-gray-700 dark:hover:text-white flex items-center justify-center transition"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>

                {/* Tabs Selector */}
                <div className="p-4 bg-gray-50 dark:bg-gray-800/20 border-b border-gray-100 dark:border-gray-800">
                    <div className="flex p-1 bg-gray-200/80 dark:bg-gray-800 rounded-2xl">
                        <button
                            type="button"
                            onClick={() => setMode('phone')}
                            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 ${
                                mode === 'phone'
                                    ? 'bg-white dark:bg-gray-700 text-[#060357] dark:text-white shadow-sm'
                                    : 'text-gray-500 hover:text-gray-800 dark:text-gray-400'
                            }`}
                        >
                            <Smartphone className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                            Usar Celular (Recomendado)
                        </button>
                        <button
                            type="button"
                            onClick={() => setMode('webcam')}
                            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 ${
                                mode === 'webcam'
                                    ? 'bg-white dark:bg-gray-700 text-[#060357] dark:text-white shadow-sm'
                                    : 'text-gray-500 hover:text-gray-800 dark:text-gray-400'
                            }`}
                        >
                            <Camera className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                            Cámara de la Laptop
                        </button>
                    </div>
                </div>

                {/* Body Content */}
                <div className="p-6 text-center">
                    {scannedResult ? (
                        <div className="py-8 flex flex-col items-center justify-center animate-fade-in">
                            <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-3">
                                <CheckCircle2 className="w-10 h-10" />
                            </div>
                            <h4 className="text-lg font-black text-gray-900 dark:text-white mb-1">
                                ¡Código Detectado!
                            </h4>
                            <div className="bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 font-mono font-black text-lg px-4 py-2 rounded-xl border border-emerald-200 dark:border-emerald-800 my-2">
                                {scannedResult}
                            </div>
                            <p className="text-xs text-gray-500">Insertando en el formulario...</p>
                        </div>
                    ) : mode === 'phone' ? (
                        <div className="flex flex-col items-center">
                            {isLoadingSession ? (
                                <div className="py-12 flex flex-col items-center justify-center">
                                    <Loader2 className="w-8 h-8 text-blue-600 animate-spin mb-2" />
                                    <p className="text-xs text-gray-500">Generando enlace seguro...</p>
                                </div>
                            ) : qrDataUrl ? (
                                <div className="flex flex-col items-center">
                                    <div className="p-3 bg-white rounded-3xl border-2 border-blue-100 dark:border-gray-700 shadow-md mb-4 inline-block">
                                        <img
                                            src={qrDataUrl}
                                            alt="Escanear con celular"
                                            className="w-48 h-48 rounded-xl"
                                        />
                                    </div>

                                    <div className="space-y-1.5 max-w-sm">
                                        <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-gray-800 dark:text-white">
                                            <span className="w-5 h-5 rounded-full bg-blue-100 dark:bg-blue-900/50 text-[#060357] dark:text-blue-300 flex items-center justify-center text-[10px]">
                                                1
                                            </span>
                                            Abre la cámara de tu celular y apunta al código QR
                                        </div>
                                        <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-gray-800 dark:text-white">
                                            <span className="w-5 h-5 rounded-full bg-blue-100 dark:bg-blue-900/50 text-[#060357] dark:text-blue-300 flex items-center justify-center text-[10px]">
                                                2
                                            </span>
                                            Apunta al código de barras de la caja
                                        </div>
                                    </div>

                                    <div className="mt-4 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900 text-blue-700 dark:text-blue-300 text-[11px] font-medium">
                                        <span className="relative flex h-2 w-2">
                                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                                            <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-600"></span>
                                        </span>
                                        Esperando escaneo desde tu teléfono...
                                    </div>
                                </div>
                            ) : null}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center">
                            <div className="relative w-full aspect-square max-w-[280px] rounded-2xl overflow-hidden bg-black border border-gray-200 dark:border-gray-700 shadow-inner">
                                <div id="webcam-modal-reader" className="w-full h-full object-cover"></div>
                                <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center p-4">
                                    <div className="w-full h-28 border-2 border-dashed border-blue-400 rounded-xl"></div>
                                </div>
                            </div>

                            {webcamError && (
                                <p className="mt-3 text-xs text-red-500 max-w-xs">{webcamError}</p>
                            )}

                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-3">
                                Muestra la caja de la refacción frente a la cámara web
                            </p>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="p-4 bg-gray-50 dark:bg-gray-800/40 border-t border-gray-100 dark:border-gray-800 flex justify-between items-center text-xs">
                    <span className="text-gray-400">
                        Soporta: EAN-13, CODE-128, UPC y QR
                    </span>
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-4 py-2 rounded-xl bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 font-bold text-gray-700 dark:text-gray-200 transition"
                    >
                        Cerrar
                    </button>
                </div>
            </div>
        </div>
    );
}
