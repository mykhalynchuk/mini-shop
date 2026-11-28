import React from 'react';
import { Link } from 'react-router';
import type { Product } from '../api/productTypes';
import { usePrefetchProduct } from '../hooks/useProductsQueries';
import './ProductCard.scss';

export interface ProductCardProps {
    product: Product;
    isWishlisted: boolean;
    cartQuantity: number;
    onToggleWishlist: (product: Product) => void;
    onAddToCart: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
                                                            product,
                                                            isWishlisted,
                                                            cartQuantity,
                                                            onToggleWishlist,
                                                            onAddToCart,
                                                        }) => {
    const prefetchProduct = usePrefetchProduct();
    const isAtStockLimit = product.inStock && cartQuantity >= product.stock;

    const handlePrefetch = () => {
        prefetchProduct(product.id);
    };

    return (
        <article
            className="product-card"
            onMouseEnter={handlePrefetch}
            onFocus={handlePrefetch}
        >
            <div className="product-card__media">
                <Link
                    to={`/products/${product.id}`}
                    className="product-card__image-link"
                    aria-label={`Переглянути деталі ${product.title}`}
                >
                    <img
                        src={product.thumbnail}
                        alt={product.title}
                        className="product-card__image"
                        loading="lazy"
                    />
                </Link>

                {product.discountPercentage > 0 && (
                    <span className="product-card__badge">
                        -{product.discountPercentage}%
                    </span>
                )}

                <button
                    type="button"
                    className={`product-card__wishlist-btn ${
                        isWishlisted ? 'product-card__wishlist-btn--active' : ''
                    }`}
                    onClick={() => onToggleWishlist(product)}
                    aria-pressed={isWishlisted}
                    aria-label={
                        isWishlisted
                            ? `Видалити ${product.title} з обраного`
                            : `Додати ${product.title} в обране`
                    }
                    title={isWishlisted ? 'Прибрати з обраного' : 'Додати в обране'}
                >
                    {isWishlisted ? '♥' : '♡'}
                </button>
            </div>

            <div className="product-card__body">
                <div className="product-card__meta">
                    <span className="product-card__category">{product.category}</span>
                    <span
                        className="product-card__rating"
                        aria-label={`Рейтинг ${product.rating.toFixed(1)}`}
                    >
                        ★ {product.rating.toFixed(1)}
                    </span>
                </div>

                <Link
                    to={`/products/${product.id}`}
                    className="product-card__title-link"
                >
                    <h3 className="product-card__title">{product.title}</h3>
                </Link>

                <p className="product-card__brand">{product.brand}</p>

                <div className="product-card__footer">
                    <div className="product-card__prices">
                        <span className="product-card__price">
                            ${product.discountedPrice.toFixed(2)}
                        </span>
                        {product.discountPercentage > 0 && (
                            <span className="product-card__old-price">
                                ${product.price.toFixed(2)}
                            </span>
                        )}
                    </div>

                    <button
                        type="button"
                        className={`product-card__cart-btn ${
                            cartQuantity > 0 ? 'product-card__cart-btn--in-cart' : ''
                        }`}
                        onClick={() => onAddToCart(product)}
                        disabled={!product.inStock || isAtStockLimit}
                    >
                        {!product.inStock
                            ? 'Немає в наявності'
                            : isAtStockLimit
                                ? `Макс. (${cartQuantity})`
                                : cartQuantity > 0
                                    ? `У кошику (${cartQuantity}) +`
                                    : 'У кошик'}
                    </button>
                </div>
            </div>
        </article>
    );
};