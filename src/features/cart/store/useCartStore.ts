import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Product } from '../../products/api/productTypes';

export interface CartItem {
    product: Product;
    quantity: number;
}

interface CartState {
    items: CartItem[];
    addItem: (product: Product, quantity?: number) => void;
    removeItem: (productId: number) => void;
    updateQuantity: (productId: number, quantity: number) => void;
    clearCart: () => void;
}

const clampQuantity = (quantity: number, stock: number): number => {
    const maxAllowed = Math.max(1, stock);
    return Math.min(Math.max(1, Math.floor(quantity)), maxAllowed);
};

export const useCartStore = create<CartState>()(
    persist(
        (set) => ({
            items: [],

            addItem: (product, quantity = 1) =>
                set((state) => {
                    const existing = state.items.find(
                        (item) => item.product.id === product.id
                    );

                    if (existing) {
                        const nextQty = clampQuantity(
                            existing.quantity + quantity,
                            product.stock
                        );
                        return {
                            items: state.items.map((item) =>
                                item.product.id === product.id
                                    ? { ...item, product, quantity: nextQty }
                                    : item
                            ),
                        };
                    }

                    return {
                        items: [
                            ...state.items,
                            {
                                product,
                                quantity: clampQuantity(quantity, product.stock),
                            },
                        ],
                    };
                }),

            removeItem: (productId) =>
                set((state) => ({
                    items: state.items.filter((item) => item.product.id !== productId),
                })),

            updateQuantity: (productId, quantity) =>
                set((state) => {
                    if (quantity <= 0) {
                        return {
                            items: state.items.filter(
                                (item) => item.product.id !== productId
                            ),
                        };
                    }

                    return {
                        items: state.items.map((item) =>
                            item.product.id === productId
                                ? {
                                    ...item,
                                    quantity: clampQuantity(
                                        quantity,
                                        item.product.stock
                                    ),
                                }
                                : item
                        ),
                    };
                }),

            clearCart: () => set({ items: [] }),
        }),
        {
            name: 'mini-shop-cart',
        }
    )
);

export const selectCartTotalItems = (state: CartState): number =>
    state.items.reduce((sum, item) => sum + item.quantity, 0);

export const selectCartOriginalTotal = (state: CartState): number =>
    Math.round(
        state.items.reduce((sum, item) => sum + item.product.price * item.quantity, 0) *
        100
    ) / 100;

export const selectCartFinalTotal = (state: CartState): number =>
    Math.round(
        state.items.reduce(
            (sum, item) => sum + item.product.discountedPrice * item.quantity,
            0
        ) * 100
    ) / 100;