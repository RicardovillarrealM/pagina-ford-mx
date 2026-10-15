import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import axios from 'axios';

export interface Vehicle {
  id?: number;
  year: string;
  brand: string;
  model: string;
  version: string;
}

interface VehicleContextType {
  vehicle: Vehicle | null;
  setVehicle: (vehicle: Vehicle | null) => void;
  clearVehicle: () => void;
  savedVehicles: Vehicle[];
  addSavedVehicle: (vehicle: Vehicle) => Promise<{ success: boolean; error?: string }>;
  removeSavedVehicle: (id: number) => Promise<boolean>;
  isAuthenticated: boolean;
  maxVehicles: number;
  isLoadingGarage: boolean;
  refreshGarage: () => Promise<void>;
}

const VehicleContext = createContext<VehicleContextType | undefined>(undefined);

export function VehicleProvider({ children }: { children: ReactNode }) {
  const maxVehicles = 5;

  const [vehicle, setVehicleState] = useState<Vehicle | null>(null);
  const [savedVehicles, setSavedVehicles] = useState<Vehicle[]>([]);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isLoadingGarage, setIsLoadingGarage] = useState(false);

  // 1. Limpiar localStorage antiguo para que nunca persista al cerrar el navegador
  useEffect(() => {
    try {
      localStorage.removeItem('my_garage_vehicle');
      localStorage.removeItem('my_garage_saved');
    } catch (e) {
      // Ignorar restricciones del navegador
    }
  }, []);

  // 2. Cargar vehículo activo ÚNICAMENTE desde sessionStorage (se borra al cerrar pestaña/navegador)
  useEffect(() => {
    try {
      const stored = sessionStorage.getItem('active_vehicle');
      if (stored) {
        setVehicleState(JSON.parse(stored));
      } else {
        setVehicleState(null);
      }
    } catch (e) {
      console.error('Error parsing active vehicle from sessionStorage', e);
      setVehicleState(null);
    }
  }, []);

  // 3. Consultar la cochera del usuario en la API al inicializar
  const refreshGarage = async () => {
    try {
      setIsLoadingGarage(true);
      const res = await axios.get('/api/user/vehicles');
      if (res.data?.authenticated) {
        setIsAuthenticated(true);
        const vehicles = Array.isArray(res.data.vehicles) ? res.data.vehicles : [];
        setSavedVehicles(vehicles);

        // Si el usuario tenía un auto configurado en su sesión y hay espacio en su cochera, auto-sincronizarlo
        const stored = sessionStorage.getItem('active_vehicle');
        if (stored) {
          try {
            const guestVehicle: Vehicle = JSON.parse(stored);
            if (guestVehicle && guestVehicle.year && guestVehicle.brand && guestVehicle.model) {
              const exists = vehicles.some((v: Vehicle) =>
                v.year === guestVehicle.year &&
                v.brand.toLowerCase() === guestVehicle.brand.toLowerCase() &&
                v.model.toLowerCase() === guestVehicle.model.toLowerCase()
              );
              if (!exists && vehicles.length < maxVehicles) {
                // Registrarlo en la cuenta
                axios.post('/api/user/vehicles', {
                  year: guestVehicle.year,
                  brand: guestVehicle.brand,
                  model: guestVehicle.model,
                  version: guestVehicle.version || 'Todas',
                }).then(postRes => {
                  if (postRes.data?.vehicle) {
                    setSavedVehicles(prev => [postRes.data.vehicle, ...prev].slice(0, maxVehicles));
                  }
                }).catch(() => {});
              }
            }
          } catch (_) {}
        }
      } else {
        setIsAuthenticated(false);
        setSavedVehicles([]);
      }
    } catch (err) {
      // Si ocurre un error de red o no está logueado
      setIsAuthenticated(false);
      setSavedVehicles([]);
    } finally {
      setIsLoadingGarage(false);
    }
  };

  useEffect(() => {
    refreshGarage();
  }, []);

  const setVehicle = (v: Vehicle | null) => {
    setVehicleState(v);
    if (v) {
      try {
        sessionStorage.setItem('active_vehicle', JSON.stringify(v));
      } catch (e) {
        console.error('Failed to set sessionStorage', e);
      }

      // Si está autenticado, intentar agregarlo a su cochera fija
      if (isAuthenticated) {
        addSavedVehicle(v);
      }
    } else {
      try {
        sessionStorage.removeItem('active_vehicle');
      } catch (e) {
        console.error('Failed to remove sessionStorage', e);
      }
    }
  };

  const clearVehicle = () => {
    setVehicle(null);
  };

  const addSavedVehicle = async (v: Vehicle): Promise<{ success: boolean; error?: string }> => {
    if (!isAuthenticated) {
      return { success: false, error: 'auth_required' };
    }

    if (savedVehicles.length >= maxVehicles) {
      const alreadyExists = savedVehicles.some(existing =>
        existing.year === v.year &&
        existing.brand.toLowerCase() === v.brand.toLowerCase() &&
        existing.model.toLowerCase() === v.model.toLowerCase() &&
        (existing.version || '').toLowerCase() === (v.version || '').toLowerCase()
      );
      if (alreadyExists) {
        return { success: true };
      }
      return { success: false, error: 'Has alcanzado el límite máximo de 5 vehículos en tu cochera.' };
    }

    try {
      const res = await axios.post('/api/user/vehicles', {
        year: v.year,
        brand: v.brand,
        model: v.model,
        version: v.version || 'Todas',
      });

      if (res.data?.vehicle) {
        setSavedVehicles(prev => {
          const exists = prev.some(item => item.id === res.data.vehicle.id);
          if (exists) return prev;
          return [res.data.vehicle, ...prev].slice(0, maxVehicles);
        });
      }
      return { success: true };
    } catch (err: any) {
      const msg = err.response?.data?.error || err.response?.data?.message || 'Error al guardar el vehículo.';
      return { success: false, error: msg };
    }
  };

  const removeSavedVehicle = async (id: number): Promise<boolean> => {
    if (!isAuthenticated) return false;
    try {
      await axios.delete(`/api/user/vehicles/${id}`);
      setSavedVehicles(prev => prev.filter(v => v.id !== id));
      return true;
    } catch (err) {
      console.error('Error removing vehicle from garage', err);
      return false;
    }
  };

  return (
    <VehicleContext.Provider
      value={{
        vehicle,
        setVehicle,
        clearVehicle,
        savedVehicles,
        addSavedVehicle,
        removeSavedVehicle,
        isAuthenticated,
        maxVehicles,
        isLoadingGarage,
        refreshGarage,
      }}
    >
      {children}
    </VehicleContext.Provider>
  );
}

export function useVehicle() {
  const context = useContext(VehicleContext);
  if (context === undefined) {
    throw new Error('useVehicle must be used within a VehicleProvider');
  }
  return context;
}
