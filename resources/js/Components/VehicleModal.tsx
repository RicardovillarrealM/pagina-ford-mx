import { useState, useEffect } from 'react';
import { useVehicle } from '@/Contexts/VehicleContext';
import { router } from '@inertiajs/react';
import { vehicleData } from '@/Data/vehicleData';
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

    // Swap view when modal opens/closes to reset
    useEffect(() => {
        if (!isOpen) {
            setView('add');
            setVin(''); // Reset VIN input on close
        }
    }, [isOpen]);

    // Mock data for dropdowns (same as original filter)
    // Dynamic Years: 1980 to Current Year + 1
    const currentYear = new Date().getFullYear();
    const years = Array.from({ length: currentYear - 1980 + 2 }, (_, i) => String(currentYear + 1 - i));

    const brands = Object.keys(vehicleData).sort();

    // Derived models based on selected brand
    const models = filters.brand && vehicleData[filters.brand]
        ? vehicleData[filters.brand].sort()
        : [];

    // Precise Engine Data (Brand|Model -> Engines)
    const engineData: Record<string, string[]> = {
        // FORD
        'Ford|Fiesta': ['1.6L L4 Sigma', '1.6L L4 Turbo EcoBoost', '1.0L L3 EcoBoost', '1.3L L4 Endura', '1.4L L4 Zetec'],
        'Ford|Focus': ['2.0L L4 DuratecHE', '2.0L L4 GDI', '2.3L L4 Turbo EcoBoost (RS)', '2.0L L4 Turbo EcoBoost (ST)', '1.0L L3 EcoBoost'],
        'Ford|Ranger': ['2.3L L4 Gasolina', '2.5L L4 Gasolina', '3.0L V6 Gasolina', '2.2L L4 Diesel Puma', '3.2L L5 Diesel Puma', '4.0L V6 Cologne'],
        'Ford|F-150': ['3.5L V6 EcoBoost', '2.7L V6 EcoBoost', '5.0L V8 Coyote', '3.3L V6 Ti-VCT', '3.5L V6 PowerBoost Hybrid', '6.2L V8 Boss', '4.6L V8 Triton', '5.4L V8 Triton'],
        'Ford|Lobo': ['3.5L V6 EcoBoost', '5.0L V8 Coyote', '4.6L V8 Triton', '5.4L V8 Triton', '6.2L V8 Boss'],
        'Ford|Mustang': ['2.3L L4 EcoBoost', '5.0L V8 Coyote', '3.7L V6 Cyclone', '5.2L V8 Voodoo', '5.4L V8 Supercharged', '4.0L V6 Cologne', '4.6L V8 Modular'],
        'Ford|Explorer': ['2.3L L4 EcoBoost', '3.5L V6 Ti-VCT', '3.5L V6 EcoBoost', '3.0L V6 EcoBoost', '3.3L V6 Hybrid', '4.0L V6 Cologne', '4.6L V8 Modular'],
        'Ford|Escape': ['1.5L L3 EcoBoost', '2.0L L4 EcoBoost', '2.5L L4 iVCT Hybrid', '2.5L L4 Duratec', '3.0L V6 Duratec', '1.6L L4 EcoBoost'],
        'Ford|Edge': ['2.0L L4 EcoBoost', '2.7L V6 EcoBoost', '3.5L V6 Ti-VCT', '3.7L V6 Ti-VCT'],
        'Ford|Expedition': ['3.5L V6 EcoBoost', '5.4L V8 Triton', '4.6L V8 Triton'],
        'Ford|Ecosport': ['1.0L L3 EcoBoost', '1.5L L3 Dragon', '2.0L L4 DuratecHE', '1.6L L4 Sigma'],
        'Ford|Figo': ['1.5L L4 Sigma', '1.5L L3 Dragon'],
        'Ford|Fusion': ['2.0L L4 EcoBoost', '2.5L L4 Duratec', '1.5L L4 EcoBoost', '2.0L L4 Hybrid', '2.7L V6 EcoBoost', '3.0L V6 Duratec'],
        'Ford|Transit': ['2.2L L4 Diesel Puma', '2.0L L4 Diesel EcoBlue', '3.7L V6 Ti-VCT', '3.5L V6 EcoBoost'],
        'Ford|Maverick': ['2.0L L4 EcoBoost', '2.5L L4 Hybrid'],
        'Ford|Bronco': ['2.3L L4 EcoBoost', '2.7L V6 EcoBoost', '1.5L L3 EcoBoost (Sport)', '2.0L L4 EcoBoost (Sport)'],
        'Ford|Bronco Sport': ['1.5L L3 EcoBoost', '2.0L L4 EcoBoost'],

        // CHEVROLET
        'Chevrolet|Aveo': ['1.6L L4 E-TEC II', '1.5L L4 MFI', '1.6L L4 Fam 1'],
        'Chevrolet|Spark': ['1.2L L4 S-TEC II', '1.4L L4 LV7'],
        'Chevrolet|Beat': ['1.2L L4 S-TEC II'],
        'Chevrolet|Cavalier': ['1.5L L4 MFI', '2.2L L4 Ecotec', '2.4L L4 LD9'],
        'Chevrolet|Cruze': ['1.4L L4 Turbo', '1.8L L4 Ecotec', '2.0L L4 Diesel'],
        'Chevrolet|Malibu': ['1.5L L4 Turbo', '2.0L L4 Turbo', '2.5L L4 Ecotec', '2.4L L4 Ecotec', '3.6L V6 LFX'],
        'Chevrolet|Silverado': ['4.3L V6 EcoTec3', '5.3L V8 EcoTec3', '6.2L V8 EcoTec3', '2.7L L4 Turbo', '3.0L L6 Diesel'],
        'Chevrolet|Cheyenne': ['5.3L V8 EcoTec3', '6.2L V8 EcoTec3'],
        'Chevrolet|Suburban': ['5.3L V8 EcoTec3', '6.2L V8 EcoTec3', '3.0L L6 Diesel'],
        'Chevrolet|Tahoe': ['5.3L V8 EcoTec3', '6.2L V8 EcoTec3', '3.0L L6 Diesel'],
        'Chevrolet|Trax': ['1.8L L4 Ecotec', '1.4L L4 Turbo', '1.2L L3 Turbo'],
        'Chevrolet|Equinox': ['1.5L L4 Turbo', '2.0L L4 Turbo', '2.4L L4 Ecotec', '3.6L V6 LFX'],
        'Chevrolet|S10': ['2.5L L4 Ecotec', '2.8L L4 Diesel Duramax'],
        'Chevrolet|Tornado': ['1.8L L4 MPFI'],
        'Chevrolet|Onix': ['1.0L L3 Turbo', '1.2L L3 Turbo'],

        // NISSAN
        'Nissan|Versa': ['1.6L L4 HR16DE'],
        'Nissan|Sentra': ['1.8L L4 MRA8DE', '2.0L L4 MR20DE', '2.5L L4 QR25DE', '2.0L L4 MR20DD'],
        'Nissan|March': ['1.6L L4 HR16DE'],
        'Nissan|Tsuru': ['1.6L L4 GA16DNE', '1.6L L4 GA16DE'],
        'Nissan|NP300': ['2.5L L4 QR25DE (Gas)', '2.5L L4 YD25DDTi (Diesel)'],
        'Nissan|Frontier': ['2.4L L4 KA24DE', '4.0L V6 VQ40DE', '3.8L V6 Direct Injection', '2.5L L4 Diesel'],
        'Nissan|Altima': ['2.5L L4 QR25DE', '3.5L V6 VQ35DE', '2.0L L4 Turbo VC-Turbo'],
        'Nissan|Kicks': ['1.6L L4 HR16DE'],
        'Nissan|X-Trail': ['2.5L L4 QR25DE'],
        'Nissan|Urvan': ['2.5L L4 QR25DE (Gas)', '2.5L L4 YD25DDTi (Diesel)'],

        // VOLKSWAGEN
        'Volkswagen|Jetta': ['2.0L L4 8V', '2.5L L5', '1.4L L4 TSI', '2.0L L4 TSI', '1.8L L4 Turbo'],
        'Volkswagen|Vento': ['1.6L L4 MPI', '1.5L L4 TDI'],
        'Volkswagen|Golf': ['1.4L L4 TSI', '2.0L L4 TSI (GTI)', '1.8L L4 Turbo', '2.0L L4 Turbo (R)'],
        'Volkswagen|Polo': ['1.6L L4 MPI', '1.2L L4 TSI', '1.0L L3 TSI'],
        'Volkswagen|Virtus': ['1.6L L4 MPI', '1.0L L3 TSI'],
        'Volkswagen|Tiguan': ['1.4L L4 TSI', '2.0L L4 TSI'],
        'Volkswagen|Saveiro': ['1.6L L4 MPI'],
        'Volkswagen|Amarok': ['2.0L L4 TDI', '3.0L V6 TDI'],
        'Volkswagen|Vochito': ['1.6L H4 Air Cooled en inyeccion electronica'],

        // TOYOTA
        'Toyota|Corolla': ['1.8L L4 Dual VVT-i', '2.0L L4 Dynamic Force', '1.8L L4 Hybrid'],
        'Toyota|Yaris': ['1.5L L4 1NZ-FE'],
        'Toyota|Hilux': ['2.7L L4 Gasolina', '2.4L L4 Diesel', '2.8L L4 Diesel'],
        'Toyota|Hiace': ['2.7L L4 Gasolina', '2.8L L4 Diesel', '3.5L V6 Gasolina'],
        'Toyota|Tacoma': ['2.7L L4', '3.5L V6', '4.0L V6'],
        'Toyota|Camry': ['2.5L L4', '3.5L V6', '2.5L L4 Hybrid'],
        'Toyota|RAV4': ['2.0L L4', '2.5L L4', '2.5L L4 Hybrid'],
        'Toyota|Avanza': ['1.5L L4 2NR-VE'],

        // HONDA
        'Honda|Civic': ['1.5L L4 Turbo', '2.0L L4 i-VTEC', '1.8L L4 i-VTEC'],
        'Honda|City': ['1.5L L4 i-VTEC'],
        'Honda|CR-V': ['1.5L L4 Turbo', '2.4L L4 i-VTEC'],
        'Honda|Accord': ['1.5L L4 Turbo', '2.0L L4 Turbo', '2.4L L4 i-VTEC', '3.5L V6 i-VTEC'],

        // DODGE/RAM
        'Dodge|Attitude': ['1.2L L3 DOHC'],
        'Dodge|Neon': ['1.4L L4 Fire', '1.6L L4 E.torQ'],
        'Ram|700': ['1.3L L4 Firefly', '1.4L L4 Fire'],
        'Ram|4000': ['5.7L V8 Hemi'],
        'Dodge|Charger': ['3.6L V6 Pentastar', '5.7L V8 Hemi', '6.4L V8 Hemi', '6.2L V8 Hellcat']
    };

    // Derived versions/motores based on brand AND model
    const versions = (filters.brand && filters.model)
        ? (engineData[`${filters.brand}|${filters.model}`] || ['Base', 'Estandar', 'Full Equio'])
        : ['Selecciona Modelo primero'];

    const submitVehicle = (year: string, brand: string, model: string, version: string) => {
        if (year && brand && model) {
            setVehicle({
                year,
                brand,
                model,
                version
            });
            onClose();
            // Redirect if on generic page
            if (window.location.pathname === '/' || window.location.pathname === '/welcome') {
                router.visit('/categoria/todos');
            }
        }
    };

    const handleFilterChange = (field: keyof VehicleFilterState, value: string) => {
        setFilters((prev) => {
            const newState = { ...prev, [field]: value };

            // Reset dependent fields
            if (field === 'brand') {
                newState.model = '';
                newState.version = '';
            }
            if (field === 'model') {
                newState.version = '';
            }

            return newState;
        });
        setOpenDropdown(null);

        // Auto-submit only if Version/Motor is selected
        if (field === 'version') {
            submitVehicle(filters.year, filters.brand, filters.model, value);
        }
    };

    const handleAddVehicle = async () => {
        // If filters are completely filled, use them
        if (filters.year && filters.brand && filters.model && filters.version) {
            submitVehicle(filters.year, filters.brand, filters.model, filters.version);
        } else {
            // Check VIN via State (NOT Ref)
            if (vin.trim()) {
                const cleanVin = vin.trim();

                setIsLoading(true);
                try {
                    const result = await decodeVin(cleanVin);
                    if (result.success && result.vehicle) {
                        submitVehicle(
                            result.vehicle.year,
                            result.vehicle.brand,
                            result.vehicle.model,
                            result.vehicle.version
                        );
                    } else {
                        alert(result.error || 'No se pudo decodificar el VIN. Intenta ingresarlo manualmente.');
                    }
                } catch (error) {
                    console.error(error);
                    alert('Error ocurrido al procesar el VIN.');
                } finally {
                    setIsLoading(false);
                }
            } else {
                alert("Por favor selecciona Año, Marca, Modelo y Motor, o ingresa un VIN.");
            }
        }
    };

    const toggleDropdown = (dropdown: string) => {
        setOpenDropdown(openDropdown === dropdown ? null : dropdown);
    };

    const handleShopWithoutVehicle = () => {
        setVehicle(null); // Clear global vehicle context
        setFilters({      // Clear local modal state
            year: '',
            brand: '',
            model: '',
            version: '',
        });
        setVin(''); // Clear VIN state

        onClose();
        router.visit('/categoria/todos');
    };

    const items = savedVehicles || [];

    const handleSelectSaved = (v: any) => {
        setVehicle(v);
        onClose();
        if (window.location.pathname === '/' || window.location.pathname === '/welcome') {
            router.visit('/categoria/todos');
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="relative w-full max-w-4xl bg-white rounded-lg shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b">
                    <h2 className="text-xl font-bold text-[#060357]">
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
                                        className="bg-white border text-left px-4 py-3 rounded shadow-sm cursor-pointer flex justify-between items-center h-12"
                                    >
                                        <span className={filters.brand ? "text-black" : "text-gray-400"}>
                                            {filters.brand || "2 | Marca"}
                                        </span>
                                        <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                                    </div>
                                    {openDropdown === 'brand' && (
                                        <div className="absolute top-full left-0 right-0 mt-1 bg-white border rounded shadow-lg z-20 max-h-48 overflow-y-auto">
                                            {brands.map(b => (
                                                <div key={b} onClick={() => handleFilterChange('brand', b)} className="px-4 py-2 hover:bg-gray-100 cursor-pointer">{b}</div>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                {/* Model */}
                                <div className="relative">
                                    <div
                                        onClick={() => toggleDropdown('model')}
                                        className="bg-white border text-left px-4 py-3 rounded shadow-sm cursor-pointer flex justify-between items-center h-12"
                                    >
                                        <span className={filters.model ? "text-black" : "text-gray-400"}>
                                            {filters.model || "3 | Modelo"}
                                        </span>
                                        <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                                    </div>
                                    {openDropdown === 'model' && (
                                        <div className="absolute top-full left-0 right-0 mt-1 bg-white border rounded shadow-lg z-20 max-h-48 overflow-y-auto">
                                            {models.length > 0 ? (
                                                models.map(m => (
                                                    <div key={m} onClick={() => handleFilterChange('model', m)} className="px-4 py-2 hover:bg-gray-100 cursor-pointer">{m}</div>
                                                ))
                                            ) : (
                                                <div className="px-4 py-2 text-gray-500 italic">Selecciona una marca primero</div>
                                            )}
                                        </div>
                                    )}
                                </div>

                                {/* Version */}
                                <div className="relative">
                                    <div
                                        onClick={() => toggleDropdown('version')}
                                        className="bg-white border text-left px-4 py-3 rounded shadow-sm cursor-pointer flex justify-between items-center h-12"
                                    >
                                        <span className={filters.version ? "text-black" : "text-gray-400"}>
                                            {filters.version || "4 | Motor"}
                                        </span>
                                        <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                                    </div>
                                    {openDropdown === 'version' && (
                                        <div className="absolute top-full left-0 right-0 mt-1 bg-white border rounded shadow-lg z-20 max-h-48 overflow-y-auto w-full">
                                            {versions.map(v => (
                                                <div key={v} onClick={() => handleFilterChange('version', v)} className="px-4 py-2 hover:bg-gray-100 cursor-pointer text-sm">{v}</div>
                                            ))}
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
                                                : 'bg-[#E5E5E5] text-gray-400 hover:bg-[#060357] hover:text-white'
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

                            <div className="mt-8 flex gap-6 text-sm underline text-[#060357] font-semibold">
                                <button onClick={() => setView('manage')}>Administrar mis vehículos</button>
                                <button onClick={handleShopWithoutVehicle}>Comprar sin vehículo</button>
                            </div>
                        </>
                    ) : (
                        // MANAGE VIEW
                        <div className="space-y-4">
                            {items.length === 0 ? (
                                <p className="text-gray-500 text-center py-8">No tienes vehículos guardados en tu garage.</p>
                            ) : (
                                items.map((v, idx) => {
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
                                    className="flex items-center gap-2 text-[#060357] font-bold hover:underline"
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
