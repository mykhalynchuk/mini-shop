import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { useCartStore } from '../features/cart/store/useCartStore';
import type { Product } from '../features/products/api/productTypes';
import { ProductCard } from '../features/products/components/ProductCard';
import { useWishlistStore } from '../features/wishlist/store/useWishlistStore';
import { AsyncStateView } from '../shared/components/AsyncState/AsyncStateView';
import { useToastStore } from '../shared/stores/useToastStore';
import './WishlistPage.scss';

export const WishlistPage: React.FC = () => {
    const navigate = useNavigate();
    const [isConfirmingClear, setIsConfirmingClear] = useState(false);

    const wishlistItems = useWishlistStore((state) => state.items);
    const toggleWishlist = useWishlistStore((state) => state.toggleItem);
    const clearWishlist = useWishlistStore((state) => state.clearWishlist);

    const cartItems = useCartStore((state) => state.items);
    const addToCart = useCartStore((state) => state.addItem);
    const addToast = useToastStore((state) => state.addToast);

    const cartQuantities = useMemo(
        () => new Map(cartItems.map((item) => [item.product.id, item.quantity])),
        [cartItems]
    );

    const handleAddToCart = (product: Product) => {
        addToCart(product, 1);
        addToast(`«${product.title}» додано до кошика`, 'success');
    };

    const handleToggleWishlist = (product: Product) => {
        toggleWishlist(product);
        addToast(`«${product.title}» видалено з обраного`, 'info');
    };

    const handleMoveAllToCart = () => {
        const available = wishlistItems.filter((item) => item.inStock);
        if (available.length === 0) {
            addToast('Немає товарів у наявності для додавання в кошик', 'info');
            return;
        }

        available.forEach((product) => addToCart(product, 1));
        addToast(`Додано до кошика товарів: ${available.length}`, 'success');
    };

    const handleConfirmClear = () => {
        clearWishlist();
        setIsConfirmingClear(false);
        addToast('Список обраного очищено', 'info');
    };

    return (
        <section className="wishlist-page">
            <header className="wishlist-page__header">
                <div>
                    <h1 className="wishlist-page__title">Обрані товари</h1>
                    <p className="wishlist-page__subtitle">
                        Збережено позицій: {wishlistItems.length} (зберігається локально у
                        браузері)
                    </p>
                </div>

                {wishlistItems.length > 0 && (
                    <div className="wishlist-page__actions">
                        <button
                            type="button"
                            className="wishlist-page__btn wishlist-page__btn--primary"
                            onClick={handleMoveAllToCart}
                        >
                            Додати все в кошик
                        </button>

                        {isConfirmingClear ? (
                            <div className="wishlist-page__confirm" role="alert">
                                <span>Очистити?</span>
                                <button
                                    type="button"
                                    className="wishlist-page__btn wishlist-page__btn--danger"
                                    onClick={handleConfirmClear}
                                >
                                    Так
                                </button>
                                <button
                                    type="button"
                                    className="wishlist-page__btn wishlist-page__btn--secondary"
                                    onClick={() => setIsConfirmingClear(false)}
                                >
                                    Ні
                                </button>
                            </div>
                        ) : (
                            <button
                                type="button"
                                className="wishlist-page__btn wishlist-page__btn--secondary"
                                onClick={() => setIsConfirmingClear(true)}
                            >
                                Очистити список
                            </button>
                        )}
                    </div>
                )}
            </header>

            {wishlistItems.length === 0 ? (
                <AsyncStateView
                    variant="empty"
                    title="Список обраного порожній"
                    description="Натискайте ♡ на картках товарів, щоб зберегти цікаві позиції на потім."
                    actionLabel="Перейти до каталогу"
                    onAction={() => navigate('/products')}
                />
            ) : (
                <div className="wishlist-page__grid">
                    {wishlistItems.map((product) => (
                        <ProductCard
                            key={product.id}
                            product={product}
                            isWishlisted
                            cartQuantity={cartQuantities.get(product.id) ?? 0}
                            onToggleWishlist={handleToggleWishlist}
                            onAddToCart={handleAddToCart}
                        />
                    ))}
                </div>
            )}
        </section>
    );
};