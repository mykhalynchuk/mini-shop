import { create } from 'zustand';

export type ToastType = 'success' | 'error' | 'info';

export interface ToastItem {
    id: string;
    message: string;
    type: ToastType;
}

interface ToastState {
    toasts: ToastItem[];
    addToast: (message: string, type?: ToastType) => void;
    removeToast: (id: string) => void;
}

const toastTimers = new Map<string, ReturnType<typeof setTimeout>>();

export const useToastStore = create<ToastState>((set, get) => ({
    toasts: [],

    addToast: (message, type = 'info') => {
        const id =
            typeof crypto !== 'undefined' && 'randomUUID' in crypto
                ? crypto.randomUUID()
                : `${Date.now()}-${Math.random()}`;

        set((state) => ({
            toasts: [...state.toasts.slice(-3), { id, message, type }],
        }));

        const timerId = setTimeout(() => {
            get().removeToast(id);
        }, 3500);

        toastTimers.set(id, timerId);
    },

    removeToast: (id) => {
        const timerId = toastTimers.get(id);
        if (timerId) {
            clearTimeout(timerId);
            toastTimers.delete(id);
        }

        set((state) => ({
            toasts: state.toasts.filter((toast) => toast.id !== id),
        }));
    },
}));