import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export interface Vehicle {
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
  addSavedVehicle: (vehicle: Vehicle) => void;
  removeSavedVehicle: (index: number) => void;
}

const VehicleContext = createContext<VehicleContextType | undefined>(undefined);

export function VehicleProvider({ children }: { children: ReactNode }) {
  const [vehicle, setVehicleState] = useState<Vehicle | null>(null);
  const [savedVehicles, setSavedVehicles] = useState<Vehicle[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem('my_garage_vehicle') || sessionStorage.getItem('my_garage_vehicle');
    if (stored) {
      try {
        setVehicleState(JSON.parse(stored));
      } catch (e) {
        console.error('Failed to parse stored vehicle', e);
      }
    }

    const storedGarage = localStorage.getItem('my_garage_saved');
    if (storedGarage) {
      try {
        setSavedVehicles(JSON.parse(storedGarage));
      } catch (e) {
        console.error('Failed to parse stored garage', e);
      }
    }
  }, []);

  const setVehicle = (v: Vehicle | null) => {
    setVehicleState(v);
    if (v) {
      localStorage.setItem('my_garage_vehicle', JSON.stringify(v));
      sessionStorage.setItem('my_garage_vehicle', JSON.stringify(v));
      addSavedVehicle(v); // Auto-save to history when selecting
    } else {
      localStorage.removeItem('my_garage_vehicle');
      sessionStorage.removeItem('my_garage_vehicle');
    }
  };

  const addSavedVehicle = (v: Vehicle) => {
    setSavedVehicles(prev => {
      // Prevent duplicates
      const exists = prev.some(existing =>
        existing.year === v.year &&
        existing.brand === v.brand &&
        existing.model === v.model &&
        existing.version === v.version
      );
      if (exists) return prev;

      const newGarage = [v, ...prev];
      localStorage.setItem('my_garage_saved', JSON.stringify(newGarage));
      return newGarage;
    });
  };

  const removeSavedVehicle = (index: number) => {
    setSavedVehicles(prev => {
      const newGarage = prev.filter((_, i) => i !== index);
      localStorage.setItem('my_garage_saved', JSON.stringify(newGarage));
      return newGarage;
    });
  };

  const clearVehicle = () => setVehicle(null);

  return (
    <VehicleContext.Provider value={{ vehicle, setVehicle, clearVehicle, savedVehicles, addSavedVehicle, removeSavedVehicle }}>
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
