import type { ProductsQueryParams } from './productTypes';

export const productKeys = {
    all: ['products'] as const,
    lists: () => [...productKeys.all, 'list'] as const,
    list: (params: ProductsQueryParams) => [...productKeys.lists(), params] as const,
    details: () => [...productKeys.all, 'detail'] as const,
    detail: (id: number) => [...productKeys.details(), id] as const,
    related: (category: string, excludeId: number) =>
        [...productKeys.all, 'related', category, excludeId] as const,
    categories: ['categories'] as const,
};