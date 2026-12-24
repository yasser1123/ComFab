# System Map — ComFab

> **Audit target:** branch `origin/develop` @ `045be63` (*feat(homepage): full Arabic RTL redesign*), 249 tracked files.
>
> **Read this first.** Your checked-out branch is `main` @ `d7b78ca`, which contains **2 commits and 41 files** — the Phase-1 skeleton only. It has no products, cart, checkout, admin, or account features; its `src/lib/services/*.ts` files are empty stubs with commented-out function signatures. The application described in your brief exists only on `develop` (and the `feature/*` branches merged into it). Every file path in these five documents refers to `origin/develop` unless explicitly marked otherwise.
>
> This branch divergence is itself a deployment blocker and is filed in [gap-analysis.md](gap-analysis.md).

---

## 1. Tech stack actually in use

Read from `package.json`, `next.config.ts`, `tsconfig.json`, `drizzle.config.ts`, `vitest.config.mts`, `playwright.config.ts` on `develop`.

| Layer | What's actually there | Notes |
|---|---|---|
| Framework | **Next.js 16.1.6**, App Router, React 19.2.3 | `README.md` says "Next.js 15" — stale. Dev server runs Turbopack (`next dev --turbopack`). |
| Language | TypeScript 5, `strict: true`, path alias `@/* → ./src/*` | |
| Styling | **Tailwind CSS v4** via `@tailwindcss/postcss` | No `tailwind.config.js`; all tokens live in `src/app/globals.css` as CSS custom properties. |
| UI primitives | Radix UI packages + `class-variance-authority` + `tailwind-merge` | **All Radix packages are in `devDependencies`, not `dependencies`.** They are imported by runtime components. See gap analysis. |
| Animation | `framer-motion` 12 | |
| Icons | `lucide-react` | |
| ORM | **Drizzle ORM 0.45** + `drizzle-kit` 0.31 | |
| Database | **Neon serverless Postgres** over HTTP (`@neondatabase/serverless`, `drizzle-orm/neon-http`) | The HTTP driver has **no transaction support**. This shapes the whole order-creation design. |
| Auth | **NextAuth v5 beta** (`next-auth@5.0.0-beta.30`) + `@auth/drizzle-adapter`, JWT session strategy | |
| Password hashing | `bcryptjs` 3, cost 12 | |
| Validation | **Zod 4** | Mixed v3/v4 API styles in one file — see below. |
| Client state | **Zustand 5** with `persist` middleware (localStorage) | |
| Server data | React Server Components calling services directly; `unstable_cache` for categories/products | `@tanstack/react-query` is a **dependency but is never imported anywhere** in `src/`. |
| i18n | `next-intl` 4, Arabic default + English, cookie/`Accept-Language` detection | No URL-segment locales; no visible language switcher wired up. |
| Media | Cloudinary (`cloudinary`, `next-cloudinary`) | |
| Payments | **None implemented.** `PAYMOB_*` env vars exist and `orders.paymob_order_id` exists, but there is no Paymob code anywhere in `src/`. Only `cash_on_delivery`. | |
| Charts | `recharts` 3 (admin insights only) | |
| Unit tests | **Vitest 4**, node environment | 2 test files. |
| E2E tests | **Playwright 1.59** + `@axe-core/playwright` | 3 spec files. |
| Deploy target | Vercel (per README) | No `vercel.json`, no Dockerfile. |

### Stack inconsistencies worth knowing

- `src/lib/validators/index.ts` mixes Zod v4 (`z.email()`, line 6/12) and deprecated v3-style (`z.string().email()`, line 103; `z.string().uuid()`, many lines) **in the same file**. Both work in Zod 4 today, but this is a copy-paste seam.
- `@tanstack/react-query` and `zustand` were both installed as the "state" answer; only Zustand is used.
- Two parallel component systems coexist (see §2).

---

## 2. Directory-by-directory walkthrough

```
src/
├── app/            Next.js App Router — routes, layouts, API handlers
├── components/     UI — TWO competing systems, see below
├── hooks/          One hook (use-analytics)
├── i18n/           next-intl config + ar/en message catalogues
├── lib/            All non-UI logic: db, auth, services, validators, stores
├── types/          Drizzle-inferred types + NextAuth module augmentation
└── proxy.ts        Edge middleware (Next 16 renamed middleware.ts → proxy.ts)
```

### `src/app/` — routing and HTTP surface

Three top-level segments:

- **`src/app/(storefront)/`** — the customer-facing site. A route group, so it adds no URL segment. Owns `products`, `categories`, `cart`, `checkout`, `order-confirmation`, `success-stories`, `videos`, `account/*`, `auth/login`, `auth/register`. Has its own `layout.tsx` and `error.tsx`. The home page and its `loading.tsx` are in `(home)`: a `loading.tsx` directly in `(storefront)` would make missing products and categories answer 200 instead of 404.
- **`src/app/admin/`** — the back office. Deliberately *not* in a route group so `/admin/...` is a real URL prefix that `src/proxy.ts` can match on. Owns products, categories, orders, customers, reviews, videos, success-stories, doctors, discount-tiers, insights, settings.
- **`src/app/api/`** — 45 route handlers. Grouped by audience: `api/admin/*` (admin-only), `api/account/*` (owner-only), `api/doctor/*`, and a public tier (`api/products`, `api/categories`, `api/cart`, `api/newsletter`, `api/success-stories`, `api/videos`, `api/cloudinary`).

Also at the root of `app/`: `layout.tsx` (html/body, fonts, providers), `globals.css`, `robots.ts`, `sitemap.ts`, `manifest.ts`, `not-found.tsx`, `global-error.tsx`, `favicon.ico`.

**Why the split exists:** it lets the storefront and admin have completely different chrome (`(storefront)/layout.tsx` renders `Navbar`/`Footer`; `admin/layout.tsx` renders a fixed sidebar and forces `dir="ltr"` even in Arabic mode) while sharing one root layout for fonts and providers.

### `src/components/` — two component systems in one folder

This is the single most confusing thing in the repo. There are **two complete, overlapping UI systems**:

| System | Folders | Example |
|---|---|---|
| **shadcn-style** | `components/ui/`, `components/storefront/`, `components/admin/` | `components/ui/button.tsx` |
| **Atomic-design** | `components/atoms/`, `components/molecules/`, `components/organisms/`, `components/templates/` | `components/atoms/Button.tsx` |

Four names exist in both: `Button`, `CartDrawer`, `ProductCard`, `Footer`. Neither system won. Consumption is roughly 50/50 and split *within* the same feature — e.g. `(storefront)/cart/page.tsx` imports `atoms/Button` while `(storefront)/order-confirmation/page.tsx` imports `ui/button`; `admin/products/page.tsx` uses `atoms/Button` while `admin/orders/page.tsx` uses `ui/button`.

My read (uncertain): the shadcn set came first (it exists on `main`), and the atomic set arrived with the "Phase 2 — Clinical Ethereal UI Redesign" commit (`b524405`) as a redesign that was never finished migrating. `_stitch_designs/` at the repo root appears to be the design source for it.

- `components/providers/` — `AuthProvider` (wraps NextAuth `SessionProvider`, `refetchOnWindowFocus: false`, 5-min `refetchInterval`) and `AnalyticsProvider`.

### `src/lib/` — the actual application

- **`lib/db/schema.ts`** (802 lines) — the single source of truth for the data model. 25 tables, 11 enums, plus Drizzle `relations()` declarations.
- **`lib/db/index.ts`** (7 lines) — creates the Neon HTTP client and exports `db`. No pooling, no lazy init, no env validation: `neon(process.env.DATABASE_URL!)` runs at module load.
- **`lib/db/seed.ts`** — dev seed script (`npm run db:seed` via `tsx`), 11 products / 6 categories / 43 sizes.
- **`lib/services/*.ts`** (12 files) — the business-logic layer. Each exports a single plain object (`productService`, `cartService`, `orderService`, …) whose methods talk to Drizzle. This is the layer that route handlers *and* server components both call.
- **`lib/validators/index.ts`** — all Zod schemas and their inferred input types, one flat file.
- **`lib/stores/cart.store.ts`** — the Zustand cart, persisted to `localStorage` under key `comfab-cart`.
- **`lib/utils.ts`** — `cn()`, `formatPrice()`, `slugify()`, `generateOrderNumber()`.

### `src/proxy.ts` — the auth gate

Next.js 16 renamed `middleware.ts` to `proxy.ts`; this file is that. It calls `await auth()` on every matched request and enforces three rules: redirect anonymous users away from `/account/*` and `/checkout`; redirect non-admins away from `/admin/*`; redirect signed-in users away from `/auth/login|register`.

Its matcher is `["/((?!api|_next|.*\\..*).*)"]` — **API routes are explicitly excluded.** Every `/api/*` handler must therefore do its own authorization. Most do; several don't (see [gap-analysis.md](gap-analysis.md)).

### Supporting directories

- **`src/i18n/`** — `request.ts` resolves locale (cookie `locale` → `Accept-Language` → default `ar`) and loads `messages/{ar,en}.json`.
- **`src/types/`** — `index.ts` re-exports `InferSelectModel`/`InferInsertModel` types for every table plus composite types (`ProductWithRelations`, `CartWithItems`, …). `next-auth.d.ts` augments `Session.user` with `id`, `role`, and `doctorStatus`.
- **`src/hooks/use-analytics.ts`** — client hook that POSTs to `/api/analytics/events`.
- **`__tests__/`** — `unit/` (2 Vitest files: cart store, validators) and `manual/` (6 markdown checklists — human QA scripts, not automated).
- **`e2e/`** — 3 Playwright specs: storefront smoke, SEO, security headers.
- **`drizzle/`** — `0000_curly_scarlet_spider.sql` (370 lines, full initial schema) plus `meta/`.

---

## 3. Entry points: how a request enters the app

### Path A — a page request (e.g. `GET /products?category=burns-treatment`)

```
1. Vercel edge / Next server
2. next.config.ts headers()          → attaches X-Frame-Options, nosniff, Referrer-Policy, etc.
3. src/proxy.ts                      → matcher hits (not /api, not static)
                                        await auth() reads the JWT cookie
                                        /products is not protected → NextResponse.next()
4. src/app/layout.tsx (RSC)          → getLocale()/getMessages(), fonts,
                                        <AuthProvider><NextIntlClientProvider>
5. src/app/(storefront)/layout.tsx   → Navbar + Footer chrome
6. src/app/(storefront)/products/(list)/page.tsx (RSC, async)
                                     → awaits searchParams
                                     → categoryService.listRoots("active")   [unstable_cache, 300s]
                                     → <Suspense fallback={ProductGrid loading}>
                                          ProductGridData → productService.list(...)
7. src/lib/services/product.service.ts
                                     → Drizzle query builder
8. src/lib/db/index.ts               → Neon HTTP → Postgres
```

Note that step 6 calls the service **directly from the server component**. The page does *not* go through `/api/products`. That REST route exists in parallel and is used only by client components.

### Path B — an API request (e.g. `POST /api/orders`)

```
1. Vercel edge / Next server
2. next.config.ts headers()
3. src/proxy.ts                      → SKIPPED (matcher excludes /api)
4. src/app/api/orders/route.ts       → export async function POST
                                        await auth()          ← handler does its own authz
                                        manual field checks   (does NOT use createOrderSchema)
                                        cartService.getOrCreate(undefined, sessionId)
                                        orderService.create(...)
5. src/lib/services/order.service.ts → multiple sequential Drizzle statements (no transaction)
6. src/lib/db/index.ts               → Neon HTTP → Postgres
```

### Path C — the auth handshake

`src/app/api/auth/[...nextauth]/route.ts` is two lines: it re-exports `handlers` from `src/lib/auth.ts`. All NextAuth surface (`/api/auth/signin`, `/callback`, `/session`, `/csrf`, …) is generated there. `src/lib/auth.ts` configures the Drizzle adapter, the Credentials and Google providers, and the `jwt`/`session`/`signIn` callbacks that stamp `role` and `doctorStatus` onto the token.

### The three ways data reaches the browser

Worth internalising, because the codebase uses all three and mixes them within single features:

1. **RSC → service → DB.** Product listing, product detail, categories, admin dashboard tables. No HTTP hop.
2. **Client component → `fetch('/api/...')` → route handler → service → DB.** Cart mutations, wishlist, checkout submit, admin forms.
3. **Client component → Zustand store → `localStorage`.** The cart display.

Feature by feature, which of these is used and where they contradict each other is the subject of [feature-traces.md](feature-traces.md).
