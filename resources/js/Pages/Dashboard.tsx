// Dashboard page removed — redirigir al inicio para mantener compatibilidad
import { useEffect } from 'react';

export default function Dashboard() {
    useEffect(() => {
        if (typeof window !== 'undefined') {
            window.location.replace('/');
        }
    }, []);

    return null;
}
