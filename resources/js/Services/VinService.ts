
export interface VinResult {
    success: boolean;
    vehicle?: {
        year: string;
        brand: string;
        model: string;
        version: string;
    };
    error?: string;
}

/**
 * Service to decode VINs using the free NHTSA vPIC API.
 * Documentation: https://vpic.nhtsa.dot.gov/api/
 */
export const decodeVin = async (vin: string): Promise<VinResult> => {
    // Basic format validation
    const cleanVin = vin.trim().toUpperCase();
    if (cleanVin.length !== 17) {
        return { success: false, error: 'El VIN debe tener 17 caracteres.' };
    }

    try {
        // Using NHTSA API (Free, US Government)
        const response = await fetch(`https://vpic.nhtsa.dot.gov/api/vehicles/DecodeVin/${cleanVin}?format=json`);

        if (!response.ok) {
            throw new Error('Error al conectar con el servicio de VIN.');
        }

        const data = await response.json();
        console.log("Respuesta API NHTSA:", data); // Validar en consola

        const results = data.Results || [];

        // Helper to find value case-insensitively
        const getVal = (name: string) => {
            const item = results.find((r: any) => r.Variable && r.Variable.toLowerCase() === name.toLowerCase());
            return item ? item.Value : null;
        };

        // Try multiple standard fields
        const year = getVal('Model Year') || getVal('Year');
        const make = getVal('Make') || getVal('Manufacturer Name');
        const model = getVal('Model') || getVal('Model Name');
        const trim = getVal('Trim') || getVal('Series') || 'Estándar';
        const engine = getVal('Displacement (L)') || getVal('Displacement (CC)') || getVal('Engine Configuration');

        // Basic check
        if (!year || !make) {
            console.warn("Datos faltantes en VIN:", { year, make, model });
            return { success: false, error: `Vehículo no identificado completamente. (Año: ${year || '?'}, Marca: ${make || '?'})` };
        }

        const versionStr = engine ? `${trim} ${engine}L` : trim;

        return {
            success: true,
            vehicle: {
                year: String(year),
                brand: capitalize(make),
                model: capitalize(model || 'Desconocido'),
                version: capitalize(versionStr)
            }
        };

    } catch (error) {
        console.error("VIN Decode Error:", error);
        return { success: false, error: 'Error de red o servicio no disponible.' };
    }
};

const capitalize = (s: string | null) => {
    if (!s) return '';
    return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
};
