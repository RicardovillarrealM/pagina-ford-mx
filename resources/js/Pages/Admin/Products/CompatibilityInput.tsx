import React, { useState } from 'react';
import { Plus, X, Trash2 } from 'lucide-react';
import { vehicleData } from '@/Data/vehicleData';

interface CompatibilityItem {
    marca: string;
    modelo: string;
    anios: string[]; // Array of year strings
}

interface Props {
    value: CompatibilityItem[] | any[];
    onChange: (items: CompatibilityItem[]) => void;
}

export default function CompatibilityInput({ value, onChange }: Props) {
    // Ensure value is an array
    const items = Array.isArray(value) ? value : [];

    const [marca, setMarca] = useState('Ford');
    const [modelo, setModelo] = useState('');
    const [yearStart, setYearStart] = useState('');
    const [yearEnd, setYearEnd] = useState('');
    const [error, setError] = useState<string | null>(null);

    // Get sorted brands
    const brands = Object.keys(vehicleData).sort();

    // Derived models
    const models = marca && vehicleData[marca] ? vehicleData[marca].sort() : [];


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

        // Generate array of years
        const years: string[] = [];
        for (let y = start; y <= end; y++) {
            years.push(String(y));
        }

        const newItem: CompatibilityItem = {
            marca,
            modelo: modelo.trim(),
            anios: years
        };

        onChange([...items, newItem]);

        // Reset inputs
        setModelo('');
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
        <div className="space-y-4 border border-gray-200 rounded-lg p-4 bg-gray-50">
            <h4 className="font-semibold text-gray-700">Vehículos Compatibles</h4>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end bg-white p-3 rounded-md shadow-sm border border-gray-200">
                <div>
                    <label className="block text-xs font-semibold text-gray-500 mb-1">Marca</label>
                    <select
                        value={marca}
                        onChange={e => {
                            setMarca(e.target.value);
                            setModelo(''); // Reset model when brand changes
                        }}
                        className="w-full text-sm border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                    >
                        <option value="">Selecciona Marca</option>
                        {brands.map(b => (
                            <option key={b} value={b}>{b}</option>
                        ))}
                    </select>
                </div>
                <div>
                    <label className="block text-xs font-semibold text-gray-500 mb-1">Modelo</label>
                    {models.length > 0 ? (
                        <select
                            value={modelo}
                            onChange={e => setModelo(e.target.value)}
                            className="w-full text-sm border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                        >
                            <option value="">Selecciona Modelo</option>
                            {models.map(m => (
                                <option key={m} value={m}>{m}</option>
                            ))}
                        </select>
                    ) : (
                        <input
                            type="text"
                            value={modelo}
                            onChange={e => setModelo(e.target.value)}
                            placeholder={marca === 'Other' || marca === 'Universal' ? 'Opcional' : 'Ej. Fiesta'}
                            className="w-full text-sm border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                            disabled={!marca}
                        />
                    )}
                </div>
                <div className="flex gap-2">
                    <div className="flex-1">
                        <label className="block text-xs font-semibold text-gray-500 mb-1">Año Inicio</label>
                        <select
                            value={yearStart}
                            onChange={e => setYearStart(e.target.value)}
                            className="w-full text-sm border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                        >
                            <option value="">-</option>
                            {Array.from({ length: 47 }, (_, i) => new Date().getFullYear() + 1 - i).map(year => (
                                <option key={year} value={year}>{year}</option>
                            ))}
                        </select>
                    </div>
                    <div className="flex-1">
                        <label className="block text-xs font-semibold text-gray-500 mb-1">Año Fin</label>
                        <select
                            value={yearEnd}
                            onChange={e => setYearEnd(e.target.value)}
                            className="w-full text-sm border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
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
                <p className="text-xs text-red-600 pl-1">{error}</p>
            )}

            {/* List */}
            {items.length > 0 ? (
                <div className="bg-white border border-gray-200 rounded-md overflow-hidden">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-gray-100 text-gray-600 font-medium border-b border-gray-200">
                            <tr>
                                <th className="px-4 py-2">Vehículo</th>
                                <th className="px-4 py-2">Años Compatibles</th>
                                <th className="px-4 py-2 w-10"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {items.map((item: any, idx: number) => {
                                // Handle potential old string format or object format
                                const label = typeof item === 'string'
                                    ? item
                                    : `${item.marca || ''} ${item.modelo || ''}`.trim();

                                const yearsDisplay = Array.isArray(item.anios)
                                    ? (item.anios.length > 3
                                        ? `${Math.min(...item.anios)} - ${Math.max(...item.anios)}`
                                        : item.anios.join(', '))
                                    : 'Todos';

                                return (
                                    <tr key={idx} className="hover:bg-gray-50">
                                        <td className="px-4 py-2 font-medium text-gray-800">{label}</td>
                                        <td className="px-4 py-2 text-gray-600">{yearsDisplay}</td>
                                        <td className="px-4 py-2 text-right">
                                            <button
                                                type="button"
                                                onClick={() => handleRemove(idx)}
                                                className="text-gray-400 hover:text-red-500 transition"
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
                <p className="text-xs text-gray-500 italic text-center py-2">No se han asignado vehículos compatibles.</p>
            )}
        </div>
    );
}
