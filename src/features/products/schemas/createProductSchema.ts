import { z } from 'zod';

export const createProductSchema = z.object({
    title: z
        .string()
        .trim()
        .min(3, 'Назва товару має містити щонайменше 3 символи')
        .max(120, 'Назва не може перевищувати 120 символів'),
    brand: z
        .string()
        .trim()
        .min(2, 'Вкажіть бренд (мінімум 2 символи)')
        .max(60, 'Назва бренду занадто довга'),
    category: z.string().trim().min(1, 'Оберіть категорію товару'),
    price: z
        .string()
        .trim()
        .min(1, 'Вкажіть ціну товару')
        .refine(
            (val) => {
                const num = Number(val);
                return Number.isFinite(num) && num > 0 && num <= 100_000;
            },
            { message: 'Ціна має бути числом від 0.01 до 100 000' }
        ),
    stock: z
        .string()
        .trim()
        .min(1, 'Вкажіть кількість на складі')
        .refine(
            (val) => {
                const num = Number(val);
                return Number.isInteger(num) && num >= 0 && num <= 10_000;
            },
            { message: 'Кількість має бути цілим числом від 0 до 10 000' }
        ),
    description: z
        .string()
        .trim()
        .min(10, 'Опис має містити щонайменше 10 символів')
        .max(600, 'Опис не може перевищувати 600 символів'),
    thumbnail: z
        .string()
        .trim()
        .refine(
            (val) => val === '' || /^https?:\/\/.+/.test(val),
            { message: 'Посилання має починатися з http:// або https://' }
        ),
});

export type CreateProductFormData = z.infer<typeof createProductSchema>;