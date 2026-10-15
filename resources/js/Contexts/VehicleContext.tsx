import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { usePage } from '@inertiajs/react';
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
}

const VehicleContext = createContext<VehicleContextType | undefined>(undefined);

export function VehicleProvider({ children }: { children: ReactNode }) {
  const pageProps = usePage().props as any;
  const authUser = pageProps?.auth?.user || null;
  const authGarage = pageProps?.auth?.garage || [];
  const isAuthenticated = Boolean(authUser);
  const maxVehicles = 5;

  const [vehicle, setVehicleState] = useState<Vehicle | null>(null);
  const [savedVehicles, setSavedVehicles] = useState<Vehicle[]>([]);
  const [isLoadingGarage, setIsLoadingGarage] = useState(false);

  // 1. Limpiar localStorage antiguo para que nunca persista entre cierres de navegador
  useEffect(() => {
    try {
      localStorage.removeItem('my_garage_vehicle');
      localStorage.removeItem('my_garage_saved');
    } catch (e) {
      // Ignorar restricciones de almacenamiento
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

  // 3. Cargar la cochera (guardados) para usuarios autenticados
  useEffect(() => {
    if (isAuthenticated) {
      if (Array.isArray(authGarage) && authGarage.length > 0) {
        setSavedVehicles(authGarage);
      } else {
        refreshGarage();
      }
    } else {
      setSavedVehicles([]);
    }
  }, [isAuthenticated, authUser?.id]);

  // 4. Sincronizar vehículo configurado como invitado al iniciar sesión o registrarse
  useEffect(() => {
    if (isAuthenticated) {
      try {
        const stored = sessionStorage.getItem('active_vehicle');
        if (stored) {
          const guestVehicle: Vehicle = JSON.parse(stored);
          if (guestVehicle && guestVehicle.year && guestVehicle.brand && guestVehicle.model) {
            const exists = savedVehicles.some(v => 
              v.year === guestVehicle.year && 
              v.brand.toLowerCase() === guestVehicle.brand.toLowerCase() && 
              v.model.toLowerCase() === guestVehicle.model.toLowerCase()
            );
            if (!exists && savedVehicles.length < maxVehicles) {
              addSavedVehicle(guestVehicle);
            }
          }
        }
      } catch (e) {
        // Ignorar
      }
    }
  }, [isAuthenticated]);

  const refreshGarage = async () => {
    if (!isAuthenticated) return;
    try {
      setIsLoadingGarage(true);
      const res = await axios.get('/api/user/vehicles');
      if (Array.isArray(res.data)) {
        setSavedVehicles(res.data);
      }
    } catch (err) {
      console.error('Error refreshing user garage', err);
    } finally {
      setIsLoadingGarage(false);
    }
  };

  const setVehicle = (v: Vehicle | null) => {
    setVehicleState(v);
    if (v) {
      try {
        sessionStorage.setItem('active_vehicle', JSON.stringify(v));
      } catch (e) {
        console.error('Failed to set sessionStorage', e);
      }

      // Si está autenticado, intentar registrarlo en su cochera (hasta 5)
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
