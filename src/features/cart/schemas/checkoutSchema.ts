import { z } from 'zod';

export const checkoutSchema = z.object({
    fullName: z
        .string()
        .trim()
        .min(2, "Вкажіть ім'я та прізвище (мінімум 2 символи)")
        .max(80, "Ім'я занадто довге"),
    email: z
        .string()
        .trim()
        .min(1, "Email обов'язковий")
        .email('Введіть коректну email-адресу'),
    phone: z
        .string()
        .trim()
        .regex(
            /^\+?[0-9\s()-]{10,18}$/,
            'Введіть коректний номер телефону (наприклад, +380991234567)'
        ),
    city: z
        .string()
        .trim()
        .min(2, 'Вкажіть місто доставки')
        .max(60, 'Назва міста занадто довга'),
    address: z
        .string()
        .trim()
        .min(5, 'Вкажіть вулицю, будинок або відділення (мінімум 5 символів)')
        .max(160, 'Адреса занадто довга'),
    paymentMethod: z.enum(['card', 'cash']),
    comment: z
        .string()
        .trim()
        .max(300, 'Коментар не може перевищувати 300 символів')
        .optional()
        .or(z.literal('')),
});

export type CheckoutFormData = z.infer<typeof checkoutSchema>;