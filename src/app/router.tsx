import { createBrowserRouter, redirect } from 'react-router';
import { NotFoundPage } from '../pages/NotFoundPage';
import { ProductDetailsPage } from '../pages/ProductDetailsPage';
import { ProductsPage } from '../pages/ProductsPage';
import { WishlistPage } from '../pages/WishlistPage';
import { MainLayout } from './layouts/MainLayout';
import { LazyCartPage, LazyCreateProductPage } from './lazyPages';

export const router = createBrowserRouter([
    {
        path: '/',
        Component: MainLayout,
        children: [
            {
                index: true,
                loader: () => redirect('/products'),
            },
            {
                path: 'products',
                Component: ProductsPage,
            },
            {
                path: 'products/new',
                Component: LazyCreateProductPage,
            },
            {
                path: 'products/:productId',
                Component: ProductDetailsPage,
            },
            {
                path: 'wishlist',
                Component: WishlistPage,
            },
            {
                path: 'cart',
                Component: LazyCartPage,
            },
            {
                path: '*',
                Component: NotFoundPage,
            },
        ],
    },
]);