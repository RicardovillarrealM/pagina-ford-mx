import React, { useState, useEffect } from 'react';
import { Plus, X, Trash2 } from 'lucide-react';


interface CompatibilityItem {
    marca: string;
    modelo: string;
    version?: string; // New field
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
    // Ensure value is an array
    const items = Array.isArray(value) ? value : [];

    const [marca, setMarca] = useState('Ford');
    const [modelo, setModelo] = useState('');
    const [version, setVersion] = useState(''); // New state
    const [yearStart, setYearStart] = useState('');
    const [yearEnd, setYearEnd] = useState('');
    const [error, setError] = useState<string | null>(null);

    // API Data States
    const [brandsList, setBrandsList] = useState<ApiItem[]>([]);
    const [modelsList, setModelsList] = useState<ApiItem[]>([]);
    const [versionsList, setVersionsList] = useState<ApiItem[]>([]);

    // Load Brands on Mount
    useEffect(() => {
        fetch('/api/vehicles/brands')
            .then(res => res.json())
            .then(data => setBrandsList(data))
            .catch(err => console.error("Could not load brands", err));
    }, []);

    // Fetch models when Brand changes (and matches a known ID)
    useEffect(() => {
        setModelsList([]);
        if (marca) {
            const brandObj = brandsList.find(b => b.name === marca);
            if (brandObj) {
                fetch(`/api/vehicles/models/${brandObj.id}`)
                    .then(res => res.json())
                    .then(data => setModelsList(data))
                    .catch(e => console.error(e));
            }
        }
    }, [marca, brandsList]);

    // Fetch versions when Model changes
    useEffect(() => {
        setVersionsList([]);
        if (modelo) {
            const modelObj = modelsList.find(m => m.name === modelo);
            if (modelObj) {
                fetch(`/api/vehicles/versions/${modelObj.id}`)
                    .then(res => res.json())
                    .then(data => setVersionsList(data))
                    .catch(e => console.error(e));
            }
        }
    }, [modelo, modelsList]);

    const handleAdd = () => {
        if (!modelo.trim()) {
            setError('El modelo es obligatorio');
            return;
        }
        // Version is optional if list is empty, but if available user should ideally pick one?
        // Let's make it optional for flexibility.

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

        // Generate array of years
        const years: string[] = [];
        for (let y = start; y <= end; y++) {
            years.push(String(y));
        }

        const newItem: CompatibilityItem = {
            marca,
            modelo: modelo.trim(),
            version: version.trim() || undefined,
            anios: years
        };

        onChange([...items, newItem]);

        // Reset inputs
        // Keep brand, reset others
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
        <div className="space-y-4 border border-gray-200 dark:border-gray-700 rounded-lg p-4 bg-gray-50 dark:bg-gray-800/50">
            <h4 className="font-semibold text-gray-700 dark:text-gray-200">Vehículos Compatibles</h4>

            <div className="grid grid-cols-1 md:grid-cols-6 gap-4 items-end bg-white dark:bg-gray-800 p-3 rounded-md shadow-sm border border-gray-200 dark:border-gray-700">
                <div>
                    <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">Marca</label>
                    <select
                        value={marca}
                        onChange={e => {
                            setMarca(e.target.value);
                            setModelo('');
                            setVersion('');
                        }}
                        className="w-full text-sm border-gray-300 dark:border-gray-600 rounded-md focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white"
                    >
                        <option value="">Selecciona Marca</option>
                        {brandsList.map(b => (
                            <option key={b.id} value={b.name}>{b.name}</option>
                        ))}
                    </select>
                </div>
                <div>
                    <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">Modelo</label>
                    {modelsList.length > 0 ? (
                        <select
                            value={modelo}
                            onChange={e => {
                                setModelo(e.target.value);
                                setVersion('');
                            }}
                            className="w-full text-sm border-gray-300 dark:border-gray-600 rounded-md focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white"
                        >
                            <option value="">Selecciona Modelo</option>
                            {modelsList.map(m => (
                                <option key={m.id} value={m.name}>{m.name}</option>
                            ))}
                        </select>
                    ) : (
                        <input
                            type="text"
                            value={modelo}
                            onChange={e => setModelo(e.target.value)}
                            placeholder={marca === 'Other' ? 'Opcional' : 'Ej. Fiesta'}
                            className="w-full text-sm border-gray-300 dark:border-gray-600 rounded-md focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white dark:placeholder-gray-400"
                            disabled={!marca}
                        />
                    )}
                </div>
                <div>
                    <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">Versión/Motor</label>
                    <select
                        value={version}
                        onChange={e => setVersion(e.target.value)}
                        className="w-full text-sm border-gray-300 dark:border-gray-600 rounded-md focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white"
                        disabled={!modelo || versionsList.length === 0}
                    >
                        <option value="">{versionsList.length > 0 ? 'Cualquiera / Todas' : 'N/A'}</option>
                        {versionsList.map(v => (
                            <option key={v.id} value={v.name}>{v.name}</option>
                        ))}
                    </select>
                </div>
                <div className="flex gap-2 md:col-span-2">
                    <div className="flex-1">
                        <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">Año Inicio</label>
                        <select
                            value={yearStart}
                            onChange={e => setYearStart(e.target.value)}
                            className="w-full text-sm border-gray-300 dark:border-gray-600 rounded-md focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white"
                        >
                            <option value="">-</option>
                            {Array.from({ length: 47 }, (_, i) => new Date().getFullYear() + 1 - i).map(year => (
                                <option key={year} value={year}>{year}</option>
                            ))}
                        </select>
                    </div>
                    <div className="flex-1">
                        <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">Año Fin</label>
                        <select
                            value={yearEnd}
                            onChange={e => setYearEnd(e.target.value)}
                            className="w-full text-sm border-gray-300 dark:border-gray-600 rounded-md focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:text-white"
                        >
                            <option value="">-</option>
                            {Array.from({ length: 47 }, (_, i) => new Date().getFullYear() + 1 - i).map(year => (
                                <option key={year} value={year}>{year}</option>
                            ))}
                        </select>
                    </div>
                </div>
                <div>
                    <button
                        type="button"
                        onClick={handleAdd}
                        className="w-full flex items-center justify-center gap-1 bg-indigo-600 text-white px-3 py-2 rounded-md text-sm hover:bg-indigo-700 transition"
                    >
                        <Plus size={16} /> Agregar
                    </button>
                </div>
            </div>

            {error && (
                <p className="text-xs text-red-600 dark:text-red-400 pl-1">{error}</p>
            )}

            {/* List */}
            {items.length > 0 ? (
                <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md overflow-hidden transition-colors">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-200 font-medium border-b border-gray-200 dark:border-gray-600">
                            <tr>
                                <th className="px-4 py-2">Vehículo</th>
                                <th className="px-4 py-2">Versión/Motor</th>
                                <th className="px-4 py-2">Años Compatibles</th>
                                <th className="px-4 py-2 w-10"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                            {items.map((item: any, idx: number) => {
                                // Handle potential old string format or object format
                                const label = typeof item === 'string'
                                    ? item
                                    : `${item.marca || ''} ${item.modelo || ''}`.trim();

                                const versionLabel = item.version || 'Todas';

                                const yearsDisplay = Array.isArray(item.anios)
                                    ? (item.anios.length > 3
                                        ? `${Math.min(...item.anios)} - ${Math.max(...item.anios)}`
                                        : item.anios.join(', '))
                                    : 'Todos';

                                return (
                                    <tr key={idx} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                                        <td className="px-4 py-2 font-medium text-gray-800 dark:text-white">{label}</td>
                                        <td className="px-4 py-2 text-gray-600 dark:text-gray-300 italic">{versionLabel}</td>
                                        <td className="px-4 py-2 text-gray-600 dark:text-gray-300">{yearsDisplay}</td>
                                        <td className="px-4 py-2 text-right">
                                            <button
                                                type="button"
                                                onClick={() => handleRemove(idx)}
                                                className="text-gray-400 dark:text-gray-500 hover:text-red-500 dark:hover:text-red-400 transition"
                                                aria-label={`Eliminar compatibilidad para ${label}`}
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            ) : (
                <p className="text-xs text-gray-500 dark:text-gray-400 italic text-center py-2">No se han asignado vehículos compatibles.</p>
            )}
        </div>
    );
}
