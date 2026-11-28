import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Product } from '../../products/api/productTypes';

interface WishlistState {
    items: Product[];
    toggleItem: (product: Product) => boolean;
    removeItem: (productId: number) => void;
    clearWishlist: () => void;
}

export const useWishlistStore = create<WishlistState>()(
    persist(
        (set, get) => ({
            items: [],

            toggleItem: (product) => {
                const exists = get().items.some((item) => item.id === product.id);

                if (exists) {
                    set((state) => ({
                        items: state.items.filter((item) => item.id !== product.id),
                    }));
                    return false;
                }

                set((state) => ({
                    items: [product, ...state.items],
                }));
                return true;
            },

            removeItem: (productId) =>
                set((state) => ({
                    items: state.items.filter((item) => item.id !== productId),
                })),

            clearWishlist: () => set({ items: [] }),
        }),
        {
            name: 'mini-shop-wishlist',
        }
    )
);

export const selectWishlistCount = (state: WishlistState): number => state.items.length;