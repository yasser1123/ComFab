# Gap Analysis — ComFab

> Audit target: `origin/develop` @ `045be63`. Findings are ranked by **production risk**, not by effort.
>
> **BLOCKER** — do not deploy. Money, data, or customer trust is lost, or the app cannot run.
> **HIGH** — deploy only with a known, accepted, time-boxed risk.
> **MEDIUM** — will hurt within weeks of launch.
> **COSMETIC** — real, but nobody gets paged.
>
> Per your instruction, BLOCKER and HIGH findings state the file and what is wrong. **No fixes are written.**

> **Status:** every BLOCKER, HIGH and MEDIUM below has since been fixed on
> `bugfix/production-blockers`, along with 7 of the 8 COSMETIC findings (C6,
> i18n, is deliberately left). See [remediation-log.md](remediation-log.md) for
> the finding-to-commit map, three corrections to this document (H9, H10, C1),
> and what was left undone. This file is kept as originally written, as the
> record of what the audit found.

**Headline count: 9 BLOCKER, 14 HIGH, 17 MEDIUM, 8 COSMETIC.**

The honest summary: this is a well-structured, feature-complete-looking application with a serious authorization hole, a cart that charges people for items they deleted, and an order record that doesn't add up. None of those are visible by clicking around. All three are in the money path.

---

## BLOCKER

### B1 — Success-story write endpoints are completely unauthenticated
`src/app/api/success-stories/route.ts` · `src/app/api/success-stories/[id]/route.ts`

`POST /api/success-stories`, `PATCH /api/success-stories/[id]`, and `DELETE /api/success-stories/[id]` contain **no `auth()` call and no role check**. Any anonymous request on the internet can create, edit, or delete success stories. `POST` validates only `if (!body.title || !body.titleAr)` and hands the raw body to `successStoriesService.create`, which writes `beforeImages`, `afterImages`, `patientName`, `patientQuote`, `status`, and `consentGiven` directly.

This table holds patient before/after photographs and quotes for a medical product. An attacker can publish arbitrary content under your brand, or delete every story you have, with a single unauthenticated `curl`. The admin UI at `src/components/admin/StoryForm.tsx:108-109` calls exactly these endpoints, which is why the protected `/admin` page gave false confidence.

### B2 — Cloudinary signing endpoint is an unauthenticated signing oracle
`src/app/api/cloudinary/sign/route.ts:17`

`POST /api/cloudinary/sign` takes an arbitrary `paramsToSign` object from any anonymous caller and returns `cloudinary.utils.api_sign_request(paramsToSign, apiSecret)`. There is no `auth()` call, no allowlist of signable parameters, and no rate limit.

Anyone can obtain a valid signature for any upload parameters against your Cloudinary account: unlimited uploads billed to you, arbitrary `public_id` with `overwrite: true` to replace existing product and patient images, and arbitrary `folder`. The API secret is never exposed, but the capability it protects is handed out freely.

### B3 — Cart mutations never reach the server; orders are built from a stale cart
`src/app/(storefront)/cart/page.tsx:83,100,101` · `src/lib/services/order.service.ts:41-54`

The cart page's "remove", "change quantity", and "clear all" handlers call `useCartStore` actions only. `PATCH /api/cart/items/[id]`, `DELETE /api/cart/items/[id]`, and `DELETE /api/cart` are implemented but **have no caller anywhere in `src/`** — I grepped the whole tree; the only client references to `/api/cart` are the two `POST`s in `AddToCartButton.tsx:55` and `QuickAddButton.tsx:105`.

`orderService.create` reads `cart_items` from the database. So the server cart only ever grows. A customer who adds three items, removes two, and checks out is charged for all three, while the checkout screen shows the price of one. The confirmation page reads the order number from the URL and never displays the real total, so nothing surfaces the discrepancy until the customer is billed.

### B4 — Order totals do not reconcile; the discount is unrecorded
`src/lib/services/order.service.ts:97-121`

`subtotal` is written pre-discount; `total` is written post-discount. There is no `discount` column on `orders`. For any approved doctor's order, `total ≠ subtotal + shipping_cost + tax`, and the discount amount cannot be recovered from the order row.

`src/lib/services/admin.service.ts:117-145` reports both columns to the admin orders screen, and `getDashboardStats` sums `orders.total` for revenue. Your books will not tie out and there is no audit trail for money you gave away. Note that `doctor_monthly_usage.discount_total` and `doctor_profiles.discount_tier_id` exist — the concept was modelled everywhere except where it's needed.

### B5 — No stock check and no stock decrement on order creation
`src/lib/services/order.service.ts:39-149`

`create()` never reads `product_sizes.stock_quantity` and never writes it. Stock is enforced only in client code (`src/lib/stores/cart.store.ts:58` clamps to `i.stock`; `src/components/storefront/AddToCartButton.tsx:132` disables the increment button), all of which is trivially bypassed by posting to `/api/cart` directly, and none of which is re-checked at order time.

Inventory never decreases. Every unit can be sold an unlimited number of times.

### B6 — Order creation is five unrelated writes with no transaction and no compensation
`src/lib/services/order.service.ts:107-142`

`INSERT orders` → `INSERT order_items` → `DELETE cart_items` → `SELECT`/`UPSERT doctor_monthly_usage` are four to five separate HTTP round-trips to Neon. `drizzle-orm/neon-http` (`src/lib/db/index.ts:2`) does not support transactions, and none is attempted.

A failure between statements 1 and 2 leaves an order row with zero items — which still counts toward revenue in `adminService.getDashboardStats`. A failure between 2 and 3 leaves a cart that will be ordered again. There is no idempotency key, so a double-submitted checkout creates two orders from one cart.

### B7 — Checkout discards the shipping address and the customer's phone number
`src/app/(storefront)/checkout/page.tsx:184-200` · `src/app/api/orders/route.ts:47-78`

The wizard collects `shippingAddress{line1, line2, city, state, zip}` when `useNewAddress` is true and `customerInfo{name, email, phone}` at step one, and posts both. The handler reads only `shippingAddress?.id` — `undefined` for a newly typed address — and nothing calls `addressService.create`. `customerInfo` is checked for truthiness at `route.ts:54` and then never referenced again.

Result: `orders.shipping_address_id` is `NULL` and no phone number is stored. This is a cash-on-delivery business in Egypt. Those orders are undeliverable and the customer is uncontactable.

### B8 — `GET /api/orders?orderNumber=` returns any order to anyone
`src/app/api/orders/route.ts:94-113`

No `auth()`, no ownership check. Supplying an order number returns the full order row plus all `order_items`. Order numbers come from `generateOrderNumber()` in `src/lib/utils.ts:26`: `CF-<base36 Date.now()>-<4 random base36 chars>`. The timestamp component is guessable to within a narrow window, leaving roughly 1.7M combinations per millisecond-window — enumerable, and there is no rate limit.

Leaks order totals, item names, quantities, payment method, and status. The correctly-implemented `src/app/api/account/orders/[id]/route.ts:26` does check ownership, which shows the pattern was understood and this route was simply missed.

### B9 — `main` is not deployable and is not the application
`main` @ `d7b78ca` · `drizzle/meta/_journal.json` on `main`

Your default branch contains 41 files: a Phase-1 skeleton with empty service stubs, `src/middleware.ts` containing a `// TODO: Add proper auth check` and no actual admin protection, and `src/lib/auth.ts:36` with a hardcoded `if (credentials.password !== "password") return null` and bcrypt commented out.

Separately, `main`'s `drizzle/meta/_journal.json` declares migration `0000_curly_scarlet_spider`, but **the SQL file does not exist** in `drizzle/` on that branch, and `.gitignore` excludes `drizzle/meta/`. `npm run db:migrate` cannot work from `main`. (`develop` does have the SQL file.)

Deploying `main` ships a store with a universal password. Deploying `develop` ships B1–B8. Neither branch is currently shippable, and the production branch is the worse of the two.

---

## HIGH

### H1 — `PATCH`/`DELETE /api/cart/items/[id]` have no session and no ownership check
`src/app/api/cart/items/[id]/route.ts:10,37` · `src/lib/services/cart.service.ts:154,171`

Both handlers take a raw `cart_items.id` from the URL and call `cartService.updateItem`/`removeItem`, which filter on `eq(cartItems.id, itemId)` alone — no cart, no session, no user. Any caller who knows or guesses a `cart_items` UUID can modify or delete any other shopper's cart line. Currently unreachable from the UI (see B3), which is the only mitigation.

### H2 — The server cart is keyed solely by an unauthenticated, unsigned cookie
`src/app/api/cart/route.ts:11,47,52` · `src/lib/services/cart.service.ts:41`

`/api/cart` reads a `cart-session` cookie and calls `cartService.getOrCreate(undefined, sessionId)` — **`userId` is always `undefined`**, even for signed-in users. The cookie value is generated at `route.ts:49` as `sess_${Date.now()}_${Math.random().toString(36).slice(2,10)}`: `Math.random()` is not cryptographically random and the timestamp is public. Anyone who forges or guesses a `cart-session` value adopts that cart, and `/api/orders` will then create an order from it against the *attacker's* account.

`carts.user_id` is never written by the running application, and `cartService.mergeCarts` (`cart.service.ts:211`) is dead code.

### H3 — `orders.shippingAddressId` is accepted from the request body with no ownership check
`src/app/api/orders/route.ts:48,76` · `src/lib/services/order.service.ts:117`

`shippingAddressId` is taken from the client body and written to the order without verifying that the address belongs to the authenticated user. Any authenticated user can attach another customer's address UUID to their own order. Combined with an admin order view that resolves the address, this is a PII disclosure path.

`createOrderSchema` exists at `src/lib/validators/index.ts:74` and requires a UUID — the route doesn't import it.

### H4 — `productService.getBySlug` does not filter on `isActive`
`src/lib/services/product.service.ts:98-116`

Deactivated products remain fully reachable at `/products/[slug]` with a working add-to-cart button, because the page (`src/app/(storefront)/products/[slug]/page.tsx`) calls `getBySlug` directly. `src/app/api/products/[slug]/sizes/route.ts:16` *does* check `eq(products.isActive, true)`, so the two halves of the same page disagree. "Unpublish" does not unpublish.

### H5 — `session.user` is set to `null` while its type says it is non-null
`src/lib/auth.ts:138-141`

```ts
if (token.error === "BlockedAccount") {
  session.user = null as any;
  return session;
}
```

`src/types/next-auth.d.ts` declares `Session.user` as a non-optional object. Every consumer written against that type — `src/app/(storefront)/cart/page.tsx:30` (`session?.user?.id`, safe) but also any `session.user.name` access — is now lying to the compiler. `src/proxy.ts:14` checks `!session?.user`, which happens to work; anything doing a direct property read on a blocked user's session throws at runtime. This is also the only `as any` in the entire codebase, which suggests it was known to be wrong.

### H6 — No rate limiting anywhere
`src/app/api/auth/register/route.ts` · NextAuth credentials sign-in · `src/app/api/newsletter/route.ts` · `src/app/api/analytics/events/route.ts` · `src/app/api/cloudinary/sign/route.ts` · `src/app/api/videos/[id]/view/route.ts` · `src/app/api/orders/route.ts` (GET)

There is no rate limiting, throttling, CAPTCHA, or lockout on any route. Credential stuffing against login is unbounded. Registration can be used to enumerate valid emails via the 409 at `register/route.ts:33`. `/api/analytics/events` accepts unbounded `eventData` jsonb from anonymous callers and inserts it — a direct storage-cost and table-bloat attack.

### H7 — `/api/analytics/events` performs no validation on attacker-controlled input
`src/app/api/analytics/events/route.ts:22-41`

`eventType`, `eventData`, and `pageUrl` are destructured from the body and inserted with no Zod schema and no type checks. `eventType` goes straight into a Postgres enum column: any value outside the 7 allowed produces a DB error surfaced as a generic 500. `eventData` is unbounded jsonb. `pageUrl` is unbounded text. Also note the cookie set at line 46 omits `secure`, unlike the cart cookie at `src/app/api/cart/route.ts:67`.

### H8 — No Content-Security-Policy, and `dangerouslySetInnerHTML` is in the render path
`next.config.ts:39-68` · `src/components/storefront/JsonLd.tsx:13`

The headers block sets `X-Content-Type-Options`, `X-Frame-Options`, `X-XSS-Protection`, `Referrer-Policy`, and `Permissions-Policy`. It sets **no CSP and no HSTS**. `X-XSS-Protection` is a deprecated header that modern browsers ignore — its presence in `e2e/security-headers.spec.ts:24` means the test suite is asserting the presence of a no-op while the header that matters is absent.

`JsonLd` injects `JSON.stringify(data)` into a `<script>` without escaping `<`/`>`. Product names and descriptions flow into `ProductJsonLd` from the admin-editable database. `createProductSchema` does not sanitise or constrain those strings.

### H9 — `proxy.ts` imports the full auth config, including `bcryptjs` and the DB client, into the middleware bundle
`src/proxy.ts:2` → `src/lib/auth.ts` → `src/lib/db/index.ts`, `bcryptjs`

`proxy.ts` runs on every non-API, non-static request. It imports `auth` from the complete NextAuth config, which pulls in the Drizzle adapter, the Neon client, and `bcryptjs`. NextAuth v5's documented pattern is a split config (an edge-safe `auth.config.ts` for middleware, the full config for the Node runtime) precisely to avoid this. No `export const runtime` is declared anywhere in `src/`.

**Uncertain:** I could not verify at runtime whether this fails to build for the edge runtime or merely inflates the middleware bundle and adds latency. It needs a `next build` against a real environment to settle. Either way, the `jwt` callback at `src/lib/auth.ts:103-119` issues a DB query on token refresh, meaning some page navigations carry a synchronous DB round-trip through middleware.

### H10 — All Radix UI packages are declared as `devDependencies`
`package.json` (develop), `devDependencies`

Thirteen `@radix-ui/react-*` packages are in `devDependencies`, but they are imported by runtime components (`src/components/ui/*`, dialogs, dropdowns, tabs). This works on Vercel because Vercel installs dev dependencies during the build and Next.js bundles them — but any build performed with `npm ci --omit=dev`, any Docker multi-stage build, or any CI that prunes dev dependencies will fail to compile. `@vitejs/plugin-react`, `jsdom`, `tsx`, and `dotenv` are correctly placed; these are not.

### H11 — CI never runs the tests
`.github/workflows/ci.yml`

The pipeline runs `npx tsc --noEmit`, `npm run lint`, and `npm run build`. It does not run `npm test` (Vitest) or `npm run test:e2e` (Playwright). The 733 lines of unit tests and 306 lines of E2E tests that exist are never executed by CI, so nothing prevents a regression in them from merging. The workflow also has no `develop → main` promotion job and no deploy step.

### H12 — No index on `carts.session_id`, the column every cart request queries
`src/lib/db/schema.ts:357-368`

`carts` has no indexes at all. `cartService.getOrCreate` runs `select … from carts where session_id = ?` on **every** `GET`/`POST`/`DELETE /api/cart` and on every order creation. That is a sequential scan of a table that grows by one row per anonymous visitor who touches a cart — and, because nothing ever deletes empty carts, it grows monotonically forever. `carts.user_id` is likewise unindexed. `addresses.user_id` is unindexed and is queried on every checkout page load.

### H13 — Secrets are read at module load with no validation, and there is no `.env.example` on `develop`
`src/lib/db/index.ts:5` · `src/lib/auth.ts:64-65` · `develop` has no `.env.example`

`neon(process.env.DATABASE_URL!)` executes at import time. A missing or malformed `DATABASE_URL` produces an opaque failure at first request rather than a clear boot-time error. `GoogleProvider({clientId: process.env.GOOGLE_CLIENT_ID, ...})` passes `string | undefined` where a string is expected. There is no env-validation module anywhere.

`.env.example` exists only on `main` and is missing `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `CLOUDINARY_URL`, and the two `NEXT_PUBLIC_CLOUDINARY_*` vars that your local `.env` actually contains. Nobody can bootstrap this project from `develop` without reading source.

*(Positive note: `.env` is correctly gitignored on both branches, and `git log --all` confirms no `.env` file has ever been committed. Only `.env.example` appears in history.)*

### H14 — `medical_license_number` is not unique; doctor role is self-granted
`src/lib/db/schema.ts:598` · `src/lib/services/doctor.service.ts:61-65`

`doctorProfiles.medicalLicenseNumber` has no unique constraint, so unlimited accounts can register the same licence number and each queue for wholesale-discount approval. Separately, `submitApplication` sets `users.role = "doctor"` immediately on submission, before any human review — `verificationStatus` stays `pending` and the discount is correctly gated on `"approved"` at `order.service.ts:70`, so no money leaks today, but the JWT role is user-controlled and any future `role === "doctor"` check inherits that.

Related: `doctor_profiles.monthly_quota` is stored, admin-settable, and **read by no code path**. `orderService.create` applies the tier discount without ever consulting the quota or `doctor_monthly_usage`. The quota is decorative.

---

## MEDIUM

**Authorization & validation**
- **M1** `PUT /api/admin/orders` (`src/app/api/admin/orders/route.ts:39`) passes `status` from the body straight into an enum column with no `z.enum` check — invalid values become an opaque 500.
- **M2** `src/app/(storefront)/products/page.tsx:20-27` bypasses `productListQuerySchema` entirely. `?page=abc` yields `Number(NaN)` into `.offset()`. The same surface is strictly validated in `src/app/api/products/route.ts:9`.
- **M3** `createSuccessStorySchema` and `createOrderSchema` exist in `src/lib/validators/index.ts` and are used by neither of their routes.
- **M4** `product_reviews.rating` has no CHECK constraint and no Zod schema anywhere. There is no review-submission route yet, so this is latent.
- **M5** `success_stories.consent_given` defaults to `false` and is never checked before a story can be set to `status: "published"` (`src/lib/services/stories.service.ts:96-97`). For patient imagery, consent should be a publish precondition, not a stored flag.
- **M6** `doctor_discount_tiers.tiers` bracket matching (`src/lib/services/doctor.service.ts:198-206`) takes the **first** matching bracket rather than the best, and nothing prevents overlapping or gapped ranges in the stored jsonb.
- **M7** Email is stored as typed. `src/app/api/admin/settings/admins/route.ts:65` lowercases on lookup; registration and `Credentials.authorize` do not. Case-variant duplicate accounts are possible and only one is admin-promotable.

**Data integrity & queries**
- **M8** N+1 in `src/lib/services/order.service.ts:203-211` — `listByUser` issues one query per order to fetch items. Drives `/account/orders`.
- **M9** `src/lib/services/product.service.ts:98` is called twice per product-page request (once in `generateMetadata`, once in the page body) with no `cache()` or `unstable_cache`, unlike the category equivalents. Six Neon HTTP round-trips per product page.
- **M10** `doctorService.incrementUsage` (`doctor.service.ts:233-274`) does read-then-write instead of `ON CONFLICT DO UPDATE`, despite `uniqueIndex("doctor_usage_month_idx")` existing precisely to make an upsert safe. Concurrent orders from one doctor lose an increment or violate the constraint.
- **M11** `cartService.getOrCreate` has no unique constraint backing it; concurrent first-requests create duplicate carts for one session.
- **M12** `categories.parent_id` has no FK constraint (`schema.ts:196`) — orphan parents are accepted by the database.
- **M13** No index on `product_tags.tag`, `analytics_events.user_id`, or `wishlists.product_id`.
- **M14** `analytics_events` has no retention policy, no partitioning, and no payload size bound. It will become the largest table in the database.
- **M15** Money is `decimal(10,2)` in Postgres and `parseFloat` in JavaScript at every arithmetic site (`cart.service.ts:194`, `order.service.ts:83`, `AddToCartButton.tsx:37`). Cent-level drift on large carts.

**Configuration**
- **M16** `next.config.ts:6` sets `allowedDevOrigins: ["*"]`. Dev-only, but it is a wildcard committed to the repo.
- **M17** `next.config.ts` `images.remotePatterns` lists `res.cloudinary.com` twice and includes `image.com` — an arbitrary third-party host that appears to be placeholder debris. Every listed host can serve images through your optimiser.

---

## COSMETIC

- **C1** Two complete UI systems (`components/ui|storefront` vs `components/atoms|molecules|organisms`) with four duplicated names — `Button`, `CartDrawer`, `ProductCard`, `Footer` — imported roughly 50/50, sometimes within one feature. Highest-probability location for future visual bugs.
- **C2** `src/lib/validators/index.ts` mixes Zod v4 (`z.email()`, line 6) with deprecated v3 style (`z.string().email()`, line 103; `z.string().uuid()` throughout) in one file.
- **C3** `@tanstack/react-query` is a production dependency and is imported nowhere.
- **C4** 105 `console.*` calls across `src/` serve as the entire logging strategy. No structured logging, no correlation IDs, no error reporting service. Vercel function logs are the only observability that exists.
- **C5** `README.md` claims "Next.js 15"; `package.json` pins `16.1.6`. The README's directory tree also lists `src/components/shared/` and `src/hooks/`, of which only `hooks/` exists (one file).
- **C6** `next-intl` is fully configured with `ar`/`en` catalogues, but `(storefront)/products`, `cart`, and `checkout` hardcode Arabic strings instead of calling `t()`. There is also no visible language switcher.
- **C7** `src/components/molecules/Pagination.tsx` exists but is not rendered by `(storefront)/products/page.tsx` — there is no way to reach page 2 of the public catalogue. `FilterSidebar` receives a hardcoded size list (`page.tsx:81-88`) that filters nothing.
- **C8** Dead schema: `coupons` and `custom_measurements` are referenced by no service, route, or component. `sessions`, `verificationTokens`, and `authenticators` are required by `DrizzleAdapter` but never written under the JWT strategy. `orders.paymob_order_id` and `orders.tax` are never written with a non-default value.

---

## Test coverage

| Kind | Files | What it covers | What it doesn't |
|---|---|---|---|
| Unit (Vitest) | `__tests__/unit/validators.test.ts` (492 lines), `__tests__/unit/cart-store.test.ts` (241) | Zod schemas; Zustand store reducers | **Zero service-layer tests.** `orderService.create`, `cartService`, `doctorService.getDiscountForQuantity`, `productService.list` — the entire business logic layer — are untested. |
| E2E (Playwright) | `e2e/storefront.spec.ts` (131), `e2e/seo.spec.ts` (127), `e2e/security-headers.spec.ts` (48) | Storefront smoke, metadata, headers | No checkout flow, no auth flow, no admin flow, no cart mutation. `e2e/security-headers.spec.ts` asserts the presence of the deprecated `X-XSS-Protection` and never checks for a CSP. |
| Manual | `__tests__/manual/*.md` (6 checklists) | Human QA scripts | Not executable. |
| CI | — | — | **Runs neither suite** (see H11). |

`vitest.config.mts` excludes `src/lib/db/**` from coverage, which is reasonable, but combined with the absence of service tests it means coverage numbers would flatter a codebase whose logic is entirely untested.

---

## Deployment readiness

| Item | Status |
|---|---|
| Production branch deployable | ❌ `main` is a Phase-1 skeleton with a hardcoded password (B9) |
| Migrations committed and runnable | ⚠ present on `develop`; SQL file missing on `main` (B9) |
| Env contract documented | ❌ no `.env.example` on `develop` (H13) |
| Env validated at boot | ❌ (H13) |
| Secrets out of git | ✅ verified — only `.env.example` has ever been committed |
| CI green gate | ⚠ builds and lints; runs no tests, has no deploy job (H11) |
| Payments | ❌ not implemented; COD only. `PAYMOB_*` vars and `paymob_order_id` are scaffolding. |
| Transactional email | ❌ not implemented. Order confirmation is "we'll call you." |
| Rate limiting | ❌ none (H6) |
| CSP / HSTS | ❌ neither (H8) |
| Error reporting | ❌ `console.error` only (C4) |
| Uptime / DB monitoring | ❌ none |
| Backups | ❓ Neon-side; nothing in the repo. Uncertain. |
| `vercel.json` / infra as code | ❌ none |

**Loading and error states** are the one area that is genuinely well covered: `loading.tsx` exists for the storefront root, products, product detail, categories, category detail, cart, checkout, success stories, videos, account, and admin; `error.tsx` for the storefront, products, and admin; plus `global-error.tsx` and `not-found.tsx`. Admin client pages carry their own `isLoading` states. The gap is that `error.tsx` boundaries only `console.error` — they report nowhere.

---

## What I would fix first, in order

1. **B1, B2** — two unauthenticated write endpoints. Smallest diff, largest risk reduction.
2. **B9** — decide what ships. `main` cannot be the production branch as it stands.
3. **B3, B5, B4, B7, B6** — the order path, in that order. Each is a money-correctness bug, and B3 and B5 are the two that produce customer-visible wrong charges.
4. **B8, H1, H2, H3** — the authorization gaps that remain once the order path is sound.
5. **H13, H10, H11** — the things that make a deploy reproducible.

Then step 10 of [build-order.md](build-order.md): extract the authorization helpers. Six of the findings above exist because a four-line auth check was copy-pasted into thirty handlers and omitted from four.
