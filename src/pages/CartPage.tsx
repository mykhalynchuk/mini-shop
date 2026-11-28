import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from 'react-router';
import type { OrderConfirmation } from '../features/cart/api/orderTypes';
import { useCheckoutMutation } from '../features/cart/hooks/useCheckoutMutation';
import {
    checkoutSchema,
    type CheckoutFormData,
} from '../features/cart/schemas/checkoutSchema';
import {
    selectCartFinalTotal,
    selectCartOriginalTotal,
    selectCartTotalItems,
    useCartStore,
} from '../features/cart/store/useCartStore';
import { AsyncStateView } from '../shared/components/AsyncState/AsyncStateView';
import { useToastStore } from '../shared/stores/useToastStore';
import './CartPage.scss';

export const CartPage: React.FC = () => {
    const navigate = useNavigate();
    const [confirmedOrder, setConfirmedOrder] = useState<OrderConfirmation | null>(null);
    const [isConfirmingClear, setIsConfirmingClear] = useState(false);

    const items = useCartStore((state) => state.items);
    const updateQuantity = useCartStore((state) => state.updateQuantity);
    const removeItem = useCartStore((state) => state.removeItem);
    const clearCart = useCartStore((state) => state.clearCart);

    const totalItems = useCartStore(selectCartTotalItems);
    const originalTotal = useCartStore(selectCartOriginalTotal);
    const finalTotal = useCartStore(selectCartFinalTotal);
    const savings = Math.max(0, Math.round((originalTotal - finalTotal) * 100) / 100);

    const addToast = useToastStore((state) => state.addToast);
    const checkoutMutation = useCheckoutMutation();

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm<CheckoutFormData>({
        resolver: zodResolver(checkoutSchema),
        defaultValues: {
            fullName: '',
            email: '',
            phone: '',
            city: '',
            address: '',
            paymentMethod: 'card',
            comment: '',
        },
    });

    const onSubmit = (data: CheckoutFormData) => {
        if (items.length === 0) return;

        checkoutMutation.mutate(
            {
                items,
                customer: {
                    ...data,
                    comment: data.comment || undefined,
                },
            },
            {
                onSuccess: (confirmation) => {
                    setConfirmedOrder(confirmation);
                    reset();
                },
            }
        );
    };

    const handleRemoveItem = (productId: number, title: string) => {
        removeItem(productId);
        addToast(`«${title}» видалено з кошика`, 'info');
    };

    const handleConfirmClear = () => {
        clearCart();
        setIsConfirmingClear(false);
        addToast('Кошик очищено', 'info');
    };

    if (confirmedOrder) {
        return (
            <section className="cart-page">
                <div className="cart-page__success" role="status">
                    <span className="cart-page__success-icon" aria-hidden="true">
                        ✓
                    </span>
                    <h1 className="cart-page__success-title">
                        Замовлення #{confirmedOrder.orderId} оформлено!
                    </h1>
                    <p className="cart-page__success-subtitle">
                        Підтвердження надіслано на{' '}
                        <strong>{confirmedOrder.customerEmail}</strong>
                    </p>

                    <dl className="cart-page__receipt">
                        <div className="cart-page__receipt-row">
                            <dt>Отримувач</dt>
                            <dd>{confirmedOrder.customerName}</dd>
                        </div>
                        <div className="cart-page__receipt-row">
                            <dt>Адреса доставки</dt>
                            <dd>{confirmedOrder.deliveryAddress}</dd>
                        </div>
                        <div className="cart-page__receipt-row">
                            <dt>Оплата</dt>
                            <dd>
                                {confirmedOrder.paymentMethod === 'card'
                                    ? 'Карткою онлайн'
                                    : 'При отриманні'}
                            </dd>
                        </div>
                        <div className="cart-page__receipt-row">
                            <dt>Кількість товарів</dt>
                            <dd>
                                {confirmedOrder.totalQuantity} шт. (
                                {confirmedOrder.totalProducts} поз.)
                            </dd>
                        </div>
                        <div className="cart-page__receipt-row cart-page__receipt-row--total">
                            <dt>До сплати</dt>
                            <dd>${confirmedOrder.discountedTotal.toFixed(2)}</dd>
                        </div>
                    </dl>

                    <div className="cart-page__success-actions">
                        <Link
                            to="/products"
                            className="cart-page__btn cart-page__btn--primary"
                        >
                            Повернутися до каталогу
                        </Link>
                    </div>
                </div>
            </section>
        );
    }

    if (items.length === 0) {
        return (
            <section className="cart-page">
                <header className="cart-page__header">
                    <h1 className="cart-page__title">Кошик</h1>
                </header>
                <AsyncStateView
                    variant="empty"
                    title="Ваш кошик порожній"
                    description="Додайте товари з каталогу або зі списку обраного, щоб оформити замовлення."
                    actionLabel="Перейти до каталогу"
                    onAction={() => navigate('/products')}
                />
            </section>
        );
    }

    return (
        <section className="cart-page">
            <header className="cart-page__header">
                <div>
                    <h1 className="cart-page__title">Кошик</h1>
                    <p className="cart-page__subtitle">
                        Товарів у кошику: {totalItems} (зберігається локально)
                    </p>
                </div>

                {isConfirmingClear ? (
                    <div className="cart-page__confirm" role="alert">
                        <span>Очистити кошик?</span>
                        <button
                            type="button"
                            className="cart-page__btn cart-page__btn--danger"
                            onClick={handleConfirmClear}
                        >
                            Так
                        </button>
                        <button
                            type="button"
                            className="cart-page__btn cart-page__btn--secondary"
                            onClick={() => setIsConfirmingClear(false)}
                        >
                            Ні
                        </button>
                    </div>
                ) : (
                    <button
                        type="button"
                        className="cart-page__btn cart-page__btn--secondary"
                        onClick={() => setIsConfirmingClear(true)}
                        disabled={checkoutMutation.isPending}
                    >
                        Очистити кошик
                    </button>
                )}
            </header>

            <div className="cart-page__layout">
                <div className="cart-page__items">
                    {items.map(({ product, quantity }) => (
                        <article key={product.id} className="cart-page__item">
                            <Link
                                to={`/products/${product.id}`}
                                className="cart-page__item-image-link"
                            >
                                <img
                                    src={product.thumbnail}
                                    alt={product.title}
                                    className="cart-page__item-image"
                                />
                            </Link>

                            <div className="cart-page__item-info">
                                <Link
                                    to={`/products/${product.id}`}
                                    className="cart-page__item-title"
                                >
                                    {product.title}
                                </Link>
                                <span className="cart-page__item-meta">
                                    {product.brand} • На складі: {product.stock} шт.
                                </span>
                                <div className="cart-page__item-prices">
                                    <span className="cart-page__item-price">
                                        ${product.discountedPrice.toFixed(2)}
                                    </span>
                                    {product.discountPercentage > 0 && (
                                        <span className="cart-page__item-old-price">
                                            ${product.price.toFixed(2)}
                                        </span>
                                    )}
                                </div>
                            </div>

                            <div className="cart-page__item-controls">
                                <div className="cart-page__qty">
                                    <button
                                        type="button"
                                        className="cart-page__qty-btn"
                                        onClick={() =>
                                            updateQuantity(product.id, quantity - 1)
                                        }
                                        disabled={checkoutMutation.isPending}
                                        aria-label={`Зменшити кількість ${product.title}`}
                                    >
                                        −
                                    </button>
                                    <span className="cart-page__qty-value">
                                        {quantity}
                                    </span>
                                    <button
                                        type="button"
                                        className="cart-page__qty-btn"
                                        onClick={() =>
                                            updateQuantity(product.id, quantity + 1)
                                        }
                                        disabled={
                                            checkoutMutation.isPending ||
                                            quantity >= product.stock
                                        }
                                        aria-label={`Збільшити кількість ${product.title}`}
                                    >
                                        +
                                    </button>
                                </div>

                                <span className="cart-page__item-subtotal">
                                    ${(product.discountedPrice * quantity).toFixed(2)}
                                </span>

                                <button
                                    type="button"
                                    className="cart-page__remove-btn"
                                    onClick={() =>
                                        handleRemoveItem(product.id, product.title)
                                    }
                                    disabled={checkoutMutation.isPending}
                                    aria-label={`Видалити ${product.title} з кошика`}
                                >
                                    Видалити
                                </button>
                            </div>
                        </article>
                    ))}
                </div>

                <aside className="cart-page__checkout">
                    <h2 className="cart-page__section-title">Оформлення замовлення</h2>

                    <dl className="cart-page__summary">
                        <div className="cart-page__summary-row">
                            <dt>Товари ({totalItems} шт.)</dt>
                            <dd>${originalTotal.toFixed(2)}</dd>
                        </div>
                        {savings > 0 && (
                            <div className="cart-page__summary-row cart-page__summary-row--savings">
                                <dt>Знижка</dt>
                                <dd>−${savings.toFixed(2)}</dd>
                            </div>
                        )}
                        <div className="cart-page__summary-row cart-page__summary-row--total">
                            <dt>Разом до сплати</dt>
                            <dd>${finalTotal.toFixed(2)}</dd>
                        </div>
                    </dl>

                    {checkoutMutation.isError && (
                        <div className="cart-page__error-box" role="alert">
                            <p className="cart-page__error-text">
                                {checkoutMutation.error instanceof Error
                                    ? checkoutMutation.error.message
                                    : 'Помилка оформлення замовлення.'}
                            </p>
                            <button
                                type="button"
                                className="cart-page__btn cart-page__btn--danger"
                                onClick={() => void handleSubmit(onSubmit)()}
                                disabled={checkoutMutation.isPending}
                            >
                                Повторити спробу
                            </button>
                        </div>
                    )}

                    <form
                        className="cart-page__form"
                        onSubmit={handleSubmit(onSubmit)}
                        noValidate
                    >
                        <div className="cart-page__field">
                            <label className="cart-page__label" htmlFor="checkout-name">
                                Імʼя та прізвище *
                            </label>
                            <input
                                id="checkout-name"
                                type="text"
                                placeholder="Оксана Михалинчук"
                                className={`cart-page__input ${
                                    errors.fullName ? 'cart-page__input--error' : ''
                                }`}
                                disabled={checkoutMutation.isPending}
                                {...register('fullName')}
                            />
                            {errors.fullName && (
                                <span className="cart-page__field-error" role="alert">
                                    {errors.fullName.message}
                                </span>
                            )}
                        </div>

                        <div className="cart-page__field">
                            <label className="cart-page__label" htmlFor="checkout-email">
                                Email *
                            </label>
                            <input
                                id="checkout-email"
                                type="email"
                                placeholder="user@example.com"
                                className={`cart-page__input ${
                                    errors.email ? 'cart-page__input--error' : ''
                                }`}
                                disabled={checkoutMutation.isPending}
                                {...register('email')}
                            />
                            {errors.email && (
                                <span className="cart-page__field-error" role="alert">
                                    {errors.email.message}
                                </span>
                            )}
                        </div>

                        <div className="cart-page__field">
                            <label className="cart-page__label" htmlFor="checkout-phone">
                                Телефон *
                            </label>
                            <input
                                id="checkout-phone"
                                type="tel"
                                placeholder="+380991234567"
                                className={`cart-page__input ${
                                    errors.phone ? 'cart-page__input--error' : ''
                                }`}
                                disabled={checkoutMutation.isPending}
                                {...register('phone')}
                            />
                            {errors.phone && (
                                <span className="cart-page__field-error" role="alert">
                                    {errors.phone.message}
                                </span>
                            )}
                        </div>

                        <div className="cart-page__row">
                            <div className="cart-page__field">
                                <label
                                    className="cart-page__label"
                                    htmlFor="checkout-city"
                                >
                                    Місто *
                                </label>
                                <input
                                    id="checkout-city"
                                    type="text"
                                    placeholder="Чернівці"
                                    className={`cart-page__input ${
                                        errors.city ? 'cart-page__input--error' : ''
                                    }`}
                                    disabled={checkoutMutation.isPending}
                                    {...register('city')}
                                />
                                {errors.city && (
                                    <span className="cart-page__field-error" role="alert">
                                        {errors.city.message}
                                    </span>
                                )}
                            </div>

                            <div className="cart-page__field">
                                <label
                                    className="cart-page__label"
                                    htmlFor="checkout-payment"
                                >
                                    Оплата
                                </label>
                                <select
                                    id="checkout-payment"
                                    className="cart-page__select"
                                    disabled={checkoutMutation.isPending}
                                    {...register('paymentMethod')}
                                >
                                    <option value="card">Карткою онлайн</option>
                                    <option value="cash">При отриманні</option>
                                </select>
                            </div>
                        </div>

                        <div className="cart-page__field">
                            <label className="cart-page__label" htmlFor="checkout-address">
                                Адреса або відділення *
                            </label>
                            <input
                                id="checkout-address"
                                type="text"
                                placeholder="вул. Університетська, 28"
                                className={`cart-page__input ${
                                    errors.address ? 'cart-page__input--error' : ''
                                }`}
                                disabled={checkoutMutation.isPending}
                                {...register('address')}
                            />
                            {errors.address && (
                                <span className="cart-page__field-error" role="alert">
                                    {errors.address.message}
                                </span>
                            )}
                        </div>

                        <div className="cart-page__field">
                            <label className="cart-page__label" htmlFor="checkout-comment">
                                Коментар до замовлення
                            </label>
                            <textarea
                                id="checkout-comment"
                                rows={2}
                                placeholder="Побажання щодо доставки (необовʼязково)"
                                className={`cart-page__textarea ${
                                    errors.comment ? 'cart-page__textarea--error' : ''
                                }`}
                                disabled={checkoutMutation.isPending}
                                {...register('comment')}
                            />
                            {errors.comment && (
                                <span className="cart-page__field-error" role="alert">
                                    {errors.comment.message}
                                </span>
                            )}
                        </div>

                        <button
                            type="submit"
                            className="cart-page__submit"
                            disabled={checkoutMutation.isPending}
                        >
                            {checkoutMutation.isPending
                                ? 'Оформляємо замовлення...'
                                : `Підтвердити замовлення ($${finalTotal.toFixed(2)})`}
                        </button>
                    </form>
                </aside>
            </div>
        </section>
    );
};

export default CartPage;