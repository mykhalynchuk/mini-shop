import React from 'react';
import { useToastStore } from '../../stores/useToastStore';
import './ToastContainer.scss';

export const ToastContainer: React.FC = () => {
    const toasts = useToastStore((state) => state.toasts);
    const removeToast = useToastStore((state) => state.removeToast);

    if (toasts.length === 0) return null;

    return (
        <div className="toast-container" aria-live="polite" aria-atomic="false">
            {toasts.map((toast) => (
                <div
                    key={toast.id}
                    className={`toast-container__item toast-container__item--${toast.type}`}
                    role="status"
                >
                    <span className="toast-container__message">{toast.message}</span>
                    <button
                        type="button"
                        className="toast-container__close"
                        onClick={() => removeToast(toast.id)}
                        aria-label="Закрити сповіщення"
                    >
                        ×
                    </button>
                </div>
            ))}
        </div>
    );
};