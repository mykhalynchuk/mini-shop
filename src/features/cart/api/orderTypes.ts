import type { CartItem } from '../store/useCartStore';

export type PaymentMethod = 'card' | 'cash';

export interface CheckoutCustomerInfo {
    fullName: string;
    email: string;
    phone: string;
    city: string;
    address: string;
    paymentMethod: PaymentMethod;
    comment?: string;
}

export interface CreateOrderInput {
    items: CartItem[];
    customer: CheckoutCustomerInfo;
}

export interface CreateCartRequestDto {
    userId: number;
    products: Array<{
        id: number;
        quantity: number;
    }>;
}

export interface CreateCartResponseDto {
    id: number;
    products: Array<{
        id: number;
        title: string;
        price: number;
        quantity: number;
        total: number;
        discountedPrice?: number;
        discountedTotal?: number;
    }>;
    total: number;
    discountedTotal: number;
    userId: number;
    totalProducts: number;
    totalQuantity: number;
}

export interface OrderConfirmation {
    orderId: number;
    totalProducts: number;
    totalQuantity: number;
    totalAmount: number;
    discountedTotal: number;
    customerName: string;
    customerEmail: string;
    deliveryAddress: string;
    paymentMethod: PaymentMethod;
    createdAt: string;
}