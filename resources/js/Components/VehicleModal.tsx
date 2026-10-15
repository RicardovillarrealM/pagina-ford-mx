import { useState, useEffect } from 'react';
import { useVehicle, Vehicle } from '@/Contexts/VehicleContext';
import { Link } from '@inertiajs/react';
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
    const { 
        setVehicle, 
        vehicle, 
        clearVehicle, 
        savedVehicles, 
        removeSavedVehicle, 
        isAuthenticated, 
        maxVehicles 
    } = useVehicle();

    const [view, setView] = useState<'add' | 'manage'>('add');
    const [isLoading, setIsLoading] = useState(false);
    const [deletingId, setDeletingId] = useState<number | null>(null);
    const [filters, setFilters] = useState<VehicleFilterState>({
        year: '',
        brand: '',
        model: '',
        version: '',
    });

    // Validated VIN state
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

    // Reset view and inputs when modal opens/closes
    useEffect(() => {
        if (!isOpen) {
            setView('add');
            setVin('');
            setFilters({ year: '', brand: '', model: '', version: '' });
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
                const result = await decodeVin(vin);
                if (result.success && result.vehicle) {
                    submitVehicle(
                        result.vehicle.year,
                        result.vehicle.brand,
                        result.vehicle.model,
                        result.vehicle.version || 'Todas'
                    );
                } else {
                    alert(result.error || 'No se pudo decodificar el VIN o vehículo no encontrado');
                }
            } else {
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
        clearVehicle();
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

        // Auto-submit si se selecciona la versión y los campos requeridos están completos
        if (field === 'version') {
            if (updatedYear && updatedBrand && updatedModel) {
                submitVehicle(updatedYear, updatedBrand, updatedModel, value);
            }
        }
    };

    const handleSelectSaved = (v: Vehicle) => {
        setVehicle(v);
        onClose();
    };

    const handleDeleteSaved = async (id?: number) => {
        if (!id) return;
        setDeletingId(id);
        try {
            await removeSavedVehicle(id);
        } finally {
            setDeletingId(null);
        }
    };

    if (!isOpen) return null;

    const isLimitReached = isAuthenticated && savedVehicles.length >= maxVehicles;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
            <div className="relative w-full max-w-4xl bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
                
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b bg-white">
                    <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-red-50 flex items-center justify-center text-[#DF0A22]">
                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.5 16c-.83 0-1.5-.67-1.5-1.5S5.67 13 6.5 13s1.5.67 1.5 1.5S7.33 16 6.5 16zm11 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM5 11l1.5-4.5h11L19 11H5z" />
                            </svg>
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-gray-900 uppercase tracking-tight">
                                {view === 'add' ? '¿En qué auto estás trabajando hoy?' : 'Mis Vehículos Guardados'}
                            </h2>
                            <p className="text-xs text-gray-500">
                                {view === 'add' 
                                    ? (isAuthenticated ? `Cochera activa (${savedVehicles.length}/${maxVehicles} autos guardados)` : 'Navegando como visitante (1 auto temporal)') 
                                    : (isAuthenticated ? `Tu cochera personal (${savedVehicles.length}/${maxVehicles} autos)` : 'Beneficio exclusivo para clientes')}
                            </p>
                        </div>
                    </div>

                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-700 p-2 rounded-full hover:bg-gray-100 transition-colors"
                        aria-label="Cerrar modal"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Body */}
                <div className="p-6 md:p-8 bg-[#F8F9FA] overflow-y-auto">

                    {view === 'add' ? (
                        <>
                            {/* Alerta si usuario con cuenta ya tiene 5 autos */}
                            {isLimitReached && (
                                <div className="mb-4 bg-amber-50 border border-amber-200 text-amber-900 px-4 py-3 rounded-xl text-xs flex items-center justify-between gap-3">
                                    <div className="flex items-center gap-2">
                                        <span className="text-base">ℹ️</span>
                                        <span>
                                            Tienes el cupo lleno en tu cochera (<strong>5 de 5 autos</strong>). Puedes seleccionar un auto temporal para esta sesión, o gestionar tu cochera para liberar espacio.
                                        </span>
                                    </div>
                                    <button 
                                        onClick={() => setView('manage')}
                                        className="text-[#DF0A22] font-bold underline whitespace-nowrap hover:text-red-700"
                                    >
                                        Ver cochera
                                    </button>
                                </div>
                            )}

                            <p className="mb-4 text-sm text-gray-700 font-medium">
                                Selecciona tu vehículo paso a paso para filtrar refacciones compatibles:
                            </p>

                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3.5 mb-6">
                                {/* 1. Year */}
                                <div className="relative">
                                    <div
                                        onClick={() => toggleDropdown('year')}
                                        className={`bg-white border text-left px-4 py-3 rounded-xl shadow-sm cursor-pointer flex justify-between items-center h-12 transition-all ${
                                            openDropdown === 'year' ? 'border-[#DF0A22] ring-2 ring-red-100' : 'hover:border-gray-400'
                                        }`}
                                    >
                                        <span className={filters.year ? "text-gray-900 font-semibold" : "text-gray-400"}>
                                            {filters.year || "1 | Año"}
                                        </span>
                                        <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                                        </svg>
                                    </div>
                                    {openDropdown === 'year' && (
                                        <div className="absolute top-full left-0 right-0 mt-1.5 bg-white border rounded-xl shadow-xl z-30 max-h-56 overflow-y-auto py-1">
                                            {years.map(y => (
                                                <div 
                                                    key={y} 
                                                    onClick={() => handleFilterChange('year', y)} 
                                                    className={`px-4 py-2 hover:bg-red-50 hover:text-[#DF0A22] cursor-pointer text-sm ${filters.year === y ? 'bg-red-50 text-[#DF0A22] font-bold' : 'text-gray-700'}`}
                                                >
                                                    {y}
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                {/* 2. Brand */}
                                <div className="relative">
                                    <div
                                        onClick={() => toggleDropdown('brand')}
                                        className={`bg-white border text-left px-4 py-3 rounded-xl shadow-sm cursor-pointer flex justify-between items-center h-12 transition-all ${
                                            openDropdown === 'brand' ? 'border-[#DF0A22] ring-2 ring-red-100' : 'hover:border-gray-400'
                                        }`}
                                    >
                                        <span className={filters.brand ? "text-gray-900 font-semibold" : "text-gray-400"}>
                                            {filters.brand || "2 | Marca"}
                                        </span>
                                        <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                                        </svg>
                                    </div>
                                    {openDropdown === 'brand' && (
                                        <div className="absolute top-full left-0 right-0 mt-1.5 bg-white border rounded-xl shadow-xl z-30 max-h-64 overflow-hidden flex flex-col">
                                            <div className="p-2 border-b bg-gray-50 sticky top-0">
                                                <input
                                                    type="text"
                                                    placeholder="Buscar marca (ej. Ford)..."
                                                    value={brandSearch}
                                                    onChange={(e) => setBrandSearch(e.target.value)}
                                                    onClick={(e) => e.stopPropagation()}
                                                    className="w-full text-xs p-2.5 border rounded-lg border-gray-300 focus:outline-none focus:border-[#DF0A22]"
                                                    autoFocus
                                                />
                                            </div>
                                            <div className="overflow-y-auto max-h-52">
                                                {isLoadingBrands ? (
                                                    <div className="px-4 py-4 text-center text-gray-500 text-xs flex items-center justify-center gap-2">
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
                                                                className={`px-4 py-2 hover:bg-red-50 cursor-pointer flex items-center justify-between text-sm ${filters.brand === b.name ? 'bg-red-50 text-[#DF0A22] font-bold' : 'text-gray-800'}`}
                                                            >
                                                                <span>{b.name}</span>
                                                                {b.name.toUpperCase() === 'FORD' && (
                                                                    <span className="text-[10px] bg-red-100 text-[#DF0A22] px-2 py-0.5 rounded-full font-bold">Oficial</span>
                                                                )}
                                                            </div>
                                                        ))
                                                ) : (
                                                    <div className="px-4 py-3 text-gray-500 text-xs italic text-center">No se encontraron marcas</div>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* 3. Model */}
                                <div className="relative">
                                    <div
                                        onClick={() => filters.brand && toggleDropdown('model')}
                                        className={`bg-white border text-left px-4 py-3 rounded-xl shadow-sm flex justify-between items-center h-12 transition-all ${
                                            !filters.brand 
                                                ? 'opacity-50 cursor-not-allowed bg-gray-50' 
                                                : openDropdown === 'model' ? 'border-[#DF0A22] ring-2 ring-red-100 cursor-pointer' : 'hover:border-gray-400 cursor-pointer'
                                        }`}
                                    >
                                        <span className={filters.model ? "text-gray-900 font-semibold" : "text-gray-400"}>
                                            {filters.model || "3 | Modelo"}
                                        </span>
                                        <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                                        </svg>
                                    </div>
                                    {openDropdown === 'model' && (
                                        <div className="absolute top-full left-0 right-0 mt-1.5 bg-white border rounded-xl shadow-xl z-30 max-h-64 overflow-hidden flex flex-col">
                                            <div className="p-2 border-b bg-gray-50 sticky top-0">
                                                <input
                                                    type="text"
                                                    placeholder="Buscar modelo (ej. Maverick, Lobo)..."
                                                    value={modelSearch}
                                                    onChange={(e) => setModelSearch(e.target.value)}
                                                    onClick={(e) => e.stopPropagation()}
                                                    className="w-full text-xs p-2.5 border rounded-lg border-gray-300 focus:outline-none focus:border-[#DF0A22]"
                                                    autoFocus
                                                />
                                            </div>
                                            <div className="overflow-y-auto max-h-52">
                                                {isLoadingModels ? (
                                                    <div className="px-4 py-4 text-center text-gray-500 text-xs flex items-center justify-center gap-2">
                                                        <div className="w-4 h-4 border-2 border-[#DF0A22] border-t-transparent rounded-full animate-spin"></div>
                                                        Cargando modelos de {filters.brand}...
                                                    </div>
                                                ) : modelsList.filter(m => m.name.toLowerCase().includes(modelSearch.toLowerCase())).length > 0 ? (
                                                    modelsList
                                                        .filter(m => m.name.toLowerCase().includes(modelSearch.toLowerCase()))
                                                        .map(m => (
                                                            <div 
                                                                key={m.id} 
                                                                onClick={() => handleFilterChange('model', m.name)} 
                                                                className={`px-4 py-2 hover:bg-red-50 hover:text-[#DF0A22] cursor-pointer text-sm ${filters.model === m.name ? 'bg-red-50 text-[#DF0A22] font-bold' : 'text-gray-800'}`}
                                                            >
                                                                {m.name}
                                                            </div>
                                                        ))
                                                ) : (
                                                    <div className="px-4 py-3 text-gray-500 text-xs italic text-center">No se encontraron modelos</div>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* 4. Version / Engine */}
                                <div className="relative">
                                    <div
                                        onClick={() => filters.model && toggleDropdown('version')}
                                        className={`bg-white border text-left px-4 py-3 rounded-xl shadow-sm flex justify-between items-center h-12 transition-all ${
                                            !filters.model 
                                                ? 'opacity-50 cursor-not-allowed bg-gray-50' 
                                                : openDropdown === 'version' ? 'border-[#DF0A22] ring-2 ring-red-100 cursor-pointer' : 'hover:border-gray-400 cursor-pointer'
                                        }`}
                                    >
                                        <span className={filters.version ? "text-gray-900 font-semibold" : "text-gray-400"}>
                                            {filters.version || "4 | Motor / Versión"}
                                        </span>
                                        <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                                        </svg>
                                    </div>
                                    {openDropdown === 'version' && (
                                        <div className="absolute top-full left-0 right-0 mt-1.5 bg-white border rounded-xl shadow-xl z-30 max-h-60 overflow-y-auto py-1">
                                            {/* Opción estándar / comodín para no trabar la búsqueda */}
                                            <div
                                                onClick={() => handleFilterChange('version', 'Todas las versiones / Motor estándar')}
                                                className="px-4 py-2.5 bg-red-50/70 hover:bg-red-100 text-[#DF0A22] font-bold cursor-pointer text-xs border-b border-red-100 flex items-center justify-between"
                                            >
                                                <span>★ Todas las versiones / Motor estándar</span>
                                                <span className="text-[10px] bg-red-200/80 px-1.5 py-0.5 rounded">Recomendado</span>
                                            </div>

                                            {isLoadingVersions ? (
                                                <div className="px-4 py-4 text-center text-gray-500 text-xs flex items-center justify-center gap-2">
                                                    <div className="w-4 h-4 border-2 border-[#DF0A22] border-t-transparent rounded-full animate-spin"></div>
                                                    Cargando versiones...
                                                </div>
                                            ) : versionsList.length > 0 ? (
                                                versionsList.map(ver => (
                                                    <div 
                                                        key={ver.id} 
                                                        onClick={() => handleFilterChange('version', ver.name)} 
                                                        className={`px-4 py-2 hover:bg-red-50 hover:text-[#DF0A22] cursor-pointer text-sm ${filters.version === ver.name ? 'bg-red-50 text-[#DF0A22] font-bold' : 'text-gray-700'}`}
                                                    >
                                                        {ver.name}
                                                    </div>
                                                ))
                                            ) : null}
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* VIN Alternative Input */}
                            <div className="flex flex-col md:flex-row gap-4 items-center bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                                <div className="flex-1 w-full">
                                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wide mb-1">
                                        ¿Tienes el número de serie de tu auto (VIN)?
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="Ingresa los 17 dígitos del VIN (ej. 1FA6P8CF5...)"
                                        className="w-full border border-gray-300 p-3 rounded-lg text-sm h-11 focus:outline-none focus:border-[#DF0A22] uppercase tracking-wider font-mono"
                                        value={vin}
                                        onChange={(e) => setVin(e.target.value.toUpperCase())}
                                        maxLength={17}
                                    />
                                </div>

                                <div className="w-full md:w-auto md:self-end">
                                    <button
                                        onClick={handleAddVehicle}
                                        disabled={isLoading || (!vin && (!filters.year || !filters.brand || !filters.model))}
                                        className={`w-full md:w-auto font-bold py-3 px-7 rounded-lg uppercase tracking-wide text-xs transition-all h-11 flex items-center justify-center gap-2 ${
                                            (filters.year && filters.brand && filters.model) || vin
                                                ? 'bg-[#DF0A22] text-white hover:bg-[#b8081c] shadow-sm cursor-pointer'
                                                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                                        }`}
                                    >
                                        {isLoading ? (
                                            <>
                                                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                                Verificando...
                                            </>
                                        ) : (
                                            "Aplicar Filtro"
                                        )}
                                    </button>
                                </div>
                            </div>

                            {/* Currently Active Vehicle Banner */}
                            {vehicle && (
                                <div className="mt-6 bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center flex-shrink-0">
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                                            </svg>
                                        </div>
                                        <div>
                                            <div className="text-[11px] uppercase font-bold text-emerald-800 tracking-wider">
                                                Vehículo activo para compras
                                            </div>
                                            <div className="font-bold text-gray-900 text-base">
                                                {vehicle.year} {vehicle.brand} {vehicle.model}
                                            </div>
                                            <div className="text-xs text-gray-600">
                                                {vehicle.version}
                                            </div>
                                        </div>
                                    </div>

                                    <button
                                        onClick={clearVehicle}
                                        className="text-xs font-bold text-red-600 hover:text-red-800 bg-white border border-red-200 px-3.5 py-1.5 rounded-lg transition-colors shadow-2xs cursor-pointer"
                                    >
                                        ✕ Quitar selección
                                    </button>
                                </div>
                            )}

                            {/* Bottom navigation links */}
                            <div className="mt-6 pt-4 border-t border-gray-200 flex flex-wrap items-center justify-between gap-4 text-xs font-semibold">
                                <button
                                    onClick={() => setView('manage')}
                                    className="text-[#DF0A22] hover:underline flex items-center gap-1.5 cursor-pointer font-bold"
                                >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                                    </svg>
                                    {isAuthenticated 
                                        ? `Mis Vehículos Guardados (${savedVehicles.length}/${maxVehicles})`
                                        : 'Mis Vehículos Guardados (Hasta 5 con cuenta)'}
                                </button>

                                <button
                                    onClick={handleShopWithoutVehicle}
                                    className="text-gray-500 hover:text-gray-800 underline cursor-pointer"
                                >
                                    Ver todas las refacciones sin filtrar auto
                                </button>
                            </div>
                        </>
                    ) : (
                        // MANAGE VIEW
                        <div>
                            {/* CASE 1: Guest User (No authentication) -> Show conversion lead card */}
                            {!isAuthenticated ? (
                                <div className="bg-white rounded-2xl p-8 border border-gray-200 shadow-sm text-center max-w-lg mx-auto animate-fade-in">
                                    <div className="w-16 h-16 bg-red-50 text-[#DF0A22] rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-inner">
                                        <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
                                            <path d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.5 16c-.83 0-1.5-.67-1.5-1.5S5.67 13 6.5 13s1.5.67 1.5 1.5S7.33 16 6.5 16zm11 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM5 11l1.5-4.5h11L19 11H5z" />
                                        </svg>
                                    </div>
                                    <h3 className="text-xl font-bold text-gray-900 mb-2">¡Crea tu Cochera Personal!</h3>
                                    <p className="text-gray-600 text-xs sm:text-sm mb-6 leading-relaxed">
                                        Como invitado puedes usar <strong>1 auto a la vez</strong> mientras navegas. Crea tu cuenta gratuita para guardar hasta <strong>5 vehículos</strong> y cambiar entre ellos con un solo clic.
                                    </p>

                                    <div className="bg-gray-50 rounded-xl p-4 mb-6 text-left space-y-2.5 text-xs text-gray-700 border border-gray-100">
                                        <div className="flex items-center gap-2.5">
                                            <span className="text-emerald-600 font-bold text-sm">✓</span>
                                            <span>Guarda hasta 5 autos en tu cochera fija</span>
                                        </div>
                                        <div className="flex items-center gap-2.5">
                                            <span className="text-emerald-600 font-bold text-sm">✓</span>
                                            <span>Acceso rápido con 1 clic sin volver a buscar modelo ni motor</span>
                                        </div>
                                        <div className="flex items-center gap-2.5">
                                            <span className="text-emerald-600 font-bold text-sm">✓</span>
                                            <span>Disponible siempre desde tu celular o computadora</span>
                                        </div>
                                    </div>

                                    <div className="flex flex-col sm:flex-row gap-3 justify-center mb-6">
                                        <Link
                                            href="/register"
                                            className="bg-[#DF0A22] text-white px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-wider hover:bg-[#b8081c] transition-colors shadow-sm flex items-center justify-center gap-2"
                                        >
                                            Crear Cuenta Gratis
                                        </Link>
                                        <Link
                                            href="/login"
                                            className="bg-gray-100 text-gray-800 px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-wider hover:bg-gray-200 transition-colors border border-gray-300 flex items-center justify-center"
                                        >
                                            Iniciar Sesión
                                        </Link>
                                    </div>

                                    <button
                                        onClick={() => setView('add')}
                                        className="text-xs text-gray-500 hover:text-gray-800 underline cursor-pointer"
                                    >
                                        ← Volver al selector de vehículo temporal
                                    </button>
                                </div>
                            ) : (
                                // CASE 2: Authenticated User -> Show garage list (up to 5)
                                <div className="space-y-4">
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-gray-200">
                                        <div>
                                            <span className="text-xs uppercase font-bold text-gray-500 tracking-wider">
                                                Vehículos registrados en tu cuenta
                                            </span>
                                            <div className="text-sm font-bold text-gray-900">
                                                {savedVehicles.length} de {maxVehicles} vehículos guardados
                                            </div>
                                        </div>

                                        {savedVehicles.length < maxVehicles ? (
                                            <button
                                                onClick={() => setView('add')}
                                                className="bg-[#DF0A22] text-white text-xs font-bold px-4 py-2 rounded-lg hover:bg-[#b8081c] transition-colors flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
                                            >
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                                                </svg>
                                                Agregar otro auto ({savedVehicles.length}/{maxVehicles})
                                            </button>
                                        ) : (
                                            <span className="text-xs bg-amber-100 text-amber-800 px-3 py-1.5 rounded-lg font-bold">
                                                Límite alcanzado (5/5)
                                            </span>
                                        )}
                                    </div>

                                    {savedVehicles.length === 0 ? (
                                        <div className="bg-white rounded-xl p-8 text-center border border-gray-200 shadow-sm">
                                            <div className="w-12 h-12 bg-gray-100 text-gray-400 rounded-full flex items-center justify-center mx-auto mb-3">
                                                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                                                    <path d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.5 16c-.83 0-1.5-.67-1.5-1.5S5.67 13 6.5 13s1.5.67 1.5 1.5S7.33 16 6.5 16zm11 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM5 11l1.5-4.5h11L19 11H5z" />
                                                </svg>
                                            </div>
                                            <h4 className="font-bold text-gray-800 text-sm mb-1">Tu cochera está vacía</h4>
                                            <p className="text-gray-500 text-xs mb-4">
                                                Agrega tus autos para que puedas seleccionarlos con 1 solo clic en cualquier momento.
                                            </p>
                                            <button
                                                onClick={() => setView('add')}
                                                className="bg-[#DF0A22] text-white text-xs font-bold px-5 py-2.5 rounded-lg hover:bg-[#b8081c] cursor-pointer"
                                            >
                                                + Agregar mi primer vehículo
                                            </button>
                                        </div>
                                    ) : (
                                        <div className="space-y-3">
                                            {savedVehicles.map((v, idx) => {
                                                const isActive = vehicle && 
                                                    vehicle.year === v.year && 
                                                    vehicle.brand.toLowerCase() === v.brand.toLowerCase() && 
                                                    vehicle.model.toLowerCase() === v.model.toLowerCase();

                                                return (
                                                    <div 
                                                        key={v.id || idx} 
                                                        className={`bg-white p-4 rounded-xl shadow-sm border transition-all flex items-center justify-between gap-4 ${
                                                            isActive 
                                                                ? 'border-emerald-500 ring-2 ring-emerald-100 bg-emerald-50/20' 
                                                                : 'border-gray-200 hover:border-gray-300'
                                                        }`}
                                                    >
                                                        <div className="flex items-center gap-3.5 min-w-0">
                                                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                                                                isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-600'
                                                            }`}>
                                                                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                                                                    <path d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.5 16c-.83 0-1.5-.67-1.5-1.5S5.67 13 6.5 13s1.5.67 1.5 1.5S7.33 16 6.5 16zm11 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM5 11l1.5-4.5h11L19 11H5z" />
                                                                </svg>
                                                            </div>
                                                            <div className="truncate">
                                                                <div className="font-bold text-gray-900 text-sm truncate flex items-center gap-2">
                                                                    <span>{v.year} {v.brand} {v.model}</span>
                                                                    {isActive && (
                                                                        <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full">
                                                                            Activo
                                                                        </span>
                                                                    )}
                                                                </div>
                                                                <div className="text-gray-500 text-xs truncate">
                                                                    {v.version || 'Todas las versiones'}
                                                                </div>
                                                            </div>
                                                        </div>

                                                        <div className="flex items-center gap-2 flex-shrink-0">
                                                            {isActive ? (
                                                                <button
                                                                    onClick={clearVehicle}
                                                                    className="text-xs text-gray-600 hover:text-red-600 bg-gray-100 hover:bg-red-50 border px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                                                                >
                                                                    Quitar selección
                                                                </button>
                                                            ) : (
                                                                <button
                                                                    onClick={() => handleSelectSaved(v)}
                                                                    className="text-xs font-bold text-white bg-[#DF0A22] hover:bg-[#b8081c] px-3.5 py-1.5 rounded-lg transition-colors shadow-2xs cursor-pointer flex items-center gap-1"
                                                                >
                                                                    <span>Seleccionar</span>
                                                                    <span>→</span>
                                                                </button>
                                                            )}

                                                            <button
                                                                onClick={() => handleDeleteSaved(v.id)}
                                                                disabled={deletingId === v.id}
                                                                className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                                                                title="Eliminar de mi cochera"
                                                            >
                                                                {deletingId === v.id ? (
                                                                    <div className="w-4 h-4 border-2 border-red-500 border-t-transparent rounded-full animate-spin"></div>
                                                                ) : (
                                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                                    </svg>
                                                                )}
                                                            </button>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    )}

                                    <div className="mt-6 pt-4 border-t border-gray-200 flex items-center justify-between">
                                        <button
                                            onClick={() => setView('add')}
                                            className="flex items-center gap-1.5 text-xs text-[#DF0A22] font-bold hover:underline cursor-pointer"
                                        >
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
                                            </svg>
                                            Volver al selector manual
                                        </button>

                                        <button
                                            onClick={handleShopWithoutVehicle}
                                            className="text-xs text-gray-500 hover:text-gray-800 underline cursor-pointer"
                                        >
                                            Ver catálogo general
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                </div>
            </div>
        </div>
    );
}
