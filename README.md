# Mini Shop

Навчальний підсумковий SPA-застосунок інтернет-магазину (Лабораторна робота №12, варіант №11 — **Mini Shop**).

## Live Demo

- **Deployed version (Vercel):** _[посилання буде додано після деплою]_

## Предметна область та реалізований функціонал

**Mini Shop** — вітрина товарів із завершеним користувацьким сценарієм покупки:
- каталог товарів із пошуком (debounce), фільтрацією за категоріями, сортуванням і пагінацією, синхронізованими з URL (`query params`);
- сторінка деталей товару (`/products/:productId`) із галереєю, контролем залишків на складі та залежним запитом схожих товарів;
- кошик покупок із підрахунком знижок, контролем залишків та оформленням замовлення (`POST /carts/add`);
- список обраних товарів (`Wishlist`) із перенесенням позицій у кошик;
- форма створення нового товару (`POST /products/add`) із синхронізацією кешу TanStack Query;
- декларативна валідація форм через **React Hook Form + Zod**;
- повний асинхронний UX: `loading`, `error` (із кнопкою повтору запиту), `empty`, `pending` та `success` states + система сповіщень (toast замість `alert`).

### Реалізовані розширення
1. **Prefetch даних** — попереднє завантаження деталей товару в кеш при наведенні курсора або фокусі на `ProductCard`.
2. **Dependent queries** — автоматичне завантаження схожих товарів тієї ж категорії після отримання основного товару (`enabled: Boolean(category)`).
3. **Lazy routes / code splitting** — ліниве завантаження `CartPage` та `CreateProductPage` окремими чанками через `React.lazy` і `Suspense`.
4. **Темна тема з persistence** — перемикання теми через Zustand + CSS-змінні зі збереженням у `localStorage`.

## Технологічний стек

- **React 19** + **TypeScript** + **Vite**
- **React Router 8** (Data Mode: `createBrowserRouter`, `RouterProvider`, nested routes, dynamic & query params)
- **TanStack Query v5** (server state, кешування, `AbortSignal`, `keepPreviousData`, mutations, prefetch, dependent queries)
- **Zustand** (client/UI state + `persist` middleware)
- **React Hook Form** + **Zod** (`@hookform/resolvers`)
- **Axios** (централізований `httpClient` із нормалізацією помилок `AppApiError`)
- **SCSS + BEM** (компонентні стилі та CSS custom properties для світлої/темної теми)

## Архітектура

Обрано **feature-first** організацію коду з однонапрямленим графом залежностей (`app → pages → features → shared`):

```text
src/
├── app/                 # Композиція застосунку: router, lazyPages, MainLayout, QueryClient, AppProviders
├── pages/               # Сторінки-контейнери, що поєднують фічі та URL-стан
├── features/
│   ├── products/        # DTO/Domain типи, product & category repositories, query keys, TanStack Query хуки, ProductCard, Zod-схема
│   ├── cart/            # Persisted cart store, orderRepository, checkout mutation, Zod-схема
│   └── wishlist/        # Persisted wishlist store
└── shared/              # Незалежна інфраструктура: httpClient, useDebounce, theme/toast stores, UI-компоненти
```

- **Межа UI ↔ Data-Access:** уся HTTP-логіка ізольована в `src/shared/api/httpClient.ts` та репозиторіях (`productRepository`, `categoryRepository`, `orderRepository`). UI-компоненти не звертаються до `axios` і не знають про URL-ендпоінти.
- **Ізоляція форматів:** репозиторії перетворюють сирі DTO від DummyJSON у чисті доменні моделі (`Product`, `Category`, `OrderConfirmation`) та приховують обмеження публічного API (зокрема комбіновану фільтрацію `search + category`).
- **Без циклічних залежностей:** `ProductCard` отримує стан кошика й обраного через props (Inversion of Control), тому `features/products` не залежить від `features/cart` і `features/wishlist`.

## Розподіл стану (Server State vs Client State vs URL State)

| Тип стану | Інструмент | Дані |
| :--- | :--- | :--- |
| **Server state** | TanStack Query | Список товарів, категорії, деталі товару, схожі товари, мутації оформлення замовлення (`POST /carts/add`) і створення товару (`POST /products/add`) |
| **URL state** | React Router (`useParams`, `useSearchParams`) | `productId`, пошуковий запит `q`, `category`, `sortBy`, `order`, `page` |
| **Client / UI state** | Zustand (+ `persist`) | Кошик (`mini-shop-cart`), обране (`mini-shop-wishlist`), тема (`mini-shop-theme`), toast-сповіщення |

Похідні значення кошика (загальна кількість, сума без знижки, сума до сплати) обчислюються чистими селекторами без дублювання у сторі.

## Локальний запуск

Вимоги: **Node.js ≥ 22.22**.

```bash
git clone [https://github.com/mykhalynchuk/mini-shop.git](https://github.com/mykhalynchuk/mini-shop.git)
cd mini-shop
cp .env.example .env
npm install
npm run dev
```

### Корисні скрипти

- `npm run dev` — запуск локального dev-сервера
- `npm run lint` — перевірка ESLint
- `npm run build` — перевірка TypeScript (`tsc -b`) та production-збірка Vite
- `npm run preview` — локальний перегляд зібраного production-бандлу