import React from 'react';
import { Link, NavLink, Outlet } from 'react-router';
import {
    selectCartTotalItems,
    useCartStore,
} from '../../features/cart/store/useCartStore';
import {
    selectWishlistCount,
    useWishlistStore,
} from '../../features/wishlist/store/useWishlistStore';
import { ToastContainer } from '../../shared/components/ToastContainer/ToastContainer';
import { useThemeStore } from '../../shared/stores/useThemeStore';
import './MainLayout.scss';

export const MainLayout: React.FC = () => {
    const cartCount = useCartStore(selectCartTotalItems);
    const wishlistCount = useWishlistStore(selectWishlistCount);
    const theme = useThemeStore((state) => state.theme);
    const toggleTheme = useThemeStore((state) => state.toggleTheme);

    const getNavClass = ({ isActive }: { isActive: boolean }) =>
        `main-layout__link ${isActive ? 'main-layout__link--active' : ''}`;

    return (
        <div className="main-layout">
            <header className="main-layout__header">
                <div className="main-layout__header-inner">
                    <Link to="/products" className="main-layout__brand">
                        Mini Shop
                    </Link>

                    <nav className="main-layout__nav" aria-label="Головна навігація">
                        <NavLink to="/products" end className={getNavClass}>
                            Каталог
                        </NavLink>

                        <NavLink to="/wishlist" className={getNavClass}>
                            <span>Обране</span>
                            {wishlistCount > 0 && (
                                <span
                                    className="main-layout__badge"
                                    aria-label={`В обраному: ${wishlistCount}`}
                                >
                                    {wishlistCount}
                                </span>
                            )}
                        </NavLink>

                        <NavLink to="/cart" className={getNavClass}>
                            <span>Кошик</span>
                            {cartCount > 0 && (
                                <span
                                    className="main-layout__badge main-layout__badge--primary"
                                    aria-label={`У кошику: ${cartCount}`}
                                >
                                    {cartCount}
                                </span>
                            )}
                        </NavLink>

                        <NavLink to="/products/new" className={getNavClass}>
                            + Товар
                        </NavLink>
                    </nav>

                    <button
                        type="button"
                        className="main-layout__theme-btn"
                        onClick={toggleTheme}
                        aria-label={
                            theme === 'dark'
                                ? 'Увімкнути світлу тему'
                                : 'Увімкнути темну тему'
                        }
                        title={
                            theme === 'dark'
                                ? 'Перемкнути на світлу тему'
                                : 'Перемкнути на темну тему'
                        }
                    >
                        {theme === 'dark' ? '️ Світла' : ' Темна'}
                    </button>
                </div>
            </header>

            <main className="main-layout__main">
                <Outlet />
            </main>

            <footer className="main-layout__footer">
                <div className="main-layout__footer-inner">
                    <span>Mini Shop • React 19, TanStack Query & Zustand</span>
                    <span>Дані: DummyJSON REST API</span>
                </div>
            </footer>

            <ToastContainer />
        </div>
    );
};