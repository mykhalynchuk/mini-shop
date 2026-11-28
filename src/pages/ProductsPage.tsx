import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { useCartStore } from '../features/cart/store/useCartStore';
import type {
    Product,
    ProductSortField,
    SortOrder,
} from '../features/products/api/productTypes';
import { ProductCard } from '../features/products/components/ProductCard';
import {
    useCategoriesQuery,
    useProductsQuery,
} from '../features/products/hooks/useProductsQueries';
import { useWishlistStore } from '../features/wishlist/store/useWishlistStore';
import { AsyncStateView } from '../shared/components/AsyncState/AsyncStateView';
import { Pagination } from '../shared/components/Pagination/Pagination';
import { useDebounce } from '../shared/hooks/useDebounce';
import { useToastStore } from '../shared/stores/useToastStore';
import './ProductsPage.scss';

const PAGE_LIMIT = 12;
const VALID_SORT_FIELDS: ProductSortField[] = ['title', 'price', 'rating'];
const VALID_SORT_ORDERS: SortOrder[] = ['asc', 'desc'];

export const ProductsPage: React.FC = () => {
    const [searchParams, setSearchParams] = useSearchParams();

    const urlSearch = searchParams.get('q') ?? '';
    const category = searchParams.get('category') ?? '';

    const rawSortBy = searchParams.get('sortBy') as ProductSortField | null;
    const rawOrder = searchParams.get('order') as SortOrder | null;
    const sortBy =
        rawSortBy && VALID_SORT_FIELDS.includes(rawSortBy) ? rawSortBy : undefined;
    const order =
        sortBy && rawOrder && VALID_SORT_ORDERS.includes(rawOrder)
            ? rawOrder
            : sortBy
                ? 'asc'
                : undefined;

    const rawPage = Number(searchParams.get('page'));
    const page = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1;

    const [searchInput, setSearchInput] = useState(urlSearch);
    const [prevUrlSearch, setPrevUrlSearch] = useState(urlSearch);
    if (urlSearch !== prevUrlSearch) {
        setPrevUrlSearch(urlSearch);
        setSearchInput(urlSearch);
    }

    const debouncedSearch = useDebounce(searchInput, 350);

    useEffect(() => {
        const normalized = debouncedSearch.trim();
        setSearchParams(
            (prev) => {
                const current = prev.get('q') ?? '';
                if (current === normalized) return prev;

                const next = new URLSearchParams(prev);
                if (normalized) {
                    next.set('q', normalized);
                } else {
                    next.delete('q');
                }
                next.delete('page');
                return next;
            },
            { replace: true }
        );
    }, [debouncedSearch, setSearchParams]);

    const {
        data,
        isPending,
        isError,
        error,
        isPlaceholderData,
        refetch,
    } = useProductsQuery({
        page,
        limit: PAGE_LIMIT,
        search: urlSearch || undefined,
        category: category || undefined,
        sortBy,
        order,
    });

    const { data: categories = [], isLoading: isCategoriesLoading } =
        useCategoriesQuery();

    const cartItems = useCartStore((state) => state.items);
    const addToCart = useCartStore((state) => state.addItem);
    const wishlistItems = useWishlistStore((state) => state.items);
    const toggleWishlist = useWishlistStore((state) => state.toggleItem);
    const addToast = useToastStore((state) => state.addToast);

    const wishlistIds = useMemo(
        () => new Set(wishlistItems.map((item) => item.id)),
        [wishlistItems]
    );

    const cartQuantities = useMemo(
        () => new Map(cartItems.map((item) => [item.product.id, item.quantity])),
        [cartItems]
    );

    const handleCategoryChange = (nextCategory: string) => {
        const next = new URLSearchParams(searchParams);
        if (nextCategory) {
            next.set('category', nextCategory);
        } else {
            next.delete('category');
        }
        next.delete('page');
        setSearchParams(next, { replace: true });
    };

    const handleSortChange = (value: string) => {
        const next = new URLSearchParams(searchParams);
        if (!value) {
            next.delete('sortBy');
            next.delete('order');
        } else {
            const [nextSortBy, nextOrder] = value.split(':');
            next.set('sortBy', nextSortBy);
            next.set('order', nextOrder);
        }
        next.delete('page');
        setSearchParams(next, { replace: true });
    };

    const handlePageChange = (nextPage: number) => {
        const next = new URLSearchParams(searchParams);
        if (nextPage <= 1) {
            next.delete('page');
        } else {
            next.set('page', String(nextPage));
        }
        setSearchParams(next);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleResetFilters = () => {
        setSearchInput('');
        setSearchParams({}, { replace: true });
    };

    const handleAddToCart = (product: Product) => {
        addToCart(product, 1);
        addToast(`«${product.title}» додано до кошика`, 'success');
    };

    const handleToggleWishlist = (product: Product) => {
        const added = toggleWishlist(product);
        addToast(
            added
                ? `«${product.title}» додано в обране`
                : `«${product.title}» видалено з обраного`,
            'info'
        );
    };

    const hasActiveFilters = Boolean(urlSearch || category || sortBy);
    const currentSortValue = sortBy && order ? `${sortBy}:${order}` : '';

    return (
        <section className="products-page">
            <header className="products-page__header">
                <div>
                    <h1 className="products-page__title">Каталог товарів</h1>
                    <p className="products-page__subtitle">
                        {data
                            ? `Знайдено товарів: ${data.total}`
                            : 'Обирайте товари, додавайте у кошик або обране'}
                    </p>
                </div>

                <Link to="/products/new" className="products-page__create-btn">
                    + Додати товар
                </Link>
            </header>

            <div className="products-page__toolbar" role="search" aria-label="Фільтри каталогу">
                <div className="products-page__control products-page__control--search">
                    <label className="products-page__label" htmlFor="catalog-search">
                        Пошук
                    </label>
                    <input
                        id="catalog-search"
                        type="search"
                        className="products-page__input"
                        placeholder="Назва, опис або бренд..."
                        value={searchInput}
                        onChange={(e) => setSearchInput(e.target.value)}
                    />
                </div>

                <div className="products-page__control">
                    <label className="products-page__label" htmlFor="catalog-category">
                        Категорія
                    </label>
                    <select
                        id="catalog-category"
                        className="products-page__select"
                        value={category}
                        onChange={(e) => handleCategoryChange(e.target.value)}
                        disabled={isCategoriesLoading}
                    >
                        <option value="">Усі категорії</option>
                        {categories.map((cat) => (
                            <option key={cat.slug} value={cat.slug}>
                                {cat.name}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="products-page__control">
                    <label className="products-page__label" htmlFor="catalog-sort">
                        Сортування
                    </label>
                    <select
                        id="catalog-sort"
                        className="products-page__select"
                        value={currentSortValue}
                        onChange={(e) => handleSortChange(e.target.value)}
                    >
                        <option value="">За замовчуванням</option>
                        <option value="price:asc">Ціна: від дешевших</option>
                        <option value="price:desc">Ціна: від дорожчих</option>
                        <option value="rating:desc">Рейтинг: найвищий</option>
                        <option value="title:asc">Назва: A → Z</option>
                        <option value="title:desc">Назва: Z → A</option>
                    </select>
                </div>

                {hasActiveFilters && (
                    <button
                        type="button"
                        className="products-page__reset-btn"
                        onClick={handleResetFilters}
                    >
                        Скинути фільтри
                    </button>
                )}
            </div>

            {isPending && (
                <AsyncStateView
                    variant="loading"
                    title="Завантажуємо каталог..."
                    description="Отримуємо актуальний список товарів із сервера."
                />
            )}

            {isError && (
                <AsyncStateView
                    variant="error"
                    title="Не вдалося завантажити каталог"
                    description={
                        error instanceof Error
                            ? error.message
                            : 'Перевірте інтернет-зʼєднання та спробуйте ще раз.'
                    }
                    onRetry={() => void refetch()}
                />
            )}

            {!isPending && !isError && data && data.items.length === 0 && (
                <AsyncStateView
                    variant="empty"
                    title="Товарів не знайдено"
                    description={
                        hasActiveFilters
                            ? 'За вашим запитом чи фільтрами немає результатів. Спробуйте змінити критерії.'
                            : 'Каталог наразі порожній.'
                    }
                    actionLabel={hasActiveFilters ? 'Скинути фільтри' : undefined}
                    onAction={hasActiveFilters ? handleResetFilters : undefined}
                />
            )}

            {!isPending && !isError && data && data.items.length > 0 && (
                <>
                    <div
                        className={`products-page__grid ${
                            isPlaceholderData ? 'products-page__grid--fetching' : ''
                        }`}
                    >
                        {data.items.map((product) => (
                            <ProductCard
                                key={product.id}
                                product={product}
                                isWishlisted={wishlistIds.has(product.id)}
                                cartQuantity={cartQuantities.get(product.id) ?? 0}
                                onToggleWishlist={handleToggleWishlist}
                                onAddToCart={handleAddToCart}
                            />
                        ))}
                    </div>

                    <Pagination
                        currentPage={data.page}
                        totalPages={data.totalPages}
                        onPageChange={handlePageChange}
                        disabled={isPlaceholderData}
                    />
                </>
            )}
        </section>
    );
};