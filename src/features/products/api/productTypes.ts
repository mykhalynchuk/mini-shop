export interface ProductDto {
    id: number;
    title: string;
    description: string;
    category: string;
    price: number;
    discountPercentage?: number;
    rating: number;
    stock: number;
    brand?: string;
    thumbnail: string;
    images?: string[];
    sku?: string;
    warrantyInformation?: string;
    shippingInformation?: string;
}

export interface ProductsResponseDto {
    products: ProductDto[];
    total: number;
    skip: number;
    limit: number;
}

export interface CategoryDto {
    slug: string;
    name: string;
    url: string;
}

export interface Product {
    id: number;
    title: string;
    description: string;
    category: string;
    brand: string;
    price: number;
    discountPercentage: number;
    discountedPrice: number;
    rating: number;
    stock: number;
    inStock: boolean;
    thumbnail: string;
    images: string[];
    sku: string;
    warranty: string;
    shipping: string;
}

export interface Category {
    slug: string;
    name: string;
}

export interface PaginatedProducts {
    items: Product[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}

export type ProductSortField = 'title' | 'price' | 'rating';
export type SortOrder = 'asc' | 'desc';

export interface ProductsQueryParams {
    page: number;
    limit: number;
    search?: string;
    category?: string;
    sortBy?: ProductSortField;
    order?: SortOrder;
}

export interface CreateProductInput {
    title: string;
    description: string;
    category: string;
    brand: string;
    price: number;
    stock: number;
    thumbnail?: string;
}