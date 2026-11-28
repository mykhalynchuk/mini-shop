import { httpClient } from '../../../shared/api/httpClient';
import type { Category, CategoryDto } from './productTypes';

const mapCategoryDtoToDomain = (dto: CategoryDto): Category => ({
    slug: dto.slug,
    name: dto.name,
});

export const categoryRepository = {
    getAll: async (signal?: AbortSignal): Promise<Category[]> => {
        const { data } = await httpClient.get<CategoryDto[]>('/products/categories', {
            signal,
        });

        return data.map(mapCategoryDtoToDomain);
    },
};