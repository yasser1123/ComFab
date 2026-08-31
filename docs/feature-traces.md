# Feature Traces — ComFab

> All paths refer to `origin/develop`. Each trace follows: **UI → state → route handler → validation → service → database**.
>
> A recurring theme: this codebase has **three data-access patterns** and uses different ones for different features, sometimes for two halves of the *same* feature. Where that happens I've flagged it as `⚠ INCONSISTENT`.

**The three patterns:**

| | Pattern | Used by |
|---|---|---|
| **A** | Server Component → service → DB (no HTTP) | product list, product detail, categories, stories, videos, account pages |
| **B** | Client Component → `fetch('/api/…')` → route handler → service → DB | cart writes, wishlist, checkout, all admin mutations |
| **C** | Client Component → Zustand store → `localStorage` | cart *display* |

---

## 1. Product listing

**Pattern A**, with a parallel unused Pattern B route.

```
src/app/(storefront)/products/page.tsx           ProductsPage (RSC, async)
  ├─ await searchParams
  ├─ categoryService.listRoots("active")          ← src/lib/services/category.service.ts:7
  │    └─ unstable_cache(["category-roots"], revalidate 300, tags ["categories"])
  │         └─ db.select().from(categories).where(isNull(parentId), eq(status,…))
  ├─ <FilterSidebar categories sizes>              ← src/components/organisms/FilterSidebar.tsx
  └─ <Suspense fallback={<ProductGrid loading skeletonCount={8}/>}>
       └─ ProductGridData({searchParams})          (same file, line 19)
            └─ productService.list({page, limit:12, category, search, sortBy, status:"active"})
                 ← src/lib/services/product.service.ts:22
                 ├─ getCategoryIdBySlug(category)  unstable_cache, 300s, tag "categories"
                 ├─ builds conditions[]: isActive, categoryId, ilike(name|nameAr), gte/lte basePrice
                 └─ Promise.all([ rows query .limit().offset(), count() query ])
            └─ <ProductGrid products>              ← src/components/organisms/ProductGrid.tsx
                 └─ ProductCard × n                 ← src/components/molecules/ProductCard.tsx
```

**Validation:** none on this path. `productService.list` is called with values cast straight off `searchParams`:

```ts
page: Number(searchParams.page ?? 1),
sortBy: (searchParams.sortBy as "newest" | "price_asc" | "price_desc") ?? "newest",
```

`?page=abc` yields `Number("abc") === NaN`, which flows into `offset = (NaN-1)*12` and into the Drizzle `.offset()`. `?sortBy=` anything is a lying type assertion; it falls through the ternary chain in `product.service.ts:54-59` to `desc(createdAt)`, so it degrades safely, but by luck rather than design.

`⚠ INCONSISTENT` — `src/app/api/products/route.ts:9` **does** validate, with `productListQuerySchema.safeParse(raw)`. The same query surface is strictly validated over HTTP and completely unvalidated when rendered server-side. The schema exists; the page just doesn't use it.

`⚠ INCONSISTENT` — `/api/products` has no caller anywhere in `src/`. It's a public, unauthenticated, correctly-validated endpoint that only exists for external consumers you don't have.

**Dead filter UI:** `FilterSidebar` is passed a hardcoded `sizes` array (`page.tsx:81-88`, S…3XL). Nothing maps a size filter into the query. `productListQuerySchema` also accepts `tags`, `minPrice`, `maxPrice` — `productService.list` reads `minPrice`/`maxPrice` but never `tags`. There is a `Pagination` component in `src/components/molecules/Pagination.tsx` that this page does not render, so there is no way to reach page 2 of the storefront catalogue from the UI.

---

## 2. Product detail

**Pattern A** for the page, **Pattern B + C** for the add-to-cart widget.

```
src/app/(storefront)/products/[slug]/page.tsx
  ├─ generateMetadata()  → productService.getBySlug(slug)      ← 1st DB round-trip
  └─ ProductDetailPage() → productService.getBySlug(slug)      ← 2nd DB round-trip
       ← src/lib/services/product.service.ts:98
       ├─ db.select().from(products).where(eq(slug)).limit(1)
       └─ Promise.all([ productSizes where productId & isActive,
                        productTags where productId ])
       ├─ notFound() if null
       ├─ filter sizes to sizeType === "standard"
       ├─ <ProductImageGallery>   ← components/storefront/ProductImageGallery.tsx
       ├─ <ProductJsonLd> <BreadcrumbJsonLd>  ← components/storefront/JsonLd.tsx
       ├─ <AddToWishlist>         ← components/storefront/AddToWishlist.tsx
       └─ <AddToCartButton sizes product>
```

**Authorization gap:** `productService.getBySlug` does **not** filter on `isActive`. An admin who deactivates a product removes it from listings but the direct URL keeps serving it, with a working add-to-cart button. Compare `src/app/api/products/[slug]/sizes/route.ts:16`, which *does* check `eq(products.isActive, true)` — so the size endpoint 404s while the page it's on renders fine.

**Duplicated query:** `getBySlug` runs twice per request (once in `generateMetadata`, once in the page body) and is not wrapped in `unstable_cache` or React `cache()`, unlike the category equivalents. That's 6 DB round-trips per product page over Neon HTTP.

---

## 3. Cart

This is the feature where the architecture actually contradicts itself. There are **two independent carts** and they are never reconciled.

### 3a. The client cart (Pattern C — what the user sees)

```
src/lib/stores/cart.store.ts    useCartStore  (zustand + persist → localStorage "comfab-cart")
  items: CartItemData[]  keyed by sizeId
  addItem / updateQuantity / removeItem / clearCart / setItems
  totalItems() / subtotal()
```

`CartItemData` denormalises everything needed for display — `productName`, `productImage`, `sizeLabel`, `unitPrice`, `stock` — so the cart page never queries the server.

Read by: `src/app/(storefront)/cart/page.tsx:16`, `src/app/(storefront)/checkout/page.tsx:48`, `components/organisms/CartDrawer.tsx`, `components/storefront/CartDrawer.tsx`, `components/organisms/Navbar.tsx` (badge count).

### 3b. The server cart (Pattern B — what gets ordered)

```
POST /api/cart                       src/app/api/cart/route.ts:34
  ├─ addToCartSchema.safeParse(body)          ← validation present
  ├─ sessionId = cookies["cart-session"] ?? `sess_${Date.now()}_${random}`
  ├─ cartService.getOrCreate(undefined, sessionId)   ← userId is ALWAYS undefined
  │    ← src/lib/services/cart.service.ts:41
  │      select carts where sessionId … else insert carts
  ├─ cartService.addItem(cartId, {sizeId, quantity})  ← cart.service.ts:120
  │      select cart_items where cartId & sizeId → update quantity, else insert
  ├─ cartService.getSummary(cartId)                   ← cart.service.ts:187
  └─ response.cookies.set("cart-session", …, httpOnly, sameSite lax, 30d)
```

### The contradiction

| Action | Client store | Server cart |
|---|---|---|
| Add to cart (`AddToCartButton.tsx:41,55`) | ✅ updated | ✅ `POST /api/cart` |
| Add via quick-add (`QuickAddButton.tsx:95,105`) | ✅ updated | ✅ `POST /api/cart` |
| Change quantity (`cart/page.tsx:100`) | ✅ updated | ❌ **nothing** |
| Remove item (`cart/page.tsx:101`) | ✅ updated | ❌ **nothing** |
| Clear cart (`cart/page.tsx:83`) | ✅ updated | ❌ **nothing** |
| Order creation reads from | ❌ ignored | ✅ **this one** |

`PATCH /api/cart/items/[id]`, `DELETE /api/cart/items/[id]`, and `DELETE /api/cart` are fully implemented in `src/app/api/cart/items/[id]/route.ts` and `src/app/api/cart/route.ts:87`. I grepped the entire `src/` tree: **no component calls any of them.** The only client-side references to `/api/cart` are the two `POST`s.

Consequence: the server cart is append-only. Remove an item in the UI, then check out, and `orderService.create` reads the server cart and charges for the removed item. The user sees one total; the order records another. This is a correctness blocker, not a polish issue — see [gap-analysis.md](gap-analysis.md).

**Also:** `cartService.getOrCreate` accepts a `userId` and has a `mergeCarts(sessionId, userId)` method (`cart.service.ts:211`) for guest-cart-on-login. **Neither is ever called with a user.** `/api/cart` always passes `undefined` for `userId`. The `carts.user_id` column is never populated by the running application, and `mergeCarts` is dead code.

**Ownership:** `PATCH`/`DELETE /api/cart/items/[id]` take a raw `cart_items.id` and perform the mutation with **no session check and no ownership check whatsoever** — `cartService.updateItem(itemId, …)` filters only on `eq(cartItems.id, itemId)`. They're currently unreachable from the UI, which is the only reason this isn't being exploited.

---

## 4. Checkout / order creation

**Pattern B**, reading totals from Pattern C and items from Pattern B.

```
src/app/(storefront)/checkout/page.tsx  (client, 803 lines, 4-step wizard)
  state: customerInfo{name,email,phone}, shippingAddress{line1..zip},
         selectedAddressId, useNewAddress, paymentMethod, discountPercent
  ├─ useCartStore() → items, subtotal(), totalItems(), clearCart
  ├─ GET /api/account/addresses          → prefill saved addresses (line 82)
  ├─ GET /api/doctor/discount?quantity=N → discountPercent  (line 118)
  ├─ canProceed()  ← the ONLY validation: non-empty name/phone, line1/city
  └─ handleSubmitOrder()  (line 184)
       POST /api/orders  body {userId, customerInfo, shippingAddress?, shippingAddressId?, paymentMethod}
       ├─ clearCart()                     ← clears the LOCAL store only
       └─ router.push(`/order-confirmation?order=${orderNumber}`)

src/app/api/orders/route.ts:13  POST
  ├─ await auth()                        → 401 if no session
  ├─ db.select isActive from users       → 403 if blocked
  ├─ manual checks: customerInfo.name && customerInfo.phone
  ├─ cartService.getOrCreate(undefined, cookies["cart-session"])
  ├─ cartService.getSummary(cartId)      → 400 if empty
  └─ orderService.create({userId: session.user.id, cartId,
                          shippingAddressId: shippingAddressId || shippingAddress?.id,
                          paymentMethod})

src/lib/services/order.service.ts:39  create()
  1. select cart_items ⋈ product_sizes ⋈ products where cartId
  2. select doctor_profiles where userId
       └─ if approved → doctorService.getDiscountForQuantity(profileId, totalPieces)
  3. compute subtotal, discountAmount, shipping (free ≥ 1000 EGP else 50), tax = 0, total
  4. INSERT orders                       ← statement 1
  5. INSERT order_items (snapshots)      ← statement 2
  6. DELETE cart_items where cartId      ← statement 3
  7. doctorService.incrementUsage(...)   ← statements 4–5
```

**Validation:** `createOrderSchema` exists at `src/lib/validators/index.ts:74` and requires `shippingAddressId: uuid()` and `paymentMethod`. `⚠ INCONSISTENT` — **`/api/orders` never imports it.** It hand-rolls two truthiness checks instead. `paymentMethod` is destructured from the body with a default and written straight to the DB unvalidated.

### Three concrete data-loss bugs on this path

1. **A new shipping address is never persisted.** The wizard collects `shippingAddress{line1, line2, city, state, zip}` when `useNewAddress` is true, and sends it. The handler reads only `shippingAddress?.id` — which is `undefined` for a newly typed address. Nothing calls `addressService.create`. Result: `orders.shipping_address_id = NULL`. For a cash-on-delivery business, that order has **no delivery address**.
2. **`customerInfo` is discarded.** Name, email, and phone are required by `canProceed()` and re-checked by the route handler, then never written anywhere. The order is linked to `users.id`, so the phone the customer typed at checkout is lost; you get whatever is on the account, which is nullable.
3. **The discount vanishes.** `orderService.create` returns `{discountPercent, discountAmount}` to the caller, but writes `subtotal` = pre-discount and `total` = post-discount with nowhere in between. See [data-model.md](data-model.md#orders--order_items).

### No transaction, no stock check

Steps 4–7 are five separate HTTP round-trips to Neon. `drizzle-orm/neon-http` does not support transactions, and none is attempted. A failure after step 4 leaves an order with no items; a failure after step 5 leaves a paid-for cart that never cleared.

`orderService.create` **never reads `stock_quantity`** and never decrements it. Stock is enforced only in the client (`cart.store.ts:58` clamps to `i.stock`, `AddToCartButton.tsx:132` disables the + button). Any two customers can buy the last unit; stock never decreases at all.

### Confirmation page

`src/app/(storefront)/order-confirmation/page.tsx` is a client component that reads `?order=CF-…` and renders a success screen from the URL alone. It doesn't fetch the order. `GET /api/orders?orderNumber=…` exists for that purpose and is **unauthenticated** (`src/app/api/orders/route.ts:94`) — anyone who knows or guesses an order number gets the full order row.

---

## 5. Authentication

**Pattern B**, plus NextAuth's own machinery.

```
src/app/api/auth/[...nextauth]/route.ts   →  export { GET, POST } = handlers from src/lib/auth.ts

src/lib/auth.ts
  adapter: DrizzleAdapter(db, {usersTable, accountsTable, sessionsTable,
                               verificationTokensTable, authenticatorsTable})
  session: { strategy: "jwt" }            ← so sessionsTable is never written
  providers:
    Credentials.authorize()   (line 33)
      select users where email → null if absent
      null if !user.passwordHash          ← OAuth-only accounts can't password-login
      bcrypt.compare(password, passwordHash)
      throw new Error("BlockedAccount") if !isActive
      return {id, email, name: `${firstName} ${lastName}`, role}
    Google.profile()          (line 66)   → role hardcoded "customer"
  callbacks:
    signIn()   → re-query users.isActive, deny if false
    jwt()      → stamp role/id/picture; re-check isActive at most every 5 min
                 (token.activeCheckedAt); if role === "doctor", refresh doctorStatus
    session()  → project token.role/id/image/doctorStatus onto session.user;
                 if token.error === "BlockedAccount" → session.user = null as any
  events.createUser()  → split OAuth `name` into first/last, backfill image
  pages: { signIn: "/auth/login", newUser: "/auth/register" }
```

### Registration

```
src/app/(storefront)/auth/register/page.tsx  (client)
  ├─ registerSchema.safeParse(form)          ← client-side Zod, line 47
  ├─ POST /api/auth/register
  │    src/app/api/auth/register/route.ts:14
  │      registerSchema.safeParse(body)      ← server-side Zod, same schema ✅
  │      select users where email → 409 if exists
  │      bcrypt.hash(password, 12)
  │      insert users {email, passwordHash, firstName, lastName, phone, role:"customer"}
  ├─ signIn("credentials", {redirect:false})  ← auto-login
  ├─ if doctor path: POST /api/doctor/apply
  └─ router.push("/account/doctor" | "/account")
```

This is the **cleanest** trace in the codebase — same schema validated on both sides, proper hashing, duplicate check, correct status codes.

Two flaws: the email is stored **as typed**, never normalised. `/api/admin/settings/admins` looks users up with `email.trim().toLowerCase()` (`route.ts:65`) while registration and `Credentials.authorize` use the raw string. `Alice@x.com` and `alice@x.com` become two accounts, and only one is reachable by the admin promote tool. And `registerSchema` enforces only `min(8)` on the password — no complexity, no breach check, and no rate limit on the endpoint.

### Login

`src/app/(storefront)/auth/login/page.tsx` validates with `loginSchema` client-side, calls `signIn("credentials", {redirect: false})`, and on success does `router.push("/account")` + `router.refresh()`.

### Route protection

`src/proxy.ts` is the only gate for pages:

```
await auth()
  pathname startsWith /account or /checkout, no session  → redirect /auth/login?callbackUrl=…
  pathname startsWith /admin, role !== "admin"           → redirect /
  pathname is /auth/login|/auth/register, has session    → redirect /
matcher: ["/((?!api|_next|.*\\..*).*)"]                  ← /api is EXCLUDED
```

Because API routes bypass the proxy entirely, every handler is on its own. Most `api/admin/*` and `api/account/*` handlers do check (`await auth()` + `role !== "admin"`), and they do it by copy-pasting the same four lines into every exported function — there is no shared `requireAdmin()` helper. The copy-paste is currently correct in `api/admin/*`; the places it was never pasted at all are the problem (see feature 6 and [gap-analysis.md](gap-analysis.md)).

---

## 6. Admin

**Pattern B throughout** — every admin page is `"use client"` and fetches its own data, which is why the admin panel is the only part of the app with real loading/error states.

```
src/proxy.ts                        → blocks non-admins from /admin/* pages
src/app/admin/layout.tsx            → fixed sidebar, forces dir="ltr"
src/app/admin/page.tsx              (client)
  useEffect → GET /api/admin/stats  → adminService.getDashboardStats()
                                       11 parallel aggregate queries via Promise.all
             GET /api/admin/orders  → adminService.getRecentOrders()

src/app/admin/products/page.tsx     (client)
  fetchProducts()  GET  /api/admin/products?page&limit&search
  toggle active    PUT  /api/admin/products   {id, isActive}
  delete           DELETE /api/admin/products {id}
    src/app/api/admin/products/route.ts
      every handler: await auth(); role !== "admin" → 403     ✅
      POST → createProductSchema.extend({sizes, tags}).safeParse ✅
      PUT  → updateProductSchema.safeParse(fields)              ✅  (but `id` unvalidated)
      DELETE → `if (!id)` only                                  ⚠
      → productService.create/update/remove
      → revalidateTag("products", "max")
```

`api/admin/*` is consistently gated and mostly validated. Two soft spots: `PUT /api/admin/orders` passes `status` straight from the body into an enum column with no `z.enum` check (an invalid value produces a Postgres error surfaced as a generic 500), and product `id` is never checked to be a UUID.

### `⚠ INCONSISTENT` — the admin panel's own APIs are not all admin-gated

Two admin features call **public, unauthenticated** endpoints:

| Admin UI | Endpoint it calls | Auth on that endpoint |
|---|---|---|
| `src/components/admin/StoryForm.tsx:108-109` | `POST /api/success-stories`, `PATCH /api/success-stories/[id]` | **none** |
| `src/app/admin/success-stories/page.tsx:141` | `POST /api/success-stories/[id]` | **none** |
| `src/components/ui/CloudinaryUploadWidget.tsx:156` | `POST /api/cloudinary/sign` | **none** |

`src/app/api/success-stories/route.ts` and `.../[id]/route.ts` contain no `auth()` call and no role check on `POST`, `PATCH`, or `DELETE`. The `/admin` *page* is protected; the API it drives is world-writable. Same for the Cloudinary signature endpoint. These are the highest-severity findings in the audit and are detailed in [gap-analysis.md](gap-analysis.md).

Note also that `createSuccessStorySchema` exists in the validators file and the story routes **do not use it** — `POST` checks `if (!body.title || !body.titleAr)` and passes the raw body to `successStoriesService.create`.

---

## 7. Doctor / B2B (bonus — not in your list, but it's a major feature)

```
Registration with "I am a doctor" → POST /api/doctor/apply
  auth() ✅ → doctorApplicationSchema.safeParse ✅
  → doctorService.submitApplication(userId, data)
      insert doctor_profiles {verificationStatus: "pending", discountTierId: default tier}
      update users set role = "doctor"        ← self-service role escalation

Admin review  → /admin/doctors  → PATCH /api/admin/doctors/[id]
  auth + role admin ✅ → doctorReviewSchema ✅
  → doctorService.reviewApplication(profileId, data, reviewerId)

Cart/checkout → GET /api/doctor/discount?quantity=N
  → doctorService.getDiscountForQuantity(profileId, quantity)
      reads doctor_discount_tiers.tiers jsonb, first-matching bracket wins
```

`submitApplication` sets `users.role = "doctor"` immediately on application, before any review. `verificationStatus` stays `pending` and `order.service.ts:70` gates the discount on `=== "approved"`, so no money leaks — but the role in the JWT changes on the user's say-so, and `src/proxy.ts` only ever compares against `"admin"`, so nothing else keys off it today. Worth knowing before you add a `role === "doctor"` check anywhere.

---

## Summary of cross-feature inconsistencies

| # | Inconsistency | Where |
|---|---|---|
| 1 | Cart state is split between Zustand and the DB; only additions sync. Orders read the DB cart. | `cart.store.ts` vs `cart.service.ts` |
| 2 | Query params validated by Zod in `/api/products` but not in the RSC page that actually serves users | `api/products/route.ts:9` vs `(storefront)/products/page.tsx:20` |
| 3 | `createOrderSchema` and `createSuccessStorySchema` exist but their routes don't use them | `validators/index.ts:74,81` |
| 4 | `isActive` filter applied in `/api/products/[slug]/sizes` but not in `productService.getBySlug` | `api/products/[slug]/sizes/route.ts:16` |
| 5 | Email lowercased in admin promote, raw everywhere else | `api/admin/settings/admins/route.ts:65` |
| 6 | `api/admin/*` uniformly auth-gated; `api/success-stories/*` and `api/cloudinary/sign` not gated at all, though only admins use them | see §6 |
| 7 | Two `Button`, two `CartDrawer`, two `ProductCard`, two `Footer` components; import choice varies page by page | `components/ui|storefront` vs `components/atoms|molecules|organisms` |
| 8 | `unstable_cache` used for categories, not for products-by-slug (which is queried twice per request) | `category.service.ts` vs `product.service.ts:98` |
| 9 | Auth check is copy-pasted into ~30 handler bodies rather than extracted | all of `api/admin/*`, `api/account/*` |
| 10 | Zod v4 (`z.email()`) and deprecated v3 (`z.string().email()`) styles in one file | `validators/index.ts:6` vs `:103` |
