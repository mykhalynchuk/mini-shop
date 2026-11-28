import { httpClient } from '../../../shared/api/httpClient';
import type {
    CreateCartRequestDto,
    CreateCartResponseDto,
    CreateOrderInput,
    OrderConfirmation,
} from './orderTypes';

export const orderRepository = {
    createOrder: async (input: CreateOrderInput): Promise<OrderConfirmation> => {
        const payload: CreateCartRequestDto = {
            userId: 1,
            products: input.items.map((item) => ({
                id: item.product.id,
                quantity: item.quantity,
            })),
        };

        const { data } = await httpClient.post<CreateCartResponseDto>(
            '/carts/add',
            payload
        );

        return {
            orderId: data.id,
            totalProducts: data.totalProducts,
            totalQuantity: data.totalQuantity,
            totalAmount: Math.round(data.total * 100) / 100,
            discountedTotal: Math.round(data.discountedTotal * 100) / 100,
            customerName: input.customer.fullName,
            customerEmail: input.customer.email,
            deliveryAddress: `${input.customer.city}, ${input.customer.address}`,
            paymentMethod: input.customer.paymentMethod,
            createdAt: new Date().toISOString(),
        };
    },
};