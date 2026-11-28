import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useToastStore } from '../../../shared/stores/useToastStore';
import { productKeys } from '../api/productKeys';
import { productRepository } from '../api/productRepository';
import type { CreateProductInput, PaginatedProducts, Product } from '../api/productTypes';

export const useCreateProductMutation = () => {
    const queryClient = useQueryClient();
    const addToast = useToastStore((state) => state.addToast);

    return useMutation({
        mutationFn: (input: CreateProductInput) => productRepository.create(input),
        onSuccess: (createdProduct) => {
            queryClient.setQueryData<Product>(
                productKeys.detail(createdProduct.id),
                createdProduct
            );

            queryClient.setQueriesData<PaginatedProducts>(
                { queryKey: productKeys.lists() },
                (oldData) => {
                    if (!oldData || oldData.page !== 1) return oldData;

                    const withoutDuplicate = oldData.items.filter(
                        (item) => item.id !== createdProduct.id
                    );

                    return {
                        ...oldData,
                        items: [createdProduct, ...withoutDuplicate].slice(
                            0,
                            oldData.limit
                        ),
                        total: oldData.total + 1,
                    };
                }
            );

            addToast(`Товар «${createdProduct.title}» успішно створено!`, 'success');
        },
        onError: (error) => {
            addToast(
                error instanceof Error
                    ? error.message
                    : 'Не вдалося створити товар. Спробуйте ще раз.',
                'error'
            );
        },
    });
};