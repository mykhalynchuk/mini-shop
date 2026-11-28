import React from 'react';
import { Link } from 'react-router';
import './NotFoundPage.scss';

export const NotFoundPage: React.FC = () => {
    return (
        <section className="not-found">
            <div className="not-found__card">
                <span className="not-found__code">404</span>
                <h1 className="not-found__title">Сторінку не знайдено</h1>
                <p className="not-found__description">
                    Схоже, товар або розділ за цією адресою не існує. Поверніться до
                    каталогу, щоб продовжити покупки.
                </p>
                <Link to="/products" className="not-found__link">
                    Перейти до каталогу
                </Link>
            </div>
        </section>
    );
};