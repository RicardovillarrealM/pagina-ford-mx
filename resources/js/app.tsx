import '../css/app.css';
import './bootstrap';

// Prevent Vite from reloading the page when HMR connection is lost/reconnected (e.g. when tab is inactive)
if (import.meta.hot) {
    import.meta.hot.on('vite:beforeFullReload', () => {
        console.warn('[Vite HMR] Full reload prevented to preserve page state/form data.');
        throw new Error('Vite HMR: full reload prevented.');
    });
}

import { createInertiaApp } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createRoot } from 'react-dom/client';
import { CartProvider } from '@/Contexts/CartContext';
import { WishlistProvider } from '@/Contexts/WishListContext';
import { VehicleProvider } from '@/Contexts/VehicleContext';
import { ThemeProvider } from '@/Contexts/ThemeContext';

const appName = 'Ford Zapata';

createInertiaApp({
    title: (title) => `${title} - ${appName}`,
    resolve: (name) =>
        resolvePageComponent(
            `./Pages/${name}.tsx`,
            import.meta.glob('./Pages/**/*.tsx'),
        ),
    setup({ el, App, props }) {
        const root = createRoot(el);

        root.render(
            <ThemeProvider defaultTheme="system" storageKey="vite-ui-theme">
                <CartProvider>
                    <WishlistProvider>
                        <VehicleProvider>
                            <App {...props} />
                        </VehicleProvider>
                    </WishlistProvider>
                </CartProvider>
            </ThemeProvider>
        );
    },
    progress: {
        color: '#4B5563',
    },
});
