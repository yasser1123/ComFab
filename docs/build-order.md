# Build Order — ComFab from an empty repo

> The dependency-ordered sequence in which this system would have to be built. Order matters more than detail: each step lists **what must exist first** and **what it unblocks**.
>
> This is not the order it *was* built in. The real history (visible in `git log origin/develop`) went Phase 1 → 9 with the doctor/B2B system bolted on near the end (`cae5cca`), and a full UI redesign landing after the features (`b524405`). Several of the problems in [gap-analysis.md](gap-analysis.md) are a direct result of that ordering — the cart was built before the auth-aware cart identity was settled, and the admin API surface was built before the authorization pattern was.
>
> Where the real build order caused a defect, I've marked it **↯**.

---

## Layer 0 — Foundation

### 1. Project scaffold
Next.js App Router + TypeScript strict + Tailwind v4 + ESLint/Prettier. `tsconfig` path alias `@/*`. Root `layout.tsx` with `<html>`/`<body>` only.

- **Requires:** nothing.
- **Unblocks:** everything.

### 2. Environment and secrets contract
`.env.example` enumerating every variable, and a **validated** env module that parses `process.env` once at boot and fails loudly on a missing var.

- **Requires:** step 1.
- **Unblocks:** the DB client, auth, Cloudinary, and — critically — makes every later step fail at boot instead of at first request.
- **↯** The real build never did this. `src/lib/db/index.ts:5` is `neon(process.env.DATABASE_URL!)` — a non-null assertion executed at module load. There is no env validation anywhere, and `develop` has no `.env.example` at all (it exists only on `main`).

### 3. Database client
Neon serverless + Drizzle, one exported `db`.

- **Requires:** 2.
- **Unblocks:** the schema and every service.
- **Design decision to make here, once:** the `neon-http` driver has **no transaction support**. Choosing it commits you to writing every multi-statement operation as independent statements. Order creation is where that bites. If you want transactions, you pick `neon-serverless` (WebSocket pool) *at this step*, not after you've written the order service.

### 4. Schema + migrations
`src/lib/db/schema.ts` and a generated, **committed** migration in `drizzle/`.

- **Requires:** 3.
- **Unblocks:** every feature below.
- Build in this internal order, because of FK dependencies:
  1. enums
  2. `users`
  3. Auth.js adapter tables (`accounts`, `sessions`, `verificationTokens`, `authenticators`) — required by `DrizzleAdapter` whether or not you use them
  4. `categories` (self-referencing)
  5. `products` → `product_sizes` → `product_tags`
  6. `addresses`
  7. `carts` → `cart_items`
  8. `orders` → `order_items`
  9. everything leaf-level: `wishlists`, `product_reviews`, `success_stories`, `educational_videos`, `newsletter_subscribers`, `analytics_events`
  10. B2B: `doctor_discount_tiers` → `doctor_profiles` → `doctor_monthly_usage`
- **↯** The real repo's `main` branch has a migration journal entry whose SQL file does not exist, and `.gitignore` excludes `drizzle/meta/`. Migrations were treated as disposable because `db:push` was used instead. Committing migrations is what makes step 22 (deploy) possible.

### 5. Types and validators
`src/types/index.ts` (Drizzle-inferred select/insert types) and `src/lib/validators/index.ts` (Zod schemas).

- **Requires:** 4.
- **Unblocks:** every route handler and form.
- **Rule to set now:** one schema per operation, used on **both** sides — client form and server handler. This is the single highest-leverage convention in the whole build. The real repo got it right for registration and wrong for orders and success stories.

### 6. Seed script
- **Requires:** 4.
- **Unblocks:** you can now *see* every UI you build. Without it, steps 9–13 are built blind.

---

## Layer 1 — Cross-cutting concerns

These must land **before** the first feature, because retrofitting them means touching every file written after.

### 7. Design tokens and the base component set
`globals.css` custom properties, then `Button`, `Input`, `Badge`, `Card`, `EmptyState`, `Heading`.

- **Requires:** 1.
- **Unblocks:** all UI.
- **↯** The real build produced two complete component systems (`components/ui/*` and `components/atoms|molecules|organisms/*`) because a redesign landed after the features were written. Decide the system once, here, and never fork it.

### 8. i18n
`next-intl` request config, `ar`/`en` catalogues, RTL `dir` on `<html>`.

- **Requires:** 1, 7.
- **Unblocks:** every user-facing string. Retrofitting i18n after building 30 pages means editing 30 pages — which is why the real repo has hardcoded Arabic strings throughout `(storefront)/products`, `cart`, and `checkout` despite having a working `next-intl` setup.

### 9. Auth
NextAuth v5 config, Drizzle adapter, Credentials + Google providers, `jwt`/`session` callbacks stamping `role`, module augmentation in `types/next-auth.d.ts`, `/api/auth/[...nextauth]` handler.

- **Requires:** 4, 5.
- **Unblocks:** every authorization decision below.

### 10. The authorization primitives
A shared `requireUser()` / `requireAdmin()` / `requireOwner(resource)` helper, and the `proxy.ts` page gate.

- **Requires:** 9.
- **Unblocks:** every protected route and page.
- **↯ This is the step the real build skipped**, and it is the root cause of the most severe findings. Instead of one helper, the same four lines were copy-pasted into ~30 handler bodies. Copy-paste has no compiler: the routes where it was never pasted (`api/success-stories/*`, `api/cloudinary/sign`) are silently public, and the routes that take an ID from the URL without an ownership check (`api/cart/items/[id]`) are silently IDOR-able. A helper you must *call* still doesn't force the issue, but it makes the omission visible in review.

### 11. Error handling and observability
`error.tsx` / `global-error.tsx` / `not-found.tsx` / `loading.tsx`, a typed API error shape, and a real logger wired to a sink.

- **Requires:** 7.
- **Unblocks:** every handler's catch block having somewhere to go. Retrofit cost is high: the real repo has 105 `console.*` calls that would each need rewriting.

### 12. Test harness
Vitest for units, Playwright for E2E, both wired into CI.

- **Requires:** 1.
- **Unblocks:** every subsequent step being verifiable. Later is worse — by the time there are 45 routes, nobody writes the backfill.

---

## Layer 2 — Catalogue (read-only)

### 13. Category service + public category pages
`categoryService` (with `unstable_cache`), `/categories`, `/categories/[slug]`.

- **Requires:** 4, 6, 7, 8.
- **Unblocks:** product filtering by category; the category tree that products hang off.

### 14. Product service + listing + detail
`productService.list` / `getBySlug`, `/products`, `/products/[slug]`, `ProductCard`, `ProductGrid`, `FilterSidebar`, `Pagination`.

- **Requires:** 13.
- **Unblocks:** everything commerce. Nothing can be added to a cart until there is a product page to add it from.
- **Get right here:** pagination wired to the UI, `isActive` filtered in *every* read path, and query params parsed through the same Zod schema the API uses.

### 15. SEO surface
`sitemap.ts`, `robots.ts`, `manifest.ts`, `generateMetadata` per page, JSON-LD.

- **Requires:** 13, 14 (it needs real URLs to emit).
- **Unblocks:** nothing technically — but it's cheap now and expensive to backfill across 20 pages.

---

## Layer 3 — Commerce

### 16. Cart
This is the step with the most consequential design decision in the build.

**Decide the identity model before writing a line:**
- Server-authoritative cart keyed by `user_id` when signed in and a signed session cookie when not, with a documented merge-on-login; the client store is a *cache* of the server response, and every mutation is a round-trip.
- **Or** client-authoritative: `localStorage` is the truth and the server cart doesn't exist; checkout posts the whole cart body and the server re-prices it.

Either is defensible. What is not defensible is having both and syncing one direction.

- **Requires:** 14 (products to add), 9 (to know who the cart belongs to).
- **Unblocks:** checkout.
- **↯** The real build wrote both. `cartService` has a complete server implementation including `mergeCarts`, the Zustand store has a complete client implementation, and the UI only ever calls the server on *add*. See [feature-traces.md](feature-traces.md#3-cart).

### 17. Addresses
`addressService`, `/api/account/addresses`, address form.

- **Requires:** 9.
- **Unblocks:** checkout. **Checkout cannot be built before this**, because an order needs somewhere to ship.
- **↯** The real build shipped a checkout that collects a new address and never persists it, because address creation wasn't a prerequisite — it was a parallel feature.

### 18. Order creation
`orderService.create`, `/api/orders`, `/checkout`, `/order-confirmation`.

- **Requires:** 16, 17, 9.
- **Unblocks:** order history, admin order management, payments, doctor usage tracking.
- **The invariants to establish here, because everything downstream trusts them:**
  - stock is checked *and decremented* against `product_sizes.stock_quantity`
  - the cart is re-priced server-side; client totals are display-only
  - `subtotal`, `discount`, `shipping`, `tax`, `total` are all stored, and `total` is reconstructible from them
  - order → items → cart-clear is atomic, or has a documented compensating path
  - the shipping address is persisted before the order references it
- **↯** The real build satisfies none of the five.

### 19. Order history
`/account/orders`, `/account/orders/[id]`, `/api/account/orders/*`.

- **Requires:** 18.
- **Unblocks:** nothing; it's the read side of 18. Cheap once 18 is right.

---

## Layer 4 — Admin

### 20. Admin shell + dashboard
`/admin` layout, sidebar, `adminService.getDashboardStats`.

- **Requires:** 10 (the role gate), and 14/18 to have anything to count.
- **Unblocks:** all admin CRUD.

### 21. Admin CRUD, in dependency order
Categories → Products (+ sizes, tags) → Orders → Customers → Reviews.

- **Requires:** 20. Each mirrors the corresponding public read path from Layer 2/3.
- **Unblocks:** operating the store without `psql`.
- **Note:** admin product creation needs image upload, so the Cloudinary signing endpoint lands here — **behind `requireAdmin()`**, not as a public route.

---

## Layer 5 — Content and growth

### 22. Success stories
Schema is already in place from step 4. Public list/detail + admin CRUD.

- **Requires:** 13 (category tagging), 21 (admin shell and upload).
- **Note:** this feature stores patient photographs and quotes. `consent_given` must be enforced as a publish precondition in the service, not just stored as a boolean.

### 23. Educational videos
Same shape as 22, simpler.

### 24. Newsletter
`/api/newsletter`, `NewsletterInput`. Ties to `categories` with `status = under_development`.

- **Requires:** 13.

### 25. Wishlist and reviews
- **Requires:** 9, 14. Both are leaf features; nothing depends on them.

### 26. Analytics events
`/api/analytics/events`, `AnalyticsProvider`, `use-analytics`.

- **Requires:** 9 (optional user attribution).
- **Unblocks:** admin insights (27). Build the write path before the read path or you have nothing to chart.
- **Decide now:** retention and event-payload bounds. An append-only unbounded table is a cost problem you can't retrofit cheaply.

### 27. Admin insights
Recharts dashboards over `analytics_events` and `orders`.

- **Requires:** 26 with real data in it, 20.

---

## Layer 6 — B2B

### 28. Discount tiers
`doctor_discount_tiers`, admin tier CRUD.

- **Requires:** 21.
- **Unblocks:** doctor profiles (a profile is assigned a tier).

### 29. Doctor application + verification
`doctor_profiles`, `/api/doctor/apply`, `/account/doctor`, `/admin/doctors`.

- **Requires:** 28, 9 (role model must already include `doctor`), 21.
- **↯** In the real build `doctor` was added to the `user_role` enum *after* the auth and proxy logic were written against `customer | admin`. `src/proxy.ts` still only compares against `"admin"`, and `types/next-auth.d.ts` had to be widened. Adding a role to a live system is a schema migration plus an audit of every role comparison — cheaper to enumerate the roles at step 4.

### 30. Discount application in orders
`getDiscountForQuantity`, `incrementUsage`, and the order columns to record the result.

- **Requires:** 29, 18.
- **This is a change to step 18's invariants**, not an addition alongside them. It needs `orders.discount_total` and `orders.discount_tier_id`, which means a migration, which means order creation gets revisited.
- **↯** The real build added the discount without adding the columns. That's the single clearest illustration of why order-total invariants belong at step 18: a later feature that changes what a total *means* will otherwise just quietly break it.

---

## Layer 7 — Production

### 31. Payments (Paymob)
Redirect/iframe flow, **HMAC-verified webhook**, `payment_status` transitions, idempotency on the webhook.

- **Requires:** 18 with correct totals. You cannot integrate a payment gateway against an order whose `total` doesn't reconcile.
- **Unblocks:** actually taking money. Currently unbuilt — only `cash_on_delivery` exists.

### 32. Transactional email
Order confirmation, doctor application status, password reset.

- **Requires:** 18, 29. Also implies `verificationTokens` finally gets used.
- Currently unbuilt. Note the confirmation page tells the customer "you'll receive confirmation by phone" — that's a manual process standing in for this step.

### 33. Rate limiting and abuse controls
On `/api/auth/register`, login, `/api/newsletter`, `/api/analytics/events`, `/api/cloudinary/sign`, `/api/videos/[id]/view`.

- **Requires:** the routes to exist.
- Currently unbuilt anywhere.

### 34. Observability
Structured logging, error reporting (Sentry or equivalent), uptime and DB latency monitoring.

- **Requires:** 11's error boundaries to have somewhere to report *to*.

### 35. Deployment
Vercel project, env vars per environment, `develop` → preview, `main` → production, migrations run as a deploy step, DB backups.

- **Requires:** committed migrations (step 4), validated env (step 2), green CI (step 12).

---

## The shortest honest summary

```
scaffold → env → db client → schema+migrations → types+validators → seed
        → design system → i18n → auth → AUTHZ HELPERS → error/loading → tests
        → categories → products → SEO
        → cart (pick ONE source of truth) → addresses → orders → order history
        → admin shell → admin CRUD
        → stories → videos → newsletter → wishlist/reviews → analytics → insights
        → discount tiers → doctor profiles → discount-in-orders
        → payments → email → rate limiting → observability → deploy
```

Three steps carry almost all the risk, and all three are places the existing code went wrong:

1. **Step 10 (authorization primitives)** — skip it and you get copy-pasted checks with holes in them.
2. **Step 16 (cart identity)** — pick both and you get two carts that disagree at the moment money changes hands.
3. **Step 18 (order invariants)** — leave them implicit and every later pricing feature silently corrupts them.
