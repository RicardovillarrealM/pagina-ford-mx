import { ReactNode } from 'react';
import Modal from './Modal';

interface ConfirmDialogProps {
    show: boolean;
    title: string;
    description?: ReactNode;
    confirmText?: string;
    cancelText?: string;
    onConfirm: () => void;
    onCancel: () => void;
}

export default function ConfirmDialog({
    show,
    title,
    description,
    confirmText = 'Aceptar',
    cancelText = 'Cancelar',
    onConfirm,
    onCancel,
}: ConfirmDialogProps) {
    return (
        <Modal show={show} onClose={onCancel} maxWidth="sm">
            <div className="p-6 space-y-4">
                <div className="flex items-start gap-4">
                    <div className="mt-1 flex h-11 w-11 items-center justify-center rounded-full bg-indigo-100 text-indigo-600">
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="h-6 w-6"
                            aria-hidden="true"
                        >
                            <path d="M12 8v4" />
                            <path d="M12 16h.01" />
                            <circle cx="12" cy="12" r="9" />
                        </svg>
                    </div>
                    <div className="space-y-1">
                        <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
                        {description ? (
                            <div className="text-sm text-gray-600 leading-relaxed">{description}</div>
                        ) : null}
                    </div>
                </div>

                <div className="flex justify-end gap-3 pt-2">
                    <button
                        type="button"
                        onClick={onCancel}
                        className="rounded-lg px-4 py-2 text-sm font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                    >
                        {cancelText}
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        className="rounded-lg px-4 py-2 text-sm font-semibold text-white bg-[#DF0A22] hover:bg-[#04024a] focus:outline-none focus:ring-2 focus:ring-[#DF0A22] focus:ring-offset-2"
                    >
                        {confirmText}
                    </button>
                </div>
            </div>
        </Modal>
    );
}
