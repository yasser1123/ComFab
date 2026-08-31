# Data Model — ComFab

> Reverse-engineered from `src/lib/db/schema.ts` (802 lines) on `origin/develop`, cross-checked against the generated migration `drizzle/0000_curly_scarlet_spider.sql` (370 lines) and `drizzle/meta/0000_snapshot.json`.
>
> **25 tables, 11 enums.** The schema on your checked-out `main` branch is a different, smaller schema (18 tables, no auth-adapter tables, no doctor tables, `user_role` without `doctor`). Do not read `main`'s schema and expect this.

---

## Enums

| Enum | Values |
|---|---|
| `user_role` | `customer`, `doctor`, `admin` |
| `doctor_verification_status` | `pending`, `under_review`, `approved`, `rejected` |
| `category_status` | `active`, `under_development`, `inactive` |
| `size_type` | `standard`, `custom` |
| `order_status` | `pending`, `confirmed`, `processing`, `shipped`, `delivered`, `cancelled` |
| `payment_status` | `pending`, `paid`, `failed`, `refunded` |
| `story_status` | `draft`, `published`, `archived` |
| `video_category` | `care`, `usage`, `medical`, `general` |
| `coupon_type` | `percentage`, `fixed` |
| `measurement_status` | `submitted`, `under_review`, `approved`, `rejected` |
| `analytics_event_type` | `page_view`, `search`, `add_to_cart`, `remove_from_cart`, `checkout_start`, `purchase`, `video_view` |

---

## ER diagram

```mermaid
erDiagram
    users ||--o{ accounts : "oauth links"
    users ||--o{ sessions : "db sessions (unused)"
    users ||--o{ authenticators : "webauthn (unused)"
    users ||--o{ addresses : has
    users ||--o{ orders : places
    users ||--o{ carts : owns
    users ||--o{ wishlists : saves
    users ||--o{ product_reviews : writes
    users ||--o{ analytics_events : generates
    users ||--o{ custom_measurements : submits
    users ||--o| doctor_profiles : "applies as"
    users ||--o{ doctor_profiles : "reviews (reviewed_by)"

    doctor_discount_tiers ||--o{ doctor_profiles : "assigned tier"
    doctor_profiles ||--o{ doctor_monthly_usage : "tracked per month"

    categories ||--o{ categories : "parent of"
    categories ||--o{ products : contains
    categories ||--o{ success_stories : "tagged with"
    categories ||--o{ educational_videos : "tagged with"
    categories ||--o{ newsletter_subscribers : "interest in"

    products ||--o{ product_sizes : "sold as"
    products ||--o{ product_tags : "labelled by"
    products ||--o{ product_reviews : receives
    products ||--o{ wishlists : "saved in"
    products ||--o{ custom_measurements : "measured for"

    product_sizes ||--o{ cart_items : "added as"
    product_sizes ||--o{ order_items : "ordered as"

    carts ||--o{ cart_items : contains
    orders ||--o{ order_items : contains
    addresses ||--o{ orders : "ships to"
    order_items ||--o| custom_measurements : "may require"

    users {
        uuid id PK
        text name "OAuth display name"
        text email UK "NOT NULL"
        text password_hash "NULLABLE — OAuth users have none"
        text first_name "NULLABLE"
        text last_name "NULLABLE"
        varchar phone
        user_role role "default customer"
        boolean is_active "default true — soft ban"
        timestamp emailVerified
        text image
        timestamp created_at
        timestamp updated_at
    }
    accounts {
        uuid userId FK
        text type
        text provider PK
        text providerAccountId PK
        text refresh_token
        text access_token
        integer expires_at
        text token_type
        text scope
        text id_token
        text session_state
    }
    sessions {
        text sessionToken PK
        uuid userId FK
        timestamp expires
    }
    verificationTokens {
        text identifier PK
        text token PK
        timestamp expires
    }
    authenticators {
        text credentialID UK
        uuid userId PK
        text providerAccountId
        text credentialPublicKey
        integer counter
        text credentialDeviceType
        boolean credentialBackedUp
        text transports
    }
    addresses {
        uuid id PK
        uuid user_id FK
        varchar label "default home"
        text line1
        text line2
        text city
        text state
        varchar zip
        text country "default Egypt"
        boolean is_default
    }
    categories {
        uuid id PK
        uuid parent_id "self-ref, NO FK constraint"
        text name
        text name_ar
        text slug UK
        text description
        text description_ar
        text image_url
        integer sort_order
        category_status status
        text coming_soon_message
        text coming_soon_message_ar
        timestamp created_at
        timestamp updated_at
    }
    products {
        uuid id PK
        uuid category_id FK "NOT NULL, no cascade"
        text name
        text name_ar
        text slug UK
        text description
        text description_ar
        text short_description
        text short_description_ar
        decimal base_price
        varchar sku UK
        jsonb images "string[]"
        boolean is_active
        boolean sizing_customizable
        jsonb metadata
        timestamp created_at
        timestamp updated_at
    }
    product_sizes {
        uuid id PK
        uuid product_id FK "cascade"
        varchar size_label
        size_type size_type
        jsonb measurements
        decimal price_modifier "default 0"
        integer stock_quantity "default 0"
        boolean is_active
        varchar sku UK
    }
    product_tags {
        uuid id PK
        uuid product_id FK "cascade"
        varchar tag
    }
    product_reviews {
        uuid id PK
        uuid product_id FK "cascade"
        uuid user_id FK "cascade"
        integer rating "NO CHECK constraint"
        text comment
        boolean is_approved "default false"
        timestamp created_at
    }
    success_stories {
        uuid id PK
        text title
        text title_ar
        text excerpt
        text excerpt_ar
        text full_story
        text full_story_ar
        jsonb before_images "string[]"
        jsonb after_images "string[]"
        text patient_name
        boolean is_anonymous "default true"
        text patient_quote
        text patient_quote_ar
        uuid category_id FK
        jsonb product_slugs "DENORMALISED string[]"
        story_status status "default draft"
        boolean consent_given "default false"
        integer sort_order
        timestamp treatment_date
        timestamp created_at
        timestamp updated_at
    }
    carts {
        uuid id PK
        uuid user_id FK "NULLABLE"
        text session_id "NULLABLE, NOT INDEXED"
        timestamp created_at
        timestamp updated_at
    }
    cart_items {
        uuid id PK
        uuid cart_id FK "cascade"
        uuid size_id FK "no cascade"
        integer quantity "default 1, NO CHECK"
    }
    orders {
        uuid id PK
        uuid user_id FK "NOT NULL, no cascade"
        varchar order_number UK
        order_status status "default pending"
        decimal subtotal "PRE-discount"
        decimal shipping_cost
        decimal tax "always 0"
        decimal total "POST-discount"
        uuid shipping_address_id FK "NULLABLE"
        varchar payment_method
        payment_status payment_status
        text paymob_order_id "unused"
        text tracking_number
        timestamp created_at
        timestamp updated_at
    }
    order_items {
        uuid id PK
        uuid order_id FK "cascade"
        uuid size_id FK "NULLABLE — survives product deletion"
        text product_name_snapshot
        varchar size_label_snapshot
        decimal unit_price_snapshot
        integer quantity
    }
    wishlists {
        uuid id PK
        uuid user_id FK "cascade"
        uuid product_id FK "cascade"
        timestamp created_at
    }
    educational_videos {
        uuid id PK
        text title
        text title_ar
        text description
        text description_ar
        text video_url
        text thumbnail_url
        uuid category_id FK
        video_category video_category
        integer sort_order
        boolean is_published
        integer view_count
        timestamp created_at
    }
    analytics_events {
        uuid id PK
        uuid user_id FK "NULLABLE, NOT INDEXED"
        text session_id
        analytics_event_type event_type
        jsonb event_data
        text page_url
        text referrer
        text user_agent
        timestamp created_at
    }
    newsletter_subscribers {
        uuid id PK
        text email UK
        uuid category_id FK
        boolean is_active
        timestamp subscribed_at
    }
    coupons {
        uuid id PK
        varchar code UK
        coupon_type type
        decimal value
        decimal min_order_amount
        integer usage_limit
        integer used_count
        timestamp expires_at
        boolean is_active
    }
    custom_measurements {
        uuid id PK
        uuid user_id FK
        uuid product_id FK
        uuid order_item_id FK
        jsonb measurements
        measurement_status status
        text reviewer_notes
        timestamp created_at
    }
    doctor_discount_tiers {
        uuid id PK
        varchar name
        text description
        jsonb tiers "DENORMALISED bracket array"
        boolean is_default
        boolean is_active
        timestamp created_at
    }
    doctor_profiles {
        uuid id PK
        uuid user_id FK UK "cascade"
        varchar medical_license_number "NOT unique"
        text specialization
        text hospital_or_clinic
        integer years_of_experience
        text medical_id_url
        text license_document_url
        text additional_document_url
        doctor_verification_status verification_status
        text verification_notes
        uuid reviewed_by FK
        timestamp reviewed_at
        uuid discount_tier_id FK
        integer monthly_quota "default 0, NEVER ENFORCED"
        timestamp created_at
        timestamp updated_at
    }
    doctor_monthly_usage {
        uuid id PK
        uuid doctor_profile_id FK "cascade"
        integer month
        integer year
        integer pieces_ordered
        decimal discount_total
    }
```

---

## Table-by-table: what it stores and why it looks like that

### Auth cluster

#### `users`
Identity for all three roles. One table, discriminated by `role`.

**Non-obvious:** `password_hash`, `first_name`, and `last_name` are all **nullable**, and there is a separate `name` column. This is the scar tissue from bolting Google OAuth onto a credentials-first design: OAuth users arrive with only `name` and no password, so the original `NOT NULL` constraints had to be dropped. `src/lib/auth.ts:154-165` then has a `createUser` event that splits `name` on whitespace to backfill `first_name`/`last_name`. Every read path must now handle three possible name representations.

`is_active` is a **soft ban**, not a soft delete — there is no `deleted_at` anywhere in this schema. `src/lib/auth.ts:98-119` re-checks it at most once every 5 minutes per JWT, which is an explicit, commented trade-off: a banned user keeps a working session for up to 5 minutes.

#### `accounts`, `sessions`, `verificationTokens`, `authenticators`
Verbatim Auth.js Drizzle-adapter tables — note the camelCase column names (`userId`, `sessionToken`, `credentialID`), which clash with the snake_case convention everywhere else. That's not a choice, it's the adapter's required shape.

**`sessions` and `verificationTokens` and `authenticators` are dead weight.** `src/lib/auth.ts:25` sets `session: { strategy: "jwt" }`, so the adapter never writes to `sessions`. There is no email-verification flow, so `verificationTokens` is never written. There is no WebAuthn code, so `authenticators` is never written. They exist because `DrizzleAdapter` demands the full set.

### Catalogue cluster

#### `categories`
Self-referencing tree via `parent_id`, plus a bilingual name/description pair on every text field.

**Non-obvious #1:** `parent_id` is declared as a bare `uuid("parent_id")` with **no `.references()`** (`schema.ts:196`). There is no foreign key constraint in the generated SQL. The Drizzle `relations()` block at `schema.ts:687-694` *describes* the relationship for the query API, but the database will happily accept an orphan `parent_id`. My guess: `.references(() => categories.id)` on a self-reference needs an explicit type annotation to avoid a TS circularity error, and dropping the constraint was the path of least resistance.

**Non-obvious #2:** `status: under_development` plus `coming_soon_message`/`coming_soon_message_ar`. This is a business requirement encoded in the schema — categories are launched publicly before they have products, showing a "coming soon" panel. That is why `newsletter_subscribers.category_id` exists: notify-me-when-live.

#### `products`
**Non-obvious:** `images` is a `jsonb` string array, not a `product_images` table. Fine for a small catalogue; means you cannot query "which products use this Cloudinary asset", cannot order or caption images, and cannot index them. `metadata` is an untyped `jsonb` escape hatch that is currently written by the admin form but read by nothing.

`category_id` is `NOT NULL` with **no `onDelete`**, i.e. `NO ACTION`. Deleting a category with products fails at the DB level. There is no code path that catches this — `admin.service.ts` only ever updates category *status*, never deletes.

#### `product_sizes`
This is the real sellable unit. Price is `products.base_price + product_sizes.price_modifier`, computed in application code in at least four places (`cart.service.ts:194-196`, `order.service.ts:83-84`, `AddToCartButton.tsx:37-38`, `AddToCartButton.tsx:147-150`). **Stock lives here and only here.**

**Non-obvious:** `sku` is unique here *and* on `products`, with different lengths (60 vs 50) — a size-level SKU is the parent SKU plus a suffix. `size_type: custom` + the `measurements` jsonb is scaffolding for the made-to-measure feature that `custom_measurements` also anticipates; neither is wired to any UI.

#### `product_tags`
A one-row-per-tag child table rather than a `jsonb` array — inconsistent with how `images` and `product_slugs` were modelled. It has an index on `product_id`, but **no index on `tag`**, so "find products with tag X" is a full scan. The `productListQuerySchema` accepts a `tags` param that no service ever reads.

#### `product_reviews`
`rating integer` with **no CHECK constraint** and no Zod schema — nothing prevents `rating: -9999`. `is_approved` defaults to `false`, i.e. moderation-by-default, which the admin reviews page drives.

### Commerce cluster

#### `carts` / `cart_items`
`carts` has both `user_id` and `session_id`, both nullable, to support guest carts that merge on login (`cart.service.ts:211-235`).

**Non-obvious and important:** `session_id` is the column the running application actually queries on — `/api/cart` reads a `cart-session` cookie and never passes `userId` at all — and it has **no index**. Every cart read is a sequential scan of `carts`. There is also no unique constraint on either column, so `getOrCreate` racing with itself creates duplicate carts.

`cart_items.quantity` has a default of 1 and no CHECK; negative quantities are rejected only by Zod at the API edge.

#### `orders` / `order_items`
`order_items` is a **deliberate snapshot table**: `product_name_snapshot`, `size_label_snapshot`, `unit_price_snapshot` are copied at order time so that renaming a product or changing its price never rewrites history. `size_id` is nullable with no cascade for the same reason — deleting a product nulls the link but the order line survives. This is the best-designed part of the schema and the comment at `order.service.ts:36` says so explicitly.

**Non-obvious and broken:** there is **nowhere to store the doctor discount**. `order.service.ts:97-102` computes `discountAmount`, subtracts it from the subtotal, and writes `subtotal` = pre-discount, `total` = post-discount. So for any doctor order, `total ≠ subtotal + shipping_cost + tax`, and the discount is unrecoverable from the row. Interestingly, the columns `discount_total` and `discount_tier_id` **do** exist on `doctor_monthly_usage` and `doctor_profiles`, so the concept was modelled — just not on the order. Admin order views and any future accounting will silently mis-total.

`tax` exists but `order.service.ts:101` hardcodes `const tax = 0`. `paymob_order_id` exists but no code writes it.

`shipping_address_id` is **nullable**, which the checkout flow relies on in a way that loses data — see [feature-traces.md](feature-traces.md).

#### `wishlists`
`uniqueIndex("wishlists_user_product_idx").on(userId, productId)` — the composite unique doubles as the lookup index for "this user's wishlist". Correct and cheap. No index on `product_id` alone, so "who wishlisted this product" is a scan; nothing asks that today.

### Content cluster

#### `success_stories`
Stores patient before/after photographs, names, and quotes for a **medical** product. `is_anonymous` defaults to `true` and `consent_given` defaults to `false` — sensible defaults for what is effectively health data.

**Non-obvious:** `product_slugs` is a denormalised `jsonb` array of product *slugs*, not a join table of product IDs. Slugs are mutable (`updateProductSchema` allows changing `slug`), so this reference silently rots the moment a product is renamed. My guess at the reason: it was easier to render links from slugs than to join. Note the inconsistency with `product_tags`, which *was* normalised.

Given the content, note that `consent_given` is a boolean the schema records but **nothing in the application enforces** — `stories.service.ts:97` defaults it to `false` and the create path never checks it before allowing `status: published`.

#### `educational_videos`
`view_count` is an integer incremented by `videoService.incrementViewCount`, called from an unauthenticated, unthrottled endpoint. Fine for a vanity metric; it is not a trustworthy number.

#### `analytics_events`
Append-only event log. Indexed on `event_type` and `created_at` but **not on `user_id`**, and there is no retention policy, no partitioning, and no size bound on `event_data`. This table will become the largest in the database and nothing in the codebase reads from it except the admin insights queries.

#### `newsletter_subscribers`
Straightforward. `category_id` ties a subscription to a "coming soon" category. No unsubscribe token column — `is_active` can only be flipped by direct DB access, since no admin UI or route touches this table.

#### `coupons`
**Completely unused.** No service, no route, no UI references `coupons` anywhere in `src/`. It is schema-only speculation. `used_count` has no mechanism to increment it.

#### `custom_measurements`
Also unused — the Phase-2 made-to-measure feature. It references `order_items.id`, which is the only place in the schema where a domain table hangs off an order line.

### Doctor / B2B cluster

This is the most recent addition (commit `cae5cca`) and the most complex business logic in the app.

#### `doctor_discount_tiers`
**Non-obvious:** the actual discount brackets live in a single `jsonb` column, `tiers`, typed as `{minQuantity, maxQuantity, discountPercent}[]`. They are not rows. This means brackets can't be queried, can't be constrained (nothing stops overlapping or gapped ranges, or `discountPercent: 500`), and bracket matching happens in a JS `for` loop at `doctor.service.ts:198-206` that takes the **first** match rather than the best one. My guess at the reason: a tier is always read whole and never queried by bracket, so jsonb was the fast path. The cost is that all validation moved into `discountTierSchema` at the API edge, which admin routes do apply — but a tier written by any other path is unchecked.

#### `doctor_profiles`
One profile per user (`user_id` is `.unique()`). Holds uploaded identity documents as Cloudinary URLs: `medical_id_url` (required), `license_document_url`, `additional_document_url`.

**Non-obvious:** `medical_license_number` is **not unique**. Two accounts can claim the same medical licence. For a scheme that grants wholesale pricing, that is a fraud vector rather than a style choice.

`monthly_quota` is stored and settable by admins but **never read by any code path** — `order.service.ts` applies the tier discount without ever consulting the quota or `doctor_monthly_usage`. The quota is decorative.

`reviewed_by` is a second FK from `doctor_profiles` back to `users`, which is why `usersRelations` needs two named relations to disambiguate.

#### `doctor_monthly_usage`
Aggregate roll-up, one row per (doctor, month, year), enforced by `uniqueIndex("doctor_usage_month_idx")`. It is a **derived table** — the same numbers could be computed from `orders`, except that they can't, because (as noted above) the discount is never stored on the order. So this table is the *only* record that a discount was ever applied.

**Non-obvious:** `incrementUsage` (`doctor.service.ts:233-274`) does a read-then-write instead of using the unique index with `ON CONFLICT DO UPDATE`. Two concurrent orders from the same doctor will either lose an increment or violate the unique constraint. The unique index exists to make an upsert safe; the code doesn't use it.

---

## Cross-cutting observations

- **No soft deletes anywhere.** `is_active` on `users`/`products`/`product_sizes`/`coupons` is a visibility flag, and deletes are hard (`productService.remove` is a real `DELETE`). Deleting a product cascades away its sizes, tags, reviews, and wishlist entries. Orders survive only because of the snapshot columns.
- **No `updated_at` on** `addresses`, `cart_items`, `order_items`, `wishlists`, `educational_videos`, `analytics_events`, `newsletter_subscribers`, `coupons`, `custom_measurements`, `doctor_monthly_usage`, or any auth-adapter table. Inconsistent, and it makes auditing changes impossible on exactly the tables (addresses, order items) where you'd want it.
- **Money is `decimal(10,2)` in the DB and `parseFloat` in JS.** Drizzle returns `decimal` as a string; every arithmetic site converts to float. `10,2` caps any single value at 99,999,999.99 EGP, which is fine, but float arithmetic on prices will produce cent-level drift on large carts.
- **Bilingual duplication is pervasive** — every user-visible text field has a `_ar` twin, all `NOT NULL` on names and titles. This forces the admin to fill both, which the forms do enforce via Zod. It's verbose but consistent, and it's the right call over a translations join table at this scale.
- **The migration story is broken on `main`.** `develop` has `drizzle/0000_curly_scarlet_spider.sql`; `main` has the journal entry for that migration but **the SQL file itself is absent**, and `.gitignore` on `main` ignores `drizzle/meta/`. See [gap-analysis.md](gap-analysis.md).
