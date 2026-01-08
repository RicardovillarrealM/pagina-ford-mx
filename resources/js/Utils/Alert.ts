import Swal, { SweetAlertIcon, SweetAlertResult } from 'sweetalert2';

interface AlertOptions {
    title: string;
    text: string;
    icon?: SweetAlertIcon;
    showCancelButton?: boolean;
    confirmButtonText?: string;
    cancelButtonText?: string;
    confirmButtonColor?: string; // Optional override
    cancelButtonColor?: string; // Optional override
}

/**
 * Wrapper for SweetAlert2 to ensure consistent Dark Mode styling.
 * 
 * Usage:
 * showAlert({
 *   title: '¿Estás seguro?',
 *   text: 'Esta acción no se puede deshacer',
 *   icon: 'warning',
 *   showCancelButton: true
 * }).then((result) => { ... });
 */
export const showAlert = ({
    title,
    text,
    icon = 'info',
    showCancelButton = false,
    confirmButtonText = 'Aceptar',
    cancelButtonText = 'Cancelar',
    confirmButtonColor,
    cancelButtonColor
}: AlertOptions): Promise<SweetAlertResult> => {

    return Swal.fire({
        title,
        text,
        icon,
        showCancelButton,
        confirmButtonText,
        cancelButtonText,
        // Default colors if not provided
        confirmButtonColor: confirmButtonColor || '#4f46e5', // Indigo-600
        cancelButtonColor: cancelButtonColor || '#ef4444', // Red-500

        // Custom classes for Tailwind Dark Mode support
        customClass: {
            popup: 'dark:bg-gray-800 dark:text-white',
            title: 'dark:text-white',
            htmlContainer: 'dark:text-gray-300',
            confirmButton: 'px-4 py-2 rounded-lg',
            cancelButton: 'px-4 py-2 rounded-lg'
        },
        buttonsStyling: true // Keep true to allow style overrides via customClass if needed, or set false to fully control with Tailwind
    });
};

/**
 * Helper specifically for simple Toast/Success notifications
 */
export const showToast = (title: string, icon: SweetAlertIcon = 'success') => {
    const Toast = Swal.mixin({
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 3000,
        timerProgressBar: true,
        didOpen: (toast) => {
            toast.addEventListener('mouseenter', Swal.stopTimer);
            toast.addEventListener('mouseleave', Swal.resumeTimer);
        },
        customClass: {
            popup: 'dark:bg-gray-800 dark:text-white bg-white'
        }
    });

    return Toast.fire({
        icon,
        title
    });
};
