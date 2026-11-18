import React, { useState, useEffect, useRef } from 'react';
import { Head } from '@inertiajs/react';
import { Html5Qrcode, Html5QrcodeSupportedFormats } from 'html5-qrcode';
import { Camera, CheckCircle2, RefreshCw, Smartphone, Zap, ArrowLeft } from 'lucide-react';
import axios from 'axios';

interface Props {
    sessionId: string;
}

export default function MobileScannerBridge({ sessionId }: Props) {
    const [scannedSku, setScannedSku] = useState<string | null>(null);
    const [status, setStatus] = useState<'scanning' | 'sending' | 'success' | 'error'>('scanning');
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [scannerStarted, setScannerStarted] = useState(false);
    const scannerRef = useRef<Html5Qrcode | null>(null);

    const startScanner = async () => {
        try {
            setErrorMessage(null);
            setStatus('scanning');

            if (scannerRef.current) {
                try {
                    await scannerRef.current.stop();
                } catch (e) {
                    // Ignore if already stopped
                }
            }

            const html5QrCode = new Html5Qrcode('mobile-reader', {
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

            scannerRef.current = html5QrCode;

            const config = {
                fps: 15,
                qrbox: { width: 280, height: 160 },
                aspectRatio: 1.0,
            };

            await html5QrCode.start(
                { facingMode: 'environment' },
                config,
                (decodedText) => {
                    handleBarcodeDetected(decodedText);
                },
                () => {
                    // Ignore frame scan failures
                }
            );

            setScannerStarted(true);
        } catch (err: any) {
            console.error('Error starting mobile scanner:', err);
            setErrorMessage(
                'No se pudo acceder a la cámara. Por favor permite los permisos de cámara en tu navegador.'
            );
            setStatus('error');
        }
    };

    const handleBarcodeDetected = async (code: string) => {
        if (status === 'sending' || status === 'success') return;

        const cleanCode = code.trim();
        setScannedSku(cleanCode);
        setStatus('sending');

        // Play feedback sound and vibration
        if ('vibrate' in navigator) {
            navigator.vibrate([100, 50, 100]);
        }

        try {
            if (scannerRef.current) {
                await scannerRef.current.pause(true);
            }

            await axios.post(`/api/scanner-bridge/${sessionId}/push`, {
                sku: cleanCode,
            });

            setStatus('success');
        } catch (err: any) {
            console.error('Error sending scanned barcode:', err);
            setErrorMessage('Error al enviar el código a la computadora. Reintenta.');
            setStatus('error');
        }
    };

    const resetScan = async () => {
        setScannedSku(null);
        setStatus('scanning');
        if (scannerRef.current) {
            try {
                scannerRef.current.resume();
            } catch (e) {
                startScanner();
            }
        } else {
            startScanner();
        }
    };

    useEffect(() => {
        startScanner();
        return () => {
            if (scannerRef.current) {
                scannerRef.current.stop().catch(() => {});
            }
        };
    }, [sessionId]);

    return (
        <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-between p-4 selection:bg-blue-600">
            <Head title="Lector Inalámbrico - Ford Zapata" />

            {/* Header */}
            <div className="w-full max-w-md pt-3 pb-2 text-center">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-950/80 border border-blue-800/60 text-blue-400 text-xs font-semibold uppercase tracking-wider mb-2">
                    <Smartphone className="w-3.5 h-3.5" />
                    Lector Móvil para PC
                </div>
                <h1 className="text-xl font-black text-white tracking-tight">
                    Escanear Código de Barras
                </h1>
                <p className="text-xs text-slate-400 mt-1">
                    Apunta con la cámara al código de la caja de la refacción
                </p>
            </div>

            {/* Scanner Container */}
            <div className="w-full max-w-md relative flex-1 flex flex-col items-center justify-center my-2">
                <div className="relative w-full aspect-square max-w-[340px] rounded-3xl overflow-hidden bg-black border-2 border-slate-800 shadow-2xl">
                    <div id="mobile-reader" className="w-full h-full object-cover"></div>

                    {/* Guía visual de escaneo */}
                    {status === 'scanning' && (
                        <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center p-6">
                            <div className="w-full h-36 border-2 border-dashed border-blue-400/70 rounded-2xl relative">
                                <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-blue-400 to-transparent animate-pulse shadow-[0_0_12px_rgba(96,165,250,0.8)]"></div>
                            </div>
                            <span className="text-[11px] font-semibold text-blue-300 mt-3 bg-slate-950/80 px-3 py-1 rounded-full backdrop-blur-sm border border-blue-900/50">
                                Centra el código de barras aquí
                            </span>
                        </div>
                    )}

                    {/* Overlay de éxito */}
                    {status === 'success' && (
                        <div className="absolute inset-0 bg-emerald-950/90 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center animate-fade-in">
                            <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mb-3">
                                <CheckCircle2 className="w-10 h-10" />
                            </div>
                            <h3 className="text-lg font-bold text-white mb-1">
                                ¡Código Transferido!
                            </h3>
                            <div className="bg-slate-900/80 px-4 py-2 rounded-xl border border-emerald-500/30 text-emerald-300 font-mono text-base font-black my-2">
                                {scannedSku}
                            </div>
                            <p className="text-xs text-emerald-200/80 mt-1 max-w-xs">
                                Ya apareció en la pantalla de tu computadora automáticamente.
                            </p>
                        </div>
                    )}
                </div>

                {errorMessage && (
                    <div className="mt-3 p-3 bg-red-950/80 border border-red-800 text-red-300 text-xs rounded-xl text-center max-w-xs">
                        {errorMessage}
                    </div>
                )}
            </div>

            {/* Bottom Actions */}
            <div className="w-full max-w-md pb-4 pt-2 flex flex-col gap-2">
                {status === 'success' ? (
                    <button
                        onClick={resetScan}
                        className="w-full py-3.5 bg-[#DF0A22] hover:bg-[#C0091D] active:scale-[0.98] text-white font-bold rounded-2xl shadow-lg transition flex items-center justify-center gap-2 text-sm"
                    >
                        <RefreshCw className="w-4 h-4" />
                        Escanear otra refacción
                    </button>
                ) : (
                    <button
                        onClick={startScanner}
                        className="w-full py-3 bg-slate-900 hover:bg-slate-800 active:scale-[0.98] text-slate-300 font-medium rounded-2xl border border-slate-800 text-xs flex items-center justify-center gap-2"
                    >
                        <RefreshCw className="w-3.5 h-3.5" />
                        Reenfocar Cámara
                    </button>
                )}

                <div className="text-center text-[10px] text-slate-500">
                    Sesión activa: <span className="font-mono text-slate-400">{sessionId}</span>
                </div>
            </div>
        </div>
    );
}
