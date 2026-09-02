import React, { useState, useEffect } from 'react';
import { Plus, X, Trash2, Globe, Sparkles, Check } from 'lucide-react';

interface CompatibilityItem {
    marca: string;
    modelo: string;
    version?: string;
    anios: string[];
}

interface Props {
    value: CompatibilityItem[] | any[];
    onChange: (items: CompatibilityItem[]) => void;
}

interface ApiItem {
    id: number;
    name: string;
}

export default function CompatibilityInput({ value, onChange }: Props) {
    const items = Array.isArray(value) ? value : [];

    const [marca, setMarca] = useState('Ford');
    const [modelo, setModelo] = useState('');
    const [version, setVersion] = useState('');
    const [yearStart, setYearStart] = useState('');
    const [yearEnd, setYearEnd] = useState('');
    const [error, setError] = useState<string | null>(null);

    // API Data States
    const [brandsList, setBrandsList] = useState<ApiItem[]>([]);
    const [modelsList, setModelsList] = useState<ApiItem[]>([]);
    const [versionsList, setVersionsList] = useState<ApiItem[]>([]);

    const isUniversal = items.some(
        (it) => it.marca === 'Universal' || it.modelo === 'Todos los Vehículos'
    );

    // Load Brands on Mount
    useEffect(() => {
        fetch('/api/vehicles/brands')
            .then((res) => res.json())
            .then((data) => {
                if (Array.isArray(data) && data.length > 0) {
                    setBrandsList(data);
                } else {
                    // Fallback multimarca común si la API tarda
                    setBrandsList([
                        { id: 1, name: 'Ford' },
                        { id: 2, name: 'Chevrolet' },
                        { id: 3, name: 'Nissan' },
                        { id: 4, name: 'Volkswagen' },
                        { id: 5, name: 'Toyota' },
                        { id: 6, name: 'Honda' },
                        { id: 7, name: 'Mazda' },
                        { id: 8, name: 'Hyundai' },
                        { id: 9, name: 'Kia' },
                    ]);
                }
            })
            .catch(() => {
                setBrandsList([
                    { id: 1, name: 'Ford' },
                    { id: 2, name: 'Chevrolet' },
                    { id: 3, name: 'Nissan' },
                    { id: 4, name: 'Volkswagen' },
                    { id: 5, name: 'Toyota' },
                    { id: 6, name: 'Honda' },
                ]);
            });
    }, []);

    // Fetch models when Brand changes
    useEffect(() => {
        setModelsList([]);
        if (marca && marca !== 'Universal') {
            const brandObj = brandsList.find((b) => b.name === marca);
            if (brandObj) {
                fetch(`/api/vehicles/models/${brandObj.id}`)
                    .then((res) => res.json())
                    .then((data) => setModelsList(data))
                    .catch((e) => console.error(e));
            }
        }
    }, [marca, brandsList]);

    // Fetch versions when Model changes
    useEffect(() => {
        setVersionsList([]);
        if (modelo) {
            const modelObj = modelsList.find((m) => m.name === modelo);
            if (modelObj) {
                fetch(`/api/vehicles/versions/${modelObj.id}`)
                    .then((res) => res.json())
                    .then((data) => setVersionsList(data))
                    .catch((e) => console.error(e));
            }
        }
    }, [modelo, modelsList]);

    const setYearPreset = (start: number, end: number) => {
        setYearStart(String(start));
        setYearEnd(String(end));
    };

    const toggleUniversal = () => {
        if (isUniversal) {
            // Quitar universal
            onChange(items.filter((it) => it.marca !== 'Universal'));
        } else {
            // Asignar universal
            const currentYear = new Date().getFullYear();
            const universalItem: CompatibilityItem = {
                marca: 'Universal',
                modelo: 'Todos los Vehículos',
                version: 'Todas las Versiones / Motores',
                anios: ['2000', String(currentYear + 2)],
            };
            onChange([universalItem]);
        }
    };

    const handleAdd = () => {
        if (!modelo.trim()) {
            setError('El modelo es obligatorio');
            return;
        }

        if (!yearStart || !yearEnd) {
            setError('Define un rango de años (Inicio y Fin)');
            return;
        }

        const start = parseInt(yearStart);
        const end = parseInt(yearEnd);

        if (isNaN(start) || isNaN(end) || start > end) {
            setError('Rango de años inválido');
            return;
        }

        const years: string[] = [];
        for (let y = start; y <= end; y++) {
            years.push(String(y));
        }

        const newItem: CompatibilityItem = {
            marca,
            modelo: modelo.trim(),
            version: version.trim() || undefined,
            anios: years,
        };

        // Si ya era universal, lo reemplazamos por el item específico
        const cleanItems = items.filter((it) => it.marca !== 'Universal');
        onChange([...cleanItems, newItem]);

        setModelo('');
        setVersion('');
        setYearStart('');
        setYearEnd('');
        setError(null);
    };

    const handleRemove = (index: number) => {
        const newItems = [...items];
        newItems.splice(index, 1);
        onChange(newItems);
    };

    return (
        <div className="space-y-4 border border-gray-200 dark:border-gray-700 rounded-2xl p-4 bg-gray-50/70 dark:bg-gray-800/50">
            {/* Header con botón Universal */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-gray-200 dark:border-gray-700">
                <div>
                    <h4 className="font-bold text-gray-800 dark:text-gray-100 text-sm flex items-center gap-1.5">
                        Vehículos Compatibles
                        <span className="text-[11px] font-normal text-gray-500 dark:text-gray-400">
                            (Multimarca y Universal)
                        </span>
                    </h4>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                        Asigna los autos compatibles para que los clientes encuentren la pieza en su búsqueda.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={toggleUniversal}
                    className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold transition shadow-sm ${
                        isUniversal
                            ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                            : 'bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 hover:text-emerald-700 dark:hover:text-emerald-300'
                    }`}
                >
                    <Globe className="w-3.5 h-3.5" />
                    {isUniversal ? '✓ Producto Universal (Activo)' : '🌐 Marcar como Universal (Aceites/Líquidos)'}
                </button>
            </div>

            {/* Selector Manual y Rápido */}
            {!isUniversal && (
                <div className="bg-white dark:bg-gray-800 p-3.5 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3 items-end">
                        {/* Marca */}
                        <div>
                            <label className="block text-[11px] font-bold text-gray-500 dark:text-gray-400 mb-1 uppercase tracking-wider">
                                Marca
                            </label>
                            <select
                                value={marca}
                                onChange={(e) => {
                                    setMarca(e.target.value);
                                    setModelo('');
                                    setVersion('');
                                }}
                                className="w-full text-xs border-gray-300 dark:border-gray-600 rounded-xl focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white py-2"
                            >
                                <option value="">Selecciona Marca</option>
                                {brandsList.map((b) => (
                                    <option key={b.id} value={b.name}>
                                        {b.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Modelo */}
                        <div>
                            <label className="block text-[11px] font-bold text-gray-500 dark:text-gray-400 mb-1 uppercase tracking-wider">
                                Modelo
                            </label>
                            {modelsList.length > 0 ? (
                                <select
                                    value={modelo}
                                    onChange={(e) => {
                                        setModelo(e.target.value);
                                        setVersion('');
                                    }}
                                    className="w-full text-xs border-gray-300 dark:border-gray-600 rounded-xl focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white py-2"
                                >
                                    <option value="">Selecciona Modelo</option>
                                    {modelsList.map((m) => (
                                        <option key={m.id} value={m.name}>
                                            {m.name}
                                        </option>
                                    ))}
                                </select>
                            ) : (
                                <input
                                    type="text"
                                    value={modelo}
                                    onChange={(e) => setModelo(e.target.value)}
                                    placeholder={marca ? `Ej. ${marca === 'Ford' ? 'Lobo / Ranger' : 'Versa / Aveo'}` : 'Selecciona marca primero'}
                                    className="w-full text-xs border-gray-300 dark:border-gray-600 rounded-xl focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white py-2"
                                    disabled={!marca}
                                />
                            )}
                        </div>

                        {/* Versión */}
                        <div>
                            <label className="block text-[11px] font-bold text-gray-500 dark:text-gray-400 mb-1 uppercase tracking-wider">
                                Versión / Motor
                            </label>
                            <select
                                value={version}
                                onChange={(e) => setVersion(e.target.value)}
                                className="w-full text-xs border-gray-300 dark:border-gray-600 rounded-xl focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white py-2"
                                disabled={!modelo || versionsList.length === 0}
                            >
                                <option value="">
                                    {versionsList.length > 0 ? 'Cualquiera / Todas' : 'Todas las versiones'}
                                </option>
                                {versionsList.map((v) => (
                                    <option key={v.id} value={v.name}>
                                        {v.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Rango de Años */}
                        <div>
                            <label className="block text-[11px] font-bold text-gray-500 dark:text-gray-400 mb-1 uppercase tracking-wider">
                                Rango de Años
                            </label>
                            <div className="flex items-center gap-1">
                                <select
                                    value={yearStart}
                                    onChange={(e) => setYearStart(e.target.value)}
                                    className="w-1/2 text-xs border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white py-1.5 px-1"
                                >
                                    <option value="">Desde</option>
                                    {Array.from({ length: 30 }, (_, i) => new Date().getFullYear() + 1 - i).map((year) => (
                                        <option key={year} value={year}>
                                            {year}
                                        </option>
                                    ))}
                                </select>
                                <span className="text-gray-400 text-xs">-</span>
                                <select
                                    value={yearEnd}
                                    onChange={(e) => setYearEnd(e.target.value)}
                                    className="w-1/2 text-xs border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white py-1.5 px-1"
                                >
                                    <option value="">Hasta</option>
                                    {Array.from({ length: 30 }, (_, i) => new Date().getFullYear() + 1 - i).map((year) => (
                                        <option key={year} value={year}>
                                            {year}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {/* Botón Agregar */}
                        <div>
                            <button
                                type="button"
                                onClick={handleAdd}
                                className="w-full py-2 bg-[#060357] hover:bg-[#0a0449] dark:bg-blue-600 dark:hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-1 shadow-sm"
                            >
                                <Plus size={15} /> Agregar Auto
                            </button>
                        </div>
                    </div>

                    {/* Atajos Rápidos de Años */}
                    <div className="flex items-center gap-1.5 pt-1 text-[11px] text-gray-500 dark:text-gray-400">
                        <span className="font-semibold text-gray-600 dark:text-gray-300">Años rápidos:</span>
                        <button
                            type="button"
                            onClick={() => setYearPreset(2020, new Date().getFullYear() + 1)}
                            className="px-2 py-0.5 rounded bg-gray-100 dark:bg-gray-700 hover:bg-blue-50 dark:hover:bg-blue-900/40 text-gray-700 dark:text-gray-300 hover:text-blue-600"
                        >
                            2020 - Actual
                        </button>
                        <button
                            type="button"
                            onClick={() => setYearPreset(2015, 2024)}
                            className="px-2 py-0.5 rounded bg-gray-100 dark:bg-gray-700 hover:bg-blue-50 dark:hover:bg-blue-900/40 text-gray-700 dark:text-gray-300 hover:text-blue-600"
                        >
                            2015 - 2024
                        </button>
                        <button
                            type="button"
                            onClick={() => setYearPreset(2010, 2020)}
                            className="px-2 py-0.5 rounded bg-gray-100 dark:bg-gray-700 hover:bg-blue-50 dark:hover:bg-blue-900/40 text-gray-700 dark:text-gray-300 hover:text-blue-600"
                        >
                            2010 - 2020
                        </button>
                    </div>
                </div>
            )}

            {error && <p className="text-xs text-red-600 dark:text-red-400 font-semibold">{error}</p>}

            {/* Lista de Compatibilidades Registradas */}
            {items.length > 0 ? (
                <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden transition-colors shadow-sm">
                    <table className="w-full text-xs text-left">
                        <thead className="bg-gray-100 dark:bg-gray-700/60 text-gray-600 dark:text-gray-200 font-bold border-b border-gray-200 dark:border-gray-600">
                            <tr>
                                <th className="px-3.5 py-2">Vehículo</th>
                                <th className="px-3.5 py-2">Versión / Motor</th>
                                <th className="px-3.5 py-2">Años Compatibles</th>
                                <th className="px-3.5 py-2 w-10 text-right"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                            {items.map((item: any, idx: number) => {
                                const isItemUniversal = item.marca === 'Universal';
                                const label = typeof item === 'string' ? item : `${item.marca || ''} ${item.modelo || ''}`.trim();
                                const versionLabel = item.version || 'Todas';
                                const yearsDisplay = isItemUniversal
                                    ? 'Universal (Cualquier Año)'
                                    : Array.isArray(item.anios)
                                    ? item.anios.length > 3
                                        ? `${Math.min(...item.anios)} - ${Math.max(...item.anios)}`
                                        : item.anios.join(', ')
                                    : 'Todos';

                                return (
                                    <tr key={idx} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                                        <td className="px-3.5 py-2.5 font-bold text-gray-800 dark:text-white flex items-center gap-1.5">
                                            {isItemUniversal && <Globe className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />}
                                            {label}
                                        </td>
                                        <td className="px-3.5 py-2.5 text-gray-600 dark:text-gray-300 italic">{versionLabel}</td>
                                        <td className="px-3.5 py-2.5 text-gray-600 dark:text-gray-300 font-medium">{yearsDisplay}</td>
                                        <td className="px-3.5 py-2.5 text-right">
                                            <button
                                                type="button"
                                                onClick={() => handleRemove(idx)}
                                                className="text-gray-400 hover:text-red-500 transition p-1"
                                                aria-label="Eliminar"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            ) : (
                <div className="p-4 bg-white dark:bg-gray-800 border border-dashed border-gray-300 dark:border-gray-700 rounded-xl text-center">
                    <p className="text-xs text-gray-400 italic">No se han asignado vehículos compatibles todavía.</p>
                </div>
            )}
        </div>
    );
}
