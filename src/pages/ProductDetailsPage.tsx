import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { useCartStore } from '../features/cart/store/useCartStore';
import type { Product } from '../features/products/api/productTypes';
import { ProductCard } from '../features/products/components/ProductCard';
import {
    useProductDetailQuery,
    useRelatedProductsQuery,
} from '../features/products/hooks/useProductsQueries';
import { useWishlistStore } from '../features/wishlist/store/useWishlistStore';
import { AsyncStateView } from '../shared/components/AsyncState/AsyncStateView';
import { useToastStore } from '../shared/stores/useToastStore';
import './ProductDetailsPage.scss';

export const ProductDetailsPage: React.FC = () => {
    const { productId } = useParams<{ productId: string }>();
    const navigate = useNavigate();

    const numericId = Number(productId);
    const isValidId = Boolean(productId) && Number.isInteger(numericId) && numericId > 0;

    const {
        data: product,
        isPending,
        isError,
        error,
        refetch,
    } = useProductDetailQuery(isValidId ? numericId : -1);

    const {
        data: relatedProducts = [],
        isPending: isRelatedPending,
        isError: isRelatedError,
        refetch: refetchRelated,
    } = useRelatedProductsQuery(product?.category, numericId);

    const [prevRouteId, setPrevRouteId] = useState(productId);
    const [selectedImage, setSelectedImage] = useState<string | null>(null);
    const [quantity, setQuantity] = useState(1);

    if (productId !== prevRouteId) {
        setPrevRouteId(productId);
        setSelectedImage(null);
        setQuantity(1);
    }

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

    const handleAddProductToCart = (item: Product, qty = 1) => {
        addToCart(item, qty);
        addToast(`«${item.title}» (${qty} шт.) додано до кошика`, 'success');
    };

    const handleToggleWishlist = (item: Product) => {
        const added = toggleWishlist(item);
        addToast(
            added
                ? `«${item.title}» додано в обране`
                : `«${item.title}» видалено з обраного`,
            'info'
        );
    };

    if (!isValidId) {
        return (
            <section className="product-details">
                <AsyncStateView
                    variant="error"
                    title="Некоректний ідентифікатор товару"
                    description="Перевірте посилання або поверніться до каталогу товарів."
                    actionLabel="До каталогу"
                    onAction={() => navigate('/products')}
                />
            </section>
        );
    }

    if (isPending) {
        return (
            <section className="product-details">
                <AsyncStateView
                    variant="loading"
                    title="Завантажуємо товар..."
                    description="Отримуємо характеристики та фотографії."
                />
            </section>
        );
    }

    if (isError || !product) {
        return (
            <section className="product-details">
                <AsyncStateView
                    variant="error"
                    title="Не вдалося завантажити товар"
                    description={
                        error instanceof Error
                            ? error.message
                            : 'Товар не знайдено або виникла помилка мережі.'
                    }
                    onRetry={() => void refetch()}
                    actionLabel="До каталогу"
                    onAction={() => navigate('/products')}
                />
            </section>
        );
    }

    const activeImage = selectedImage ?? product.images[0] ?? product.thumbnail;
    const currentCartQty = cartQuantities.get(product.id) ?? 0;
    const remainingStock = Math.max(0, product.stock - currentCartQty);
    const isWishlisted = wishlistIds.has(product.id);
    const safeQuantity = remainingStock > 0 ? Math.min(quantity, remainingStock) : 1;

    return (
        <section className="product-details">
            <nav className="product-details__breadcrumbs" aria-label="Навігаційний шлях">
                <Link to="/products" className="product-details__breadcrumb-link">
                    ← Каталог
                </Link>
                <span className="product-details__breadcrumb-sep">/</span>
                <Link
                    to={`/products?category=${encodeURIComponent(product.category)}`}
                    className="product-details__breadcrumb-link product-details__breadcrumb-link--category"
                >
                    {product.category}
                </Link>
            </nav>

            <article className="product-details__card">
                <div className="product-details__gallery">
                    <div className="product-details__main-image-wrap">
                        <img
                            src={activeImage}
                            alt={product.title}
                            className="product-details__main-image"
                        />
                        {product.discountPercentage > 0 && (
                            <span className="product-details__discount-badge">
                                -{product.discountPercentage}%
                            </span>
                        )}
                    </div>

                    {product.images.length > 1 && (
                        <div
                            className="product-details__thumbs"
                            role="list"
                            aria-label="Галерея зображень товару"
                        >
                            {product.images.map((imageUrl, idx) => (
                                <button
                                    key={`${imageUrl}-${idx}`}
                                    type="button"
                                    className={`product-details__thumb-btn ${
                                        activeImage === imageUrl
                                            ? 'product-details__thumb-btn--active'
                                            : ''
                                    }`}
                                    onClick={() => setSelectedImage(imageUrl)}
                                    aria-label={`Показати фото ${idx + 1}`}
                                >
                                    <img
                                        src={imageUrl}
                                        alt=""
                                        className="product-details__thumb-img"
                                    />
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                <div className="product-details__info">
                    <div className="product-details__badges">
                        <span className="product-details__category">{product.category}</span>
                        <span className="product-details__rating">
                            ★ {product.rating.toFixed(1)}
                        </span>
                        <span
                            className={`product-details__stock ${
                                product.inStock
                                    ? 'product-details__stock--in'
                                    : 'product-details__stock--out'
                            }`}
                        >
                            {product.inStock
                                ? `В наявності: ${product.stock} шт.`
                                : 'Немає в наявності'}
                        </span>
                    </div>

                    <h1 className="product-details__title">{product.title}</h1>
                    <p className="product-details__brand">
                        Бренд: <strong>{product.brand}</strong> • Артикул:{' '}
                        <code>{product.sku}</code>
                    </p>

                    <div className="product-details__price-box">
                        <span className="product-details__price">
                            ${product.discountedPrice.toFixed(2)}
                        </span>
                        {product.discountPercentage > 0 && (
                            <span className="product-details__old-price">
                                ${product.price.toFixed(2)}
                            </span>
                        )}
                    </div>

                    <p className="product-details__description">{product.description}</p>

                    <div className="product-details__purchase">
                        <div className="product-details__qty">
                            <button
                                type="button"
                                className="product-details__qty-btn"
                                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                                disabled={remainingStock === 0 || safeQuantity <= 1}
                                aria-label="Зменшити кількість"
                            >
                                −
                            </button>
                            <span className="product-details__qty-value">
                                {safeQuantity}
                            </span>
                            <button
                                type="button"
                                className="product-details__qty-btn"
                                onClick={() =>
                                    setQuantity((q) => Math.min(remainingStock, q + 1))
                                }
                                disabled={
                                    remainingStock === 0 || safeQuantity >= remainingStock
                                }
                                aria-label="Збільшити кількість"
                            >
                                +
                            </button>
                        </div>

                        <button
                            type="button"
                            className="product-details__cart-btn"
                            disabled={!product.inStock || remainingStock === 0}
                            onClick={() => handleAddProductToCart(product, safeQuantity)}
                        >
                            {!product.inStock
                                ? 'Немає в наявності'
                                : remainingStock === 0
                                    ? `Усі ${currentCartQty} шт. вже у кошику`
                                    : `Додати у кошик ($${(
                                        product.discountedPrice * safeQuantity
                                    ).toFixed(2)})`}
                        </button>

                        <button
                            type="button"
                            className={`product-details__wishlist-btn ${
                                isWishlisted
                                    ? 'product-details__wishlist-btn--active'
                                    : ''
                            }`}
                            onClick={() => handleToggleWishlist(product)}
                            aria-pressed={isWishlisted}
                        >
                            {isWishlisted ? '♥ В обраному' : '♡ В обране'}
                        </button>
                    </div>

                    {currentCartQty > 0 && (
                        <div className="product-details__cart-note">
                            У кошику вже {currentCartQty} шт.{' '}
                            <Link to="/cart" className="product-details__cart-link">
                                Перейти до оформлення →
                            </Link>
                        </div>
                    )}

                    <dl className="product-details__specs">
                        <div className="product-details__spec">
                            <dt>Доставка</dt>
                            <dd>{product.shipping}</dd>
                        </div>
                        <div className="product-details__spec">
                            <dt>Гарантія</dt>
                            <dd>{product.warranty}</dd>
                        </div>
                    </dl>
                </div>
            </article>

            <section className="product-details__related" aria-labelledby="related-heading">
                <div className="product-details__related-header">
                    <h2 id="related-heading" className="product-details__related-title">
                        Схожі товари у категорії «{product.category}»
                    </h2>
                    <Link
                        to={`/products?category=${encodeURIComponent(product.category)}`}
                        className="product-details__related-all"
                    >
                        Дивитись усі →
                    </Link>
                </div>

                {isRelatedPending && (
                    <AsyncStateView
                        variant="loading"
                        title="Підбираємо схожі товари..."
                    />
                )}

                {isRelatedError && (
                    <AsyncStateView
                        variant="error"
                        title="Не вдалося завантажити схожі товари"
                        onRetry={() => void refetchRelated()}
                    />
                )}

                {!isRelatedPending && !isRelatedError && relatedProducts.length === 0 && (
                    <AsyncStateView
                        variant="empty"
                        title="Схожих товарів поки немає"
                        description="У цій категорії немає інших позицій."
                    />
                )}

                {!isRelatedPending && !isRelatedError && relatedProducts.length > 0 && (
                    <div className="product-details__related-grid">
                        {relatedProducts.map((related) => (
                            <ProductCard
                                key={related.id}
                                product={related}
                                isWishlisted={wishlistIds.has(related.id)}
                                cartQuantity={cartQuantities.get(related.id) ?? 0}
                                onToggleWishlist={handleToggleWishlist}
                                onAddToCart={(item) => handleAddProductToCart(item, 1)}
                            />
                        ))}
                    </div>
                )}
            </section>
        </section>
    );
};