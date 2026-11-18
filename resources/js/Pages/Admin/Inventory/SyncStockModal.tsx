import React, { useState, useRef } from 'react';
import { 
    X, 
    UploadCloud, 
    RefreshCw, 
    CheckCircle2, 
    AlertCircle, 
    FileSpreadsheet, 
    Package, 
    Clock, 
    Check, 
    Loader2,
    Database,
    Boxes
} from 'lucide-react';
import axios from 'axios';

interface TopProduct {
    sku: string;
    nombre: string;
    marca: string;
    stock: number;
}

interface SyncStats {
    total_file_rows?: number;
    unique_materials?: number;
    total_products?: number;
    with_stock?: number;
    zero_stock?: number;
    total_units?: number;
    duration_seconds?: number;
    top_products?: TopProduct[];
    synced_at?: string;
    synced_at_formatted?: string;
    server_file_exists?: boolean;
}

interface SyncStockModalProps {
    isOpen: boolean;
    onClose: () => void;
    lastSyncInfo?: SyncStats | null;
    onSuccess: (stats: SyncStats) => void;
}

export default function SyncStockModal({ isOpen, onClose, lastSyncInfo, onSuccess }: SyncStockModalProps) {
    const [file, setFile] = useState<File | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [resultStats, setResultStats] = useState<SyncStats | null>(null);
    const fileInputRef = useRef<HTMLInputElement | null>(null);

    if (!isOpen) return null;

    const handleFileSelect = (selectedFile: File) => {
        setErrorMessage(null);
        setResultStats(null);
        setFile(selectedFile);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            handleFileSelect(e.dataTransfer.files[0]);
        }
    };

    const handleExecuteSync = async (useServerFile = false) => {
        setIsLoading(true);
        setErrorMessage(null);
        setResultStats(null);

        try {
            const formData = new FormData();
            if (!useServerFile && file) {
                formData.append('file', file);
            }

            const response = await axios.post('/admin/inventory/sync-stock', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    'Accept': 'application/json',
                },
                timeout: 300000, // 5 minutos para archivos muy pesados
            });

            if (response.data && response.data.success) {
                setResultStats(response.data.stats);
                onSuccess(response.data.stats);
            } else {
                setErrorMessage(response.data.message || 'Error desconocido al sincronizar el stock.');
            }
        } catch (error: any) {
            console.error('Error al sincronizar stock:', error);
            const msg = error.response?.data?.message || error.message || 'Error de conexión al procesar el archivo.';
            setErrorMessage(msg);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-100 dark:border-gray-700 w-full max-w-2xl overflow-hidden transform transition-all animate-in fade-in zoom-in-95 duration-200">
                
                {/* Header */}
                <div className="px-6 py-5 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between bg-gradient-to-r from-blue-900 to-indigo-900 text-white">
                    <div className="flex items-center gap-3">
                        <div className="p-2.5 bg-white/10 rounded-xl backdrop-blur-md">
                            <Boxes className="w-6 h-6 text-blue-200" />
                        </div>
                        <div>
                            <h3 className="text-lg font-bold">Actualizar Stock Diario</h3>
                            <p className="text-xs text-blue-200">Sincroniza existencias físicas desde el reporte de SAP (Inventario_diario.xls)</p>
                        </div>
                    </div>
                    {!isLoading && (
                        <button 
                            type="button" 
                            onClick={onClose}
                            className="text-white/80 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition-colors"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    )}
                </div>

                <div className="p-6 space-y-6">

                    {/* Banner de estado actual */}
                    {!resultStats && lastSyncInfo && (
                        <div className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-4 border border-gray-200 dark:border-gray-600 grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                            <div>
                                <span className="text-[11px] font-medium text-gray-500 dark:text-gray-400 block uppercase tracking-wider">Productos en Tienda</span>
                                <span className="text-lg font-extrabold text-gray-800 dark:text-white">
                                    {(lastSyncInfo.total_products ?? 0).toLocaleString()}
                                </span>
                            </div>
                            <div>
                                <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400 block uppercase tracking-wider">Con Stock ({'>'}0)</span>
                                <span className="text-lg font-extrabold text-emerald-600 dark:text-emerald-400">
                                    {(lastSyncInfo.with_stock ?? 0).toLocaleString()}
                                </span>
                            </div>
                            <div>
                                <span className="text-[11px] font-medium text-gray-500 dark:text-gray-400 block uppercase tracking-wider">Unidades Físicas</span>
                                <span className="text-lg font-extrabold text-blue-600 dark:text-blue-400">
                                    {(lastSyncInfo.total_units ?? 0).toLocaleString()}
                                </span>
                            </div>
                            <div>
                                <span className="text-[11px] font-medium text-gray-500 dark:text-gray-400 block uppercase tracking-wider">Último Sincronizado</span>
                                <span className="text-xs font-semibold text-gray-700 dark:text-gray-300 block truncate mt-1">
                                    {lastSyncInfo.synced_at_formatted || 'Previamente'}
                                </span>
                            </div>
                        </div>
                    )}

                    {/* Mensaje de Error */}
                    {errorMessage && (
                        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4 flex items-start gap-3">
                            <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
                            <div className="text-sm text-red-700 dark:text-red-300">
                                <p className="font-semibold">Ocurrió un error:</p>
                                <p className="mt-0.5">{errorMessage}</p>
                            </div>
                        </div>
                    )}

                    {/* Estado: Éxito con Reporte */}
                    {resultStats && (
                        <div className="space-y-4">
                            <div className="bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 rounded-xl p-4 flex items-center gap-3">
                                <CheckCircle2 className="w-6 h-6 text-emerald-600 dark:text-emerald-400 shrink-0" />
                                <div>
                                    <h4 className="font-bold text-emerald-800 dark:text-emerald-300">¡Inventario sincronizado con éxito!</h4>
                                    <p className="text-xs text-emerald-700 dark:text-emerald-400">
                                        Se procesaron {(resultStats.total_file_rows ?? 0).toLocaleString()} filas del reporte en {resultStats.duration_seconds} segundos.
                                    </p>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                <div className="bg-gray-50 dark:bg-gray-700/50 p-3 rounded-xl border border-gray-100 dark:border-gray-600 text-center">
                                    <span className="text-xs text-gray-500 dark:text-gray-400 block">Sincronizados</span>
                                    <span className="text-lg font-bold text-gray-800 dark:text-white">
                                        {(resultStats.total_products ?? 0).toLocaleString()}
                                    </span>
                                </div>
                                <div className="bg-emerald-50 dark:bg-emerald-900/20 p-3 rounded-xl border border-emerald-100 dark:border-emerald-800 text-center">
                                    <span className="text-xs text-emerald-600 dark:text-emerald-400 block font-medium">Disponibles</span>
                                    <span className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
                                        {(resultStats.with_stock ?? 0).toLocaleString()}
                                    </span>
                                </div>
                                <div className="bg-red-50 dark:bg-red-900/20 p-3 rounded-xl border border-red-100 dark:border-red-800 text-center">
                                    <span className="text-xs text-red-600 dark:text-red-400 block font-medium">Agotados (0)</span>
                                    <span className="text-lg font-bold text-red-600 dark:text-red-400">
                                        {(resultStats.zero_stock ?? 0).toLocaleString()}
                                    </span>
                                </div>
                                <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-xl border border-blue-100 dark:border-blue-800 text-center">
                                    <span className="text-xs text-blue-600 dark:text-blue-400 block font-medium">Unidades Físicas</span>
                                    <span className="text-lg font-bold text-blue-600 dark:text-blue-400">
                                        {(resultStats.total_units ?? 0).toLocaleString()}
                                    </span>
                                </div>
                            </div>

                            {/* Top productos */}
                            {resultStats.top_products && resultStats.top_products.length > 0 && (
                                <div className="mt-4 border border-gray-100 dark:border-gray-700 rounded-xl overflow-hidden">
                                    <div className="bg-gray-50 dark:bg-gray-700/70 px-4 py-2 text-xs font-semibold text-gray-600 dark:text-gray-300">
                                        Mayor disponibilidad en tienda:
                                    </div>
                                    <div className="divide-y divide-gray-100 dark:divide-gray-700">
                                        {resultStats.top_products.slice(0, 4).map((tp, idx) => (
                                            <div key={idx} className="px-4 py-2 flex items-center justify-between text-xs">
                                                <div className="truncate max-w-[320px]">
                                                    <span className="font-mono font-bold text-blue-700 dark:text-blue-400 mr-2">{tp.sku}</span>
                                                    <span className="text-gray-700 dark:text-gray-300">{tp.nombre}</span>
                                                </div>
                                                <span className="font-bold text-emerald-600 dark:text-emerald-400 shrink-0">
                                                    {tp.stock.toLocaleString()} u.
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <div className="pt-2 flex justify-end">
                                <button
                                    type="button"
                                    onClick={() => {
                                        onClose();
                                        window.location.reload();
                                    }}
                                    className="bg-[#DF0A22] hover:bg-[#C0091D] text-white px-5 py-2.5 rounded-xl font-medium text-sm transition-all shadow-md flex items-center gap-2"
                                >
                                    <Check className="w-4 h-4" />
                                    Entendido y Actualizar Lista
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Estado: Carga y Sincronización en Proceso */}
                    {isLoading && (
                        <div className="py-12 flex flex-col items-center justify-center text-center space-y-4">
                            <div className="relative">
                                <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-700 rounded-full animate-spin"></div>
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <RefreshCw className="w-6 h-6 text-blue-700 animate-pulse" />
                                </div>
                            </div>
                            <div>
                                <h4 className="text-base font-bold text-gray-800 dark:text-white">Procesando Inventario Diario...</h4>
                                <p className="text-xs text-gray-500 dark:text-gray-400 max-w-sm mt-1">
                                    Leyendo todas las sucursales, sumando existencias por SKU y actualizando la base de datos en tiempo real. Por favor no cierres esta ventana.
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Estado: Formulario de Subida y Sincronización */}
                    {!isLoading && !resultStats && (
                        <div className="space-y-5">
                            
                            {/* Zona Drag & Drop */}
                            <div>
                                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-2">
                                    1. Subir nuevo archivo de reporte (.xls, .xlsx, .tsv, .csv)
                                </label>
                                
                                <div
                                    onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                                    onDragLeave={() => setIsDragging(false)}
                                    onDrop={handleDrop}
                                    onClick={() => fileInputRef.current?.click()}
                                    className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all ${
                                        isDragging 
                                            ? 'border-blue-600 bg-blue-50/50 dark:bg-blue-900/20' 
                                            : file 
                                                ? 'border-emerald-500 bg-emerald-50/30 dark:bg-emerald-950/20' 
                                                : 'border-gray-300 dark:border-gray-600 hover:border-blue-500 hover:bg-gray-50 dark:hover:bg-gray-700/50'
                                    }`}
                                >
                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        accept=".xls,.xlsx,.tsv,.csv,.txt"
                                        className="hidden"
                                        onChange={(e) => {
                                            if (e.target.files && e.target.files.length > 0) {
                                                handleFileSelect(e.target.files[0]);
                                            }
                                        }}
                                    />

                                    {file ? (
                                        <div className="flex items-center justify-center gap-3">
                                            <div className="p-2.5 bg-emerald-100 dark:bg-emerald-900/40 rounded-xl text-emerald-600 dark:text-emerald-400">
                                                <FileSpreadsheet className="w-8 h-8" />
                                            </div>
                                            <div className="text-left">
                                                <p className="font-semibold text-sm text-gray-800 dark:text-white truncate max-w-xs">{file.name}</p>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">{(file.size / (1024 * 1024)).toFixed(2)} MB</p>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    setFile(null);
                                                }}
                                                className="ml-3 p-1 text-gray-400 hover:text-red-500 transition-colors"
                                                title="Quitar archivo"
                                            >
                                                <X className="w-4 h-4" />
                                            </button>
                                        </div>
                                    ) : (
                                        <div className="space-y-2">
                                            <div className="w-12 h-12 mx-auto bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-xl flex items-center justify-center">
                                                <UploadCloud className="w-6 h-6" />
                                            </div>
                                            <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                                Haz clic para seleccionar o arrastra el archivo aquí
                                            </p>
                                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                                Formato SAP: <span className="font-semibold text-gray-700 dark:text-gray-300">Inventario_diario.xls</span> (máx. 128 MB)
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Botón de Sincronizar archivo subido */}
                            {file && (
                                <button
                                    type="button"
                                    onClick={() => handleExecuteSync(false)}
                                    className="w-full bg-[#DF0A22] hover:bg-[#C0091D] text-white py-3 rounded-xl font-bold text-sm transition-all shadow-md flex items-center justify-center gap-2"
                                >
                                    <RefreshCw className="w-4 h-4" />
                                    Sincronizar archivo seleccionado ({file.name})
                                </button>
                            )}

                            {/* Separador u opción B: Si existe archivo en el servidor */}
                            {lastSyncInfo?.server_file_exists && (
                                <div className="pt-2 border-t border-gray-100 dark:border-gray-700">
                                    <div className="flex items-center justify-between p-3.5 bg-blue-50/50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800/60 rounded-xl">
                                        <div className="flex items-center gap-3">
                                            <Database className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                                            <div>
                                                <p className="text-xs font-semibold text-blue-900 dark:text-blue-200">
                                                    Existe archivo guardado en el servidor
                                                </p>
                                                <p className="text-[11px] text-blue-700 dark:text-blue-300">
                                                    Archivo: <code className="bg-white/60 dark:bg-black/30 px-1 py-0.5 rounded">Inventario_diario.xls</code>
                                                </p>
                                            </div>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => handleExecuteSync(true)}
                                            className="bg-white dark:bg-gray-800 hover:bg-blue-50 dark:hover:bg-gray-700 text-blue-700 dark:text-blue-300 border border-blue-300 dark:border-blue-700 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all shadow-sm flex items-center gap-1.5 shrink-0"
                                        >
                                            <RefreshCw className="w-3.5 h-3.5" />
                                            Sincronizar ahora
                                        </button>
                                    </div>
                                </div>
                            )}

                            {/* Nota de ayuda */}
                            <div className="bg-gray-50 dark:bg-gray-700/30 rounded-xl p-3 text-[11px] text-gray-500 dark:text-gray-400 leading-relaxed">
                                💡 <span className="font-semibold text-gray-700 dark:text-gray-300">¿Cómo funciona?</span> El sistema lee las columnas <code>Material</code> y <code>Stock Almacen</code> del reporte de SAP, totaliza las unidades físicas de todas las sucursales por SKU y actualiza la tienda en segundos sin interrumpir las compras activas.
                            </div>

                        </div>
                    )}

                </div>

                {/* Footer si no hay resultado */}
                {!resultStats && (
                    <div className="px-6 py-3.5 bg-gray-50 dark:bg-gray-800/60 border-t border-gray-100 dark:border-gray-700 flex justify-end">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={isLoading}
                            className="px-4 py-2 text-sm text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-white transition-colors"
                        >
                            Cancelar
                        </button>
                    </div>
                )}

            </div>
        </div>
    );
}
