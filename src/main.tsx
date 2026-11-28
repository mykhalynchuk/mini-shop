import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import {
    applyThemeToDocument,
    useThemeStore,
} from './shared/stores/useThemeStore';
import './shared/styles/global.scss';

applyThemeToDocument(useThemeStore.getState().theme);

createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <App />
    </StrictMode>
);