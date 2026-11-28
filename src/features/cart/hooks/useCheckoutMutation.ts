import { useMutation } from '@tanstack/react-query';
import { useToastStore } from '../../../shared/stores/useToastStore';
import { orderRepository } from '../api/orderRepository';
import type { CreateOrderInput } from '../api/orderTypes';
import { useCartStore } from '../store/useCartStore';

export const useCheckoutMutation = () => {
    const clearCart = useCartStore((state) => state.clearCart);
    const addToast = useToastStore((state) => state.addToast);

    return useMutation({
        mutationFn: (input: CreateOrderInput) => orderRepository.createOrder(input),
        onSuccess: (order) => {
            clearCart();
            addToast(`Замовлення #${order.orderId} успішно оформлено!`, 'success');
        },
        onError: (error) => {
            addToast(
                error instanceof Error
                    ? error.message
                    : 'Не вдалося оформити замовлення. Спробуйте ще раз.',
                'error'
            );
        },
    });
};