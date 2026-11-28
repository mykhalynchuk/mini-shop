import React, { Suspense, lazy } from 'react';
import { AsyncStateView } from '../shared/components/AsyncState/AsyncStateView';

const CartPage = lazy(() => import('../pages/CartPage'));
const CreateProductPage = lazy(() => import('../pages/CreateProductPage'));

export const LazyCartPage: React.FC = () => (
    <Suspense
        fallback={<AsyncStateView variant="loading" title="Завантаження кошика..." />}
    >
        <CartPage />
    </Suspense>
);

export const LazyCreateProductPage: React.FC = () => (
    <Suspense
        fallback={<AsyncStateView variant="loading" title="Завантаження форми..." />}
    >
        <CreateProductPage />
    </Suspense>
);