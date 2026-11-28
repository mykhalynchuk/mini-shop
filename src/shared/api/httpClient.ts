import axios from 'axios';

export class AppApiError extends Error {
    readonly status?: number;
    readonly code?: string;

    constructor(message: string, status?: number, code?: string) {
        super(message);
        this.name = 'AppApiError';
        this.status = status;
        this.code = code;
    }
}

export const httpClient = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'https://dummyjson.com',
    timeout: 10_000,
    headers: {
        'Content-Type': 'application/json',
    },
});

httpClient.interceptors.response.use(
    (response) => response,
    (error: unknown) => {
        if (axios.isCancel(error)) {
            return Promise.reject(error);
        }

        if (axios.isAxiosError(error)) {
            const status = error.response?.status;
            const serverMessage =
                typeof error.response?.data === 'object' &&
                error.response?.data !== null &&
                'message' in error.response.data
                    ? String((error.response.data as { message: unknown }).message)
                    : null;

            const message =
                serverMessage ??
                (error.code === 'ECONNABORTED'
                    ? 'Перевищено час очікування відповіді сервера.'
                    : !error.response
                        ? 'Немає зʼєднання з сервером. Перевірте інтернет.'
                        : `Помилка сервера (HTTP ${status}).`);

            return Promise.reject(new AppApiError(message, status, error.code));
        }

        return Promise.reject(new AppApiError('Невідома помилка під час запиту.'));
    }
);