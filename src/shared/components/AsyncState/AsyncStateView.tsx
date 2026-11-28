import React from 'react';
import './AsyncStateView.scss';

export interface AsyncStateViewProps {
    variant: 'loading' | 'error' | 'empty';
    title?: string;
    description?: string;
    onRetry?: () => void;
    actionLabel?: string;
    onAction?: () => void;
}

export const AsyncStateView: React.FC<AsyncStateViewProps> = ({
                                                                  variant,
                                                                  title,
                                                                  description,
                                                                  onRetry,
                                                                  actionLabel,
                                                                  onAction,
                                                              }) => {
    const isError = variant === 'error';

    const defaultTitle =
        variant === 'loading'
            ? 'Завантаження даних...'
            : variant === 'error'
                ? 'Сталася помилка'
                : 'Нічого не знайдено';

    return (
        <div
            className={`async-state async-state--${variant}`}
            role={isError ? 'alert' : 'status'}
            aria-live={isError ? 'assertive' : 'polite'}
        >
            {variant === 'loading' && (
                <div className="async-state__spinner" aria-hidden="true" />
            )}

            <h2 className="async-state__title">{title ?? defaultTitle}</h2>

            {description && <p className="async-state__description">{description}</p>}

            {onRetry && (
                <button
                    type="button"
                    className="async-state__btn async-state__btn--retry"
                    onClick={onRetry}
                >
                    Спробувати ще раз
                </button>
            )}

            {onAction && actionLabel && (
                <button
                    type="button"
                    className="async-state__btn async-state__btn--primary"
                    onClick={onAction}
                >
                    {actionLabel}
                </button>
            )}
        </div>
    );
};