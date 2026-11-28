import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from 'react-router';
import { useCreateProductMutation } from '../features/products/hooks/useCreateProductMutation';
import { useCategoriesQuery } from '../features/products/hooks/useProductsQueries';
import {
    createProductSchema,
    type CreateProductFormData,
} from '../features/products/schemas/createProductSchema';
import './CreateProductPage.scss';

export const CreateProductPage: React.FC = () => {
    const navigate = useNavigate();

    const {
        data: categories = [],
        isLoading: isCategoriesLoading,
        isError: isCategoriesError,
        refetch: refetchCategories,
    } = useCategoriesQuery();

    const createProductMutation = useCreateProductMutation();

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<CreateProductFormData>({
        resolver: zodResolver(createProductSchema),
        defaultValues: {
            title: '',
            brand: '',
            category: '',
            price: '',
            stock: '10',
            description: '',
            thumbnail: '',
        },
    });

    const onSubmit = (data: CreateProductFormData) => {
        createProductMutation.mutate(
            {
                title: data.title,
                brand: data.brand,
                category: data.category,
                price: Number(data.price),
                stock: Number(data.stock),
                description: data.description,
                thumbnail: data.thumbnail || undefined,
            },
            {
                onSuccess: (created) => {
                    navigate(`/products/${created.id}`);
                },
            }
        );
    };

    return (
        <section className="create-product">
            <div className="create-product__top">
                <Link to="/products" className="create-product__back-link">
                    ← Назад до каталогу
                </Link>
            </div>

            <div className="create-product__card">
                <h1 className="create-product__title">Додати новий товар</h1>
                <p className="create-product__subtitle">
                    Товар відправляється через <code>POST /products/add</code> і одразу
                    синхронізується з кешем TanStack Query.
                </p>

                {isCategoriesError && (
                    <div className="create-product__alert" role="alert">
                        <span>Не вдалося завантажити список категорій.</span>
                        <button
                            type="button"
                            className="create-product__retry-btn"
                            onClick={() => void refetchCategories()}
                        >
                            Повторити
                        </button>
                    </div>
                )}

                {createProductMutation.isError && (
                    <div className="create-product__alert" role="alert">
                        <span>
                            {createProductMutation.error instanceof Error
                                ? createProductMutation.error.message
                                : 'Не вдалося створити товар.'}
                        </span>
                        <button
                            type="button"
                            className="create-product__retry-btn"
                            onClick={() => void handleSubmit(onSubmit)()}
                            disabled={createProductMutation.isPending}
                        >
                            Повторити спробу
                        </button>
                    </div>
                )}

                <form
                    className="create-product__form"
                    onSubmit={handleSubmit(onSubmit)}
                    noValidate
                >
                    <div className="create-product__field">
                        <label className="create-product__label" htmlFor="prod-title">
                            Назва товару *
                        </label>
                        <input
                            id="prod-title"
                            type="text"
                            placeholder="Наприклад: Wireless Noise-Canceling Headphones"
                            className={`create-product__input ${
                                errors.title ? 'create-product__input--error' : ''
                            }`}
                            disabled={createProductMutation.isPending}
                            {...register('title')}
                        />
                        {errors.title && (
                            <span className="create-product__error" role="alert">
                                {errors.title.message}
                            </span>
                        )}
                    </div>

                    <div className="create-product__row">
                        <div className="create-product__field">
                            <label className="create-product__label" htmlFor="prod-brand">
                                Бренд *
                            </label>
                            <input
                                id="prod-brand"
                                type="text"
                                placeholder="Sony, Apple, Nike..."
                                className={`create-product__input ${
                                    errors.brand ? 'create-product__input--error' : ''
                                }`}
                                disabled={createProductMutation.isPending}
                                {...register('brand')}
                            />
                            {errors.brand && (
                                <span className="create-product__error" role="alert">
                                    {errors.brand.message}
                                </span>
                            )}
                        </div>

                        <div className="create-product__field">
                            <label
                                className="create-product__label"
                                htmlFor="prod-category"
                            >
                                Категорія *
                            </label>
                            <select
                                id="prod-category"
                                className={`create-product__select ${
                                    errors.category ? 'create-product__select--error' : ''
                                }`}
                                disabled={
                                    isCategoriesLoading || createProductMutation.isPending
                                }
                                {...register('category')}
                            >
                                <option value="">
                                    {isCategoriesLoading
                                        ? 'Завантаження...'
                                        : 'Оберіть категорію'}
                                </option>
                                {categories.map((cat) => (
                                    <option key={cat.slug} value={cat.slug}>
                                        {cat.name}
                                    </option>
                                ))}
                            </select>
                            {errors.category && (
                                <span className="create-product__error" role="alert">
                                    {errors.category.message}
                                </span>
                            )}
                        </div>
                    </div>

                    <div className="create-product__row">
                        <div className="create-product__field">
                            <label className="create-product__label" htmlFor="prod-price">
                                Ціна (USD) *
                            </label>
                            <input
                                id="prod-price"
                                type="number"
                                step="0.01"
                                min="0.01"
                                placeholder="199.99"
                                className={`create-product__input ${
                                    errors.price ? 'create-product__input--error' : ''
                                }`}
                                disabled={createProductMutation.isPending}
                                {...register('price')}
                            />
                            {errors.price && (
                                <span className="create-product__error" role="alert">
                                    {errors.price.message}
                                </span>
                            )}
                        </div>

                        <div className="create-product__field">
                            <label className="create-product__label" htmlFor="prod-stock">
                                Кількість на складі *
                            </label>
                            <input
                                id="prod-stock"
                                type="number"
                                step="1"
                                min="0"
                                placeholder="10"
                                className={`create-product__input ${
                                    errors.stock ? 'create-product__input--error' : ''
                                }`}
                                disabled={createProductMutation.isPending}
                                {...register('stock')}
                            />
                            {errors.stock && (
                                <span className="create-product__error" role="alert">
                                    {errors.stock.message}
                                </span>
                            )}
                        </div>
                    </div>

                    <div className="create-product__field">
                        <label
                            className="create-product__label"
                            htmlFor="prod-thumbnail"
                        >
                            URL зображення (необовʼязково)
                        </label>
                        <input
                            id="prod-thumbnail"
                            type="url"
                            placeholder="https://example.com/product.jpg"
                            className={`create-product__input ${
                                errors.thumbnail ? 'create-product__input--error' : ''
                            }`}
                            disabled={createProductMutation.isPending}
                            {...register('thumbnail')}
                        />
                        {errors.thumbnail && (
                            <span className="create-product__error" role="alert">
                                {errors.thumbnail.message}
                            </span>
                        )}
                    </div>

                    <div className="create-product__field">
                        <label
                            className="create-product__label"
                            htmlFor="prod-description"
                        >
                            Опис товару *
                        </label>
                        <textarea
                            id="prod-description"
                            rows={4}
                            placeholder="Детальні характеристики та переваги товару..."
                            className={`create-product__textarea ${
                                errors.description ? 'create-product__textarea--error' : ''
                            }`}
                            disabled={createProductMutation.isPending}
                            {...register('description')}
                        />
                        {errors.description && (
                            <span className="create-product__error" role="alert">
                                {errors.description.message}
                            </span>
                        )}
                    </div>

                    <div className="create-product__actions">
                        <Link
                            to="/products"
                            className="create-product__btn create-product__btn--secondary"
                        >
                            Скасувати
                        </Link>
                        <button
                            type="submit"
                            className="create-product__btn create-product__btn--primary"
                            disabled={createProductMutation.isPending}
                        >
                            {createProductMutation.isPending
                                ? 'Створюємо товар...'
                                : 'Створити товар'}
                        </button>
                    </div>
                </form>
            </div>
        </section>
    );
};

export default CreateProductPage;