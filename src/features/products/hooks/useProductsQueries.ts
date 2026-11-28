import { useCallback } from 'react';
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query';
import { categoryRepository } from '../api/categoryRepository';
import { productKeys } from '../api/productKeys';
import { productRepository } from '../api/productRepository';
import type { ProductsQueryParams } from '../api/productTypes';

export const useProductsQuery = (params: ProductsQueryParams) => {
    return useQuery({
        queryKey: productKeys.list(params),
        queryFn: ({ signal }) => productRepository.getList(params, signal),
        placeholderData: keepPreviousData,
        staleTime: 60_000,
    });
};

export const useCategoriesQuery = () => {
    return useQuery({
        queryKey: productKeys.categories,
        queryFn: ({ signal }) => categoryRepository.getAll(signal),
        staleTime: 30 * 60_000,
    });
};

export const useProductDetailQuery = (productId: number) => {
    return useQuery({
        queryKey: productKeys.detail(productId),
        queryFn: ({ signal }) => productRepository.getById(productId, signal),
        enabled: Number.isInteger(productId) && productId > 0,
        staleTime: 60_000,
    });
};

export const useRelatedProductsQuery = (
    category: string | undefined,
    excludeId: number
) => {
    return useQuery({
        queryKey: productKeys.related(category ?? '', excludeId),
        queryFn: ({ signal }) => productRepository.getByCategory(category!, 5, signal),
        enabled: Boolean(category),
        staleTime: 5 * 60_000,
        select: (products) =>
            products.filter((item) => item.id !== excludeId).slice(0, 4),
    });
};

export const usePrefetchProduct = () => {
    const queryClient = useQueryClient();

    return useCallback(
        (productId: number) => {
            void queryClient.prefetchQuery({
                queryKey: productKeys.detail(productId),
                queryFn: ({ signal }) => productRepository.getById(productId, signal),
                staleTime: 60_000,
            });
        },
        [queryClient]
    );
};