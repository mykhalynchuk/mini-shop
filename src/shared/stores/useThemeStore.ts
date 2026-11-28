import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type ThemeMode = 'light' | 'dark';

interface ThemeState {
    theme: ThemeMode;
    toggleTheme: () => void;
    setTheme: (theme: ThemeMode) => void;
}

export const applyThemeToDocument = (theme: ThemeMode): void => {
    document.documentElement.setAttribute('data-theme', theme);
};

export const useThemeStore = create<ThemeState>()(
    persist(
        (set) => ({
            theme: 'light',
            toggleTheme: () =>
                set((state) => {
                    const nextTheme: ThemeMode = state.theme === 'light' ? 'dark' : 'light';
                    applyThemeToDocument(nextTheme);
                    return { theme: nextTheme };
                }),
            setTheme: (theme) => {
                applyThemeToDocument(theme);
                set({ theme });
            },
        }),
        {
            name: 'mini-shop-theme',
            onRehydrateStorage: () => (state) => {
                if (state) {
                    applyThemeToDocument(state.theme);
                }
            },
        }
    )
);