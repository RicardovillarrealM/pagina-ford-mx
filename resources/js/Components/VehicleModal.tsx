import { useState, useEffect } from 'react';
import { useVehicle } from '@/Contexts/VehicleContext';
import { router } from '@inertiajs/react';

import { decodeVin } from '@/Services/VinService';

interface VehicleModalProps {
    isOpen: boolean;
    onClose: () => void;
}

interface VehicleFilterState {
    year: string;
    brand: string;
    model: string;
    version: string;
}

interface ApiItem {
    id: number;
    name: string;
}

export default function VehicleModal({ isOpen, onClose }: VehicleModalProps) {
    const { setVehicle, vehicle, savedVehicles, removeSavedVehicle } = useVehicle();
    const [view, setView] = useState<'add' | 'manage'>('add'); // 'add' or 'manage'
    const [isLoading, setIsLoading] = useState(false);
    const [filters, setFilters] = useState<VehicleFilterState>({
        year: '',
        brand: '',
        model: '',
        version: '',
    });

    // Validated VIN state (controlled input)
    const [vin, setVin] = useState('');
    const [openDropdown, setOpenDropdown] = useState<string | null>(null);

    // Search filters for long lists
    const [brandSearch, setBrandSearch] = useState('');
    const [modelSearch, setModelSearch] = useState('');

    // Loading states for dropdown data
    const [isLoadingBrands, setIsLoadingBrands] = useState(false);
    const [isLoadingModels, setIsLoadingModels] = useState(false);
    const [isLoadingVersions, setIsLoadingVersions] = useState(false);

    // API Data States
    const [brandsList, setBrandsList] = useState<ApiItem[]>([]);
    const [modelsList, setModelsList] = useState<ApiItem[]>([]);
    const [versionsList, setVersionsList] = useState<ApiItem[]>([]);

    // Load Brands on Mount (or when modal opens)
    useEffect(() => {
        if (isOpen && brandsList.length === 0) {
            setIsLoadingBrands(true);
            fetch('/api/vehicles/brands')
                .then(res => res.json())
                .then(data => {
                    // Sort brands alphabetically, but put FORD first
                    const sorted = [...(data || [])].sort((a, b) => {
                        if (a.name.toUpperCase() === 'FORD') return -1;
                        if (b.name.toUpperCase() === 'FORD') return 1;
                        return a.name.localeCompare(b.name);
                    });
                    setBrandsList(sorted);
                })
                .catch(err => console.error("Could not load brands", err))
                .finally(() => setIsLoadingBrands(false));
        }
    }, [isOpen]);

    // Swap view when modal opens/closes to reset
    useEffect(() => {
        if (!isOpen) {
            setView('add');
            setVin(''); // Reset VIN input on close
            setFilters({ year: '', brand: '', model: '', version: '' }); // Reset filters
            setOpenDropdown(null);
            setBrandSearch('');
            setModelSearch('');
        }
    }, [isOpen]);

    const toggleDropdown = (field: string) => {
        setOpenDropdown(prev => prev === field ? null : field);
    };

    const handleAddVehicle = async () => {
        setIsLoading(true);
        try {
            if (vin) {
                // VIN Logic
                const result = await decodeVin(vin);
                if (result.success && result.vehicle) {
                    setVehicle({
                        year: result.vehicle.year,
                        brand: result.vehicle.brand,
                        model: result.vehicle.model,
                        version: result.vehicle.version || 'Todas'
                    });
                    onClose();
                } else {
                    alert(result.error || 'No se pudo decodificar el VIN o vehículo no encontrado');
                }
            } else {
                // Dropdown Logic
                submitVehicle(filters.year, filters.brand, filters.model, filters.version || 'Todas');
            }
        } catch (error) {
            console.error(error);
            alert('Ocurrió un error al procesar el vehículo');
        } finally {
            setIsLoading(false);
        }
    };

    const handleShopWithoutVehicle = () => {
        setVehicle(null); // Clear vehicle context
        onClose();
    };

    // Dynamic Years: 1980 to Current Year + 1
    const currentYear = new Date().getFullYear();
    const years = Array.from({ length: currentYear - 1980 + 2 }, (_, i) => String(currentYear + 1 - i));

    const submitVehicle = (year: string, brand: string, model: string, version: string) => {
        if (year && brand && model) {
            setVehicle({
                year,
                brand,
                model,
                version: version || 'Todas'
            });
            onClose();
        }
    };

    const handleFilterChange = (field: keyof VehicleFilterState, value: string) => {
        let updatedYear = filters.year;
        let updatedBrand = filters.brand;
        let updatedModel = filters.model;

        setFilters((prev) => {
            const newState = { ...prev, [field]: value };
            updatedYear = newState.year;
            updatedBrand = newState.brand;
            updatedModel = newState.model;

            if (field === 'brand') {
                newState.model = '';
                newState.version = '';
                setModelsList([]);
                setVersionsList([]);
                setModelSearch('');

                // Fetch Models for this Brand
                const brandObj = brandsList.find(b => b.name === value);
                if (brandObj) {
                    setIsLoadingModels(true);
                    fetch(`/api/vehicles/models/${brandObj.id}`)
                        .then(res => res.json())
                        .then(data => setModelsList(data))
                        .catch(err => console.error("Could not load models", err))
                        .finally(() => setIsLoadingModels(false));
                }
            }

            if (field === 'model') {
                newState.version = '';
                setVersionsList([]);

                // Fetch Versions for this Model
                const modelObj = modelsList.find(m => m.name === value);
                if (modelObj) {
                    setIsLoadingVersions(true);
                    fetch(`/api/vehicles/versions/${modelObj.id}`)
                        .then(res => res.json())
                        .then(data => setVersionsList(data))
                        .catch(err => console.error("Could not load versions", err))
                        .finally(() => setIsLoadingVersions(false));
                }
            }

            return newState;
        });

        setOpenDropdown(null);

        // Auto-submit only if Version/Motor is selected and all required fields are filled
        if (field === 'version') {
            if (updatedYear && updatedBrand && updatedModel) {
                submitVehicle(updatedYear, updatedBrand, updatedModel, value);
            }
        }
    };

    const handleSelectSaved = (v: any) => {
        setVehicle(v);
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="relative w-full max-w-4xl bg-white rounded-lg shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b">
                    <h2 className="text-xl font-bold text-[#DF0A22]">
                        {view === 'add' ? '¿EN QUÉ ESTÁS TRABAJANDO HOY?' : 'MIS VEHÍCULOS GUARDADOS'}
                    </h2>
                    <button
                        onClick={onClose}
                        className="text-gray-500 hover:text-gray-700 p-1"
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                    </button>
                </div>

                {/* Body */}
                <div className="p-8 bg-[#F4F4F4] overflow-y-auto">

                    {view === 'add' ? (
                        <>
                            <p className="mb-4 text-sm text-gray-600">Agregue su vehículo para obtener un ajuste exacto.</p>

                            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                                {/* Year */}
                                <div className="relative">
                                    <div
                                        onClick={() => toggleDropdown('year')}
                                        className="bg-white border text-left px-4 py-3 rounded shadow-sm cursor-pointer flex justify-between items-center h-12"
                                    >
                                        <span className={filters.year ? "text-black" : "text-gray-400"}>
                                            {filters.year || "1 | Año"}
                                        </span>
                                        <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                                    </div>
                                    {openDropdown === 'year' && (
                                        <div className="absolute top-full left-0 right-0 mt-1 bg-white border rounded shadow-lg z-20 max-h-48 overflow-y-auto">
                                            {years.map(y => (
                                                <div key={y} onClick={() => handleFilterChange('year', y)} className="px-4 py-2 hover:bg-gray-100 cursor-pointer">{y}</div>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                {/* Brand */}
                                <div className="relative">
                                    <div
                                        onClick={() => toggleDropdown('brand')}
                                        className={`bg-white border text-left px-4 py-3 rounded shadow-sm cursor-pointer flex justify-between items-center h-12 transition-colors ${openDropdown === 'brand' ? 'border-[#DF0A22] ring-1 ring-[#DF0A22]' : 'hover:border-gray-400'}`}
                                    >
                                        <span className={filters.brand ? "text-black font-medium" : "text-gray-400"}>
                                            {filters.brand || "2 | Marca"}
                                        </span>
                                        <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                                    </div>
                                    {openDropdown === 'brand' && (
                                        <div className="absolute top-full left-0 right-0 mt-1 bg-white border rounded-lg shadow-xl z-30 max-h-64 overflow-hidden flex flex-col">
                                            <div className="p-2 border-b bg-gray-50 sticky top-0">
                                                <input
                                                    type="text"
                                                    placeholder="Buscar marca (ej. Ford)..."
                                                    value={brandSearch}
                                                    onChange={(e) => setBrandSearch(e.target.value)}
                                                    onClick={(e) => e.stopPropagation()}
                                                    className="w-full text-xs p-2 border rounded border-gray-300 focus:outline-none focus:border-[#DF0A22]"
                                                    autoFocus
                                                />
                                            </div>
                                            <div className="overflow-y-auto max-h-52">
                                                {isLoadingBrands ? (
                                                    <div className="px-4 py-4 text-center text-gray-500 text-sm flex items-center justify-center gap-2">
                                                        <div className="w-4 h-4 border-2 border-[#DF0A22] border-t-transparent rounded-full animate-spin"></div>
                                                        Cargando marcas...
                                                    </div>
                                                ) : brandsList.filter(b => b.name.toLowerCase().includes(brandSearch.toLowerCase())).length > 0 ? (
                                                    brandsList
                                                        .filter(b => b.name.toLowerCase().includes(brandSearch.toLowerCase()))
                                                        .map(b => (
                                                            <div 
                                                                key={b.id} 
                                                                onClick={() => handleFilterChange('brand', b.name)} 
                                                                className={`px-4 py-2 hover:bg-gray-100 cursor-pointer flex items-center justify-between text-sm ${filters.brand === b.name ? 'bg-red-50 text-[#DF0A22] font-bold' : 'text-gray-800'}`}
                                                            >
                                                                <span>{b.name}</span>
                                                                {b.name.toUpperCase() === 'FORD' && (
                                                                    <span className="text-[10px] bg-red-100 text-[#DF0A22] px-1.5 py-0.5 rounded font-bold">Oficial</span>
                                                                )}
                                                            </div>
                                                        ))
                                                ) : (
                                                    <div className="px-4 py-3 text-gray-500 text-sm italic text-center">No se encontraron marcas</div>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Model */}
                                <div className="relative">
                                    <div
                                        onClick={() => toggleDropdown('model')}
                                        className={`bg-white border text-left px-4 py-3 rounded shadow-sm cursor-pointer flex justify-between items-center h-12 transition-colors ${openDropdown === 'model' ? 'border-[#DF0A22] ring-1 ring-[#DF0A22]' : 'hover:border-gray-400'}`}
                                    >
                                        <span className={filters.model ? "text-black font-medium" : "text-gray-400"}>
                                            {filters.model || "3 | Modelo"}
                                        </span>
                                        <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                                    </div>
                                    {openDropdown === 'model' && (
                                        <div className="absolute top-full left-0 right-0 mt-1 bg-white border rounded-lg shadow-xl z-30 max-h-64 overflow-hidden flex flex-col">
                                            {!filters.brand ? (
                                                <div className="px-4 py-4 text-gray-500 italic text-sm text-center">Selecciona una marca primero</div>
                                            ) : isLoadingModels ? (
                                                <div className="px-4 py-4 text-center text-gray-500 text-sm flex items-center justify-center gap-2">
                                                    <div className="w-4 h-4 border-2 border-[#DF0A22] border-t-transparent rounded-full animate-spin"></div>
                                                    Cargando modelos de {filters.brand}...
                                                </div>
                                            ) : (
                                                <>
                                                    <div className="p-2 border-b bg-gray-50 sticky top-0">
                                                        <input
                                                            type="text"
                                                            placeholder={`Buscar modelo de ${filters.brand}...`}
                                                            value={modelSearch}
                                                            onChange={(e) => setModelSearch(e.target.value)}
                                                            onClick={(e) => e.stopPropagation()}
                                                            className="w-full text-xs p-2 border rounded border-gray-300 focus:outline-none focus:border-[#DF0A22]"
                                                            autoFocus
                                                        />
                                                    </div>
                                                    <div className="overflow-y-auto max-h-52">
                                                        {modelsList.filter(m => m.name.toLowerCase().includes(modelSearch.toLowerCase())).length > 0 ? (
                                                            modelsList
                                                                .filter(m => m.name.toLowerCase().includes(modelSearch.toLowerCase()))
                                                                .map(m => (
                                                                    <div 
                                                                        key={m.id} 
                                                                        onClick={() => handleFilterChange('model', m.name)} 
                                                                        className={`px-4 py-2 hover:bg-gray-100 cursor-pointer text-sm ${filters.model === m.name ? 'bg-red-50 text-[#DF0A22] font-bold' : 'text-gray-800'}`}
                                                                    >
                                                                        {m.name}
                                                                    </div>
                                                                ))
                                                        ) : (
                                                            <div className="px-4 py-3 text-gray-500 text-sm italic text-center">No se encontraron modelos</div>
                                                        )}
                                                    </div>
                                                </>
                                            )}
                                        </div>
                                    )}
                                </div>

                                {/* Version */}
                                <div className="relative">
                                    <div
                                        onClick={() => toggleDropdown('version')}
                                        className={`bg-white border text-left px-4 py-3 rounded shadow-sm cursor-pointer flex justify-between items-center h-12 transition-colors ${openDropdown === 'version' ? 'border-[#DF0A22] ring-1 ring-[#DF0A22]' : 'hover:border-gray-400'}`}
                                    >
                                        <span className={filters.version ? "text-black font-medium" : "text-gray-400"}>
                                            {filters.version || "4 | Motor (Opcional)"}
                                        </span>
                                        <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                                    </div>
                                    {openDropdown === 'version' && (
                                        <div className="absolute top-full left-0 right-0 mt-1 bg-white border rounded-lg shadow-xl z-30 max-h-60 overflow-y-auto w-full">
                                            {!filters.model ? (
                                                <div className="px-4 py-4 text-gray-500 italic text-sm text-center">Selecciona un modelo primero</div>
                                            ) : isLoadingVersions ? (
                                                <div className="px-4 py-4 text-center text-gray-500 text-sm flex items-center justify-center gap-2">
                                                    <div className="w-4 h-4 border-2 border-[#DF0A22] border-t-transparent rounded-full animate-spin"></div>
                                                    Cargando opciones de motor...
                                                </div>
                                            ) : (
                                                <>
                                                    <div 
                                                        onClick={() => handleFilterChange('version', 'Todas')} 
                                                        className={`px-4 py-2.5 hover:bg-red-50 cursor-pointer text-sm font-semibold border-b flex items-center justify-between ${(!filters.version || filters.version === 'Todas') ? 'bg-red-50 text-[#DF0A22]' : 'text-gray-800'}`}
                                                    >
                                                        <span>★ Todas las versiones / Motor estándar</span>
                                                        <span className="text-[10px] bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded font-bold">Recomendado</span>
                                                    </div>

                                                    {versionsList.map(v => (
                                                        <div 
                                                            key={v.id} 
                                                            onClick={() => handleFilterChange('version', v.name)} 
                                                            className={`px-4 py-2 hover:bg-gray-100 cursor-pointer text-sm ${filters.version === v.name ? 'bg-red-50 text-[#DF0A22] font-bold' : 'text-gray-700'}`}
                                                        >
                                                            {v.name}
                                                        </div>
                                                    ))}
                                                </>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="flex flex-col md:flex-row gap-4 items-center">
                                <div className="flex-1 w-full">
                                    <label className="block text-sm font-bold text-gray-700 mb-1">O ingrese el número de serie de su vehículo (VIN)</label>
                                    <input
                                        type="text"
                                        placeholder="Ingrese VIN *"
                                        className="w-full border p-3 rounded h-12"
                                        value={vin}
                                        onChange={(e) => setVin(e.target.value)}
                                    />
                                </div>

                                <div className="md:mt-6">
                                    <button
                                        onClick={handleAddVehicle}
                                        disabled={isLoading || (!vin && (!filters.year || !filters.brand || !filters.model))}
                                        className={`font-bold py-3 px-6 rounded uppercase transition-colors h-12 flex items-center justify-center gap-2 ${(filters.year && filters.brand && filters.model) || vin
                                            ? 'bg-[#d14800] text-white hover:opacity-90'
                                            : 'bg-[#E5E5E5] text-gray-400 hover:bg-[#DF0A22] hover:text-white'
                                            }`}
                                    >
                                        {isLoading ? (
                                            <>
                                                <svg className="animate-spin h-5 w-5 text-current" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                                </svg>
                                                Procesando...
                                            </>
                                        ) : (
                                            "Agregar Vehículo"
                                        )}
                                    </button>
                                </div>
                            </div>

                            {/* Current Vehicle Display */}
                            {vehicle && (
                                <div className="mt-8 border-t pt-6">
                                    <h3 className="font-bold text-gray-800 mb-3">Comprando Para:</h3>
                                    <div className="bg-white p-4 rounded-lg shadow-sm border border-l-4 border-l-green-500 border-gray-200 flex items-center gap-4">
                                        <div className="bg-green-100 p-2 rounded-full text-green-700">
                                            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                                        </div>
                                        <div>
                                            <div className="font-bold text-gray-900 text-lg">
                                                {vehicle.year} {vehicle.brand} {vehicle.model}
                                            </div>
                                            <div className="text-gray-600 text-sm">
                                                {vehicle.version}
                                            </div>
                                        </div>
                                        <div className="ml-auto">
                                            <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded font-bold">ACTIVO</span>
                                        </div>
                                    </div>
                                </div>
                            )}

                            <div className="mt-8 flex gap-6 text-sm underline text-[#DF0A22] font-semibold">
                                <button onClick={() => setView('manage')}>Administrar mis vehículos</button>
                                <button onClick={handleShopWithoutVehicle}>Comprar sin vehículo</button>
                            </div>
                        </>
                    ) : (
                        // MANAGE VIEW
                        <div className="space-y-4">
                            {savedVehicles.length === 0 ? (
                                <p className="text-gray-500 text-center py-8">No tienes vehículos guardados en tu garage.</p>
                            ) : (
                                savedVehicles.map((v, idx) => {
                                    const isActive = vehicle && vehicle.year === v.year && vehicle.model === v.model && vehicle.brand === v.brand;
                                    return (
                                        <div key={idx} className={`bg-white p-4 rounded-lg shadow-sm border flex items-center gap-4 ${isActive ? 'border-green-500 ring-1 ring-green-500' : 'border-gray-200'}`}>
                                            <div className="bg-gray-100 p-2 rounded-full">
                                                <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"></path></svg>
                                            </div>
                                            <div className="flex-1 cursor-pointer" onClick={() => handleSelectSaved(v)}>
                                                <div className="font-bold text-gray-900">
                                                    {v.year} {v.brand} {v.model}
                                                </div>
                                                <div className="text-gray-600 text-sm">
                                                    {v.version}
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                {isActive && (
                                                    <span className="text-xs text-green-600 font-bold px-2">Seleccionado</span>
                                                )}
                                                <button
                                                    onClick={() => removeSavedVehicle(idx)}
                                                    className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                                                    title="Eliminar de mi garage"
                                                >
                                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })
                            )}

                            <div className="mt-6 pt-6 border-t">
                                <button
                                    onClick={() => setView('add')}
                                    className="flex items-center gap-2 text-[#DF0A22] font-bold hover:underline"
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7"></path></svg>
                                    Volver a agregar vehículo de la lista
                                </button>
                            </div>
                        </div>
                    )}

                </div>
            </div>
        </div>
    );
}
