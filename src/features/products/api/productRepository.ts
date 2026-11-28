import { httpClient } from '../../../shared/api/httpClient';
import type {
    CreateProductInput,
    PaginatedProducts,
    Product,
    ProductDto,
    ProductSortField,
    ProductsQueryParams,
    ProductsResponseDto,
    SortOrder,
} from './productTypes';

const FALLBACK_IMAGE = 'https://dummyjson.com/image/400x400/e2e8f0/475569?text=Mini+Shop';

const mapProductDtoToDomain = (dto: ProductDto): Product => {
    const discount = dto.discountPercentage ?? 0;
    const rawDiscounted = dto.price * (1 - discount / 100);
    const discountedPrice = Math.round(rawDiscounted * 100) / 100;
    const thumbnail = dto.thumbnail || FALLBACK_IMAGE;
    const images = dto.images && dto.images.length > 0 ? dto.images : [thumbnail];

    return {
        id: dto.id,
        title: dto.title,
        description: dto.description || 'Опис товару відсутній.',
        category: dto.category || 'general',
        brand: dto.brand?.trim() || 'Generic',
        price: dto.price,
        discountPercentage: Math.round(discount),
        discountedPrice,
        rating: dto.rating ?? 0,
        stock: dto.stock ?? 0,
        inStock: (dto.stock ?? 0) > 0,
        thumbnail,
        images,
        sku: dto.sku || `SKU-${dto.id}`,
        warranty: dto.warrantyInformation || '1 рік стандартної гарантії',
        shipping: dto.shippingInformation || 'Доставка протягом 2–3 робочих днів',
    };
};

const sortProducts = (
    items: Product[],
    sortBy?: ProductSortField,
    order: SortOrder = 'asc'
): Product[] => {
    if (!sortBy) return items;

    const direction = order === 'desc' ? -1 : 1;

    return [...items].sort((a, b) => {
        if (sortBy === 'title') {
            return a.title.localeCompare(b.title) * direction;
        }
        return (a[sortBy] - b[sortBy]) * direction;
    });
};

export const productRepository = {
    getList: async (
        params: ProductsQueryParams,
        signal?: AbortSignal
    ): Promise<PaginatedProducts> => {
        const { page, limit, search, category, sortBy, order } = params;
        const normalizedSearch = search?.trim() ?? '';
        const normalizedCategory = category?.trim() ?? '';
        const skip = (page - 1) * limit;

         if (normalizedCategory && normalizedSearch) {
            const { data } = await httpClient.get<ProductsResponseDto>(
                `/products/category/${encodeURIComponent(normalizedCategory)}`,
                {
                    params: { limit: 100, skip: 0 },
                    signal,
                }
            );

            const needle = normalizedSearch.toLowerCase();
            const mapped = data.products
                .map(mapProductDtoToDomain)
                .filter(
                    (product) =>
                        product.title.toLowerCase().includes(needle) ||
                        product.description.toLowerCase().includes(needle) ||
                        product.brand.toLowerCase().includes(needle)
                );

            const sorted = sortProducts(mapped, sortBy, order);
            const pagedItems = sorted.slice(skip, skip + limit);
            const total = sorted.length;

            return {
                items: pagedItems,
                total,
                page,
                limit,
                totalPages: Math.max(1, Math.ceil(total / limit)),
            };
        }

        const queryParams: Record<string, string | number> = { limit, skip };
        if (sortBy) {
            queryParams.sortBy = sortBy;
            queryParams.order = order ?? 'asc';
        }

        let endpoint = '/products';
        if (normalizedCategory) {
            endpoint = `/products/category/${encodeURIComponent(normalizedCategory)}`;
        } else if (normalizedSearch) {
            endpoint = '/products/search';
            queryParams.q = normalizedSearch;
        }

        const { data } = await httpClient.get<ProductsResponseDto>(endpoint, {
            params: queryParams,
            signal,
        });

        return {
            items: data.products.map(mapProductDtoToDomain),
            total: data.total,
            page,
            limit,
            totalPages: Math.max(1, Math.ceil(data.total / limit)),
        };
    },

    getById: async (id: number, signal?: AbortSignal): Promise<Product> => {
        const { data } = await httpClient.get<ProductDto>(`/products/${id}`, { signal });
        return mapProductDtoToDomain(data);
    },

    getByCategory: async (
        category: string,
        limit = 5,
        signal?: AbortSignal
    ): Promise<Product[]> => {
        const { data } = await httpClient.get<ProductsResponseDto>(
            `/products/category/${encodeURIComponent(category)}`,
            {
                params: { limit },
                signal,
            }
        );
        return data.products.map(mapProductDtoToDomain);
    },

    create: async (input: CreateProductInput): Promise<Product> => {
        const { data } = await httpClient.post<ProductDto>('/products/add', {
            title: input.title,
            description: input.description,
            category: input.category,
            brand: input.brand,
            price: input.price,
            stock: input.stock,
            thumbnail: input.thumbnail || FALLBACK_IMAGE,
            rating: 5,
            discountPercentage: 0,
        });

        return mapProductDtoToDomain({
            ...data,
            description: input.description,
            category: input.category,
            brand: input.brand,
            price: input.price,
            stock: input.stock,
            thumbnail: input.thumbnail || data.thumbnail || FALLBACK_IMAGE,
            rating: data.rating ?? 5,
        });
    },
};