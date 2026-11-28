import React, { useEffect, type ReactNode } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import {
    applyThemeToDocument,
    useThemeStore,
} from '../../shared/stores/useThemeStore';
import { queryClient } from './queryClient';

export const AppProviders: React.FC<{ children: ReactNode }> = ({ children }) => {
    const theme = useThemeStore((state) => state.theme);

    useEffect(() => {
        applyThemeToDocument(theme);
    }, [theme]);

    return (
        <QueryClientProvider client={queryClient}>
            {children}
            {import.meta.env.DEV && <ReactQueryDevtools initialIsOpen={false} />}
        </QueryClientProvider>
    );
};