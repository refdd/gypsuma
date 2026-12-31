# Gypsuma — Handmade Gypsum Store

Bilingual (English/Arabic, full RTL) e-commerce storefront + admin panel for the
Gypsuma handmade gypsum studio, converted from the original single-file
prototypes into a clean Next.js App Router project.

## Stack

| Concern    | Choice                                                       |
| ---------- | ------------------------------------------------------------ |
| Framework  | Next.js (App Router, TypeScript, `src/` layout)               |
| Database   | PostgreSQL + Prisma 7 (`@prisma/adapter-pg`)                  |
| API        | Next.js route handlers under `src/app/api` + Zod validation   |
| Store UI   | Tailwind CSS v4 + shadcn-style primitives (`components/ui`)   |
| Admin UI   | MUI (inputs, selects, switches, tables, chips)                |
| Data fetch | SWR hooks (`src/hooks/use-products.ts`)                       |
| State      | Zustand with `persist` (cart, language, last order)           |
| Forms      | react-hook-form + Zod (checkout, contact, product, blog post) |
| Animation  | Framer Motion (section fade-ups, toast, success check)        |
| 3D hero    | Three.js (drag-to-spin gypsum set, procedural splatter)       |
| Fonts      | Cormorant Garamond, Jost, Tajawal, Amiri via `next/font`      |

## Run

```bash
npm install
# set DATABASE_URL in .env (PostgreSQL, database "tohfa"), then:
npx prisma db push      # create tables
npx prisma db seed      # built-in catalog + admin user
npm run dev             # http://localhost:3000
```

## API

| Method               | Route                | Notes                                  |
| -------------------- | -------------------- | -------------------------------------- |
| GET / POST           | `/api/categories`    | list / create categories               |
| GET / PUT / DELETE   | `/api/categories/[id]` | delete blocked while products exist  |
| GET / POST           | `/api/products`      | list catalog / create custom product   |
| GET / PUT / DELETE   | `/api/products/[slug]` | built-in products are read-only        |
| GET / POST           | `/api/posts`         | list posts / publish post              |
| GET / DELETE         | `/api/posts/[slug]`    | built-in posts are read-only           |
| GET / POST           | `/api/orders`        | totals & promo computed server-side    |
| GET / PATCH          | `/api/orders/[no]`   | PATCH `{ status }` for the workflow    |
| GET / POST           | `/api/whatsapp-clicks` | count (admin) / record "Order on WhatsApp" clicks |

A `users` table exists (seeded with `admin@gypsuma.com`, bcrypt-hashed
password `gypsuma-admin`) for admin login at `/admin/login`.

## Routes

**Storefront** — `/`, `/shop` (`?cat=names|vases|sets|custom`),
`/product/[slug]`, `/cart`, `/checkout`, `/success`, `/blog`, `/blog/[slug]`,
`/about`, `/contact`, `/terms`, `/privacy`

**Admin** — `/admin/login`, `/admin` (dashboard), `/admin/products`, `/admin/products/new`,
`/admin/products/[slug]/edit`, `/admin/orders`, `/admin/blog`, `/admin/blog/new`

## How it fits together

- The catalog lives in PostgreSQL. `src/lib/data` holds the seed data only
  (`prisma/seed.ts` upserts it). Products/posts created in the admin panel go
  through the API and appear in the storefront on the next SWR fetch.
- Checkout POSTs the cart to `/api/orders`; prices, the `GYPSUMA10` discount
  and delivery (free above 1,500 EGP) are recomputed server-side from the DB.
  The admin orders page drives the status workflow
  (`new → casting → shipped → delivered`) via PATCH.
- Language is toggled in the header and persisted; the whole storefront flips
  to RTL with the Arabic dictionary in `src/lib/i18n.ts`. The admin panel is
  English/LTR.
- The cart and language stay client-side in Zustand (persisted); card payment
  is still simulated.
