# Remediation Log

Branch `bugfix/production-blockers`, branched from `develop` @ `d91d2b6`.

`develop` is deliberately left untouched with every issue intact, so the same
findings can be worked through independently and compared against this branch.

[gap-analysis.md](gap-analysis.md) is left as originally written — it is the
record of what the audit found. This file records what was done about it, and
corrects the audit where the audit was wrong.

---

## BLOCKER — all 9 resolved

| ID | Finding | Commit |
|---|---|---|
| B1 | Success-story write endpoints unauthenticated | `016575c` |
| B2 | Cloudinary signing endpoint an open signing oracle | `87452de` |
| B3 | Cart mutations never reached the server; orders built from a stale cart | `8fa035c` |
| B4 | Order totals did not reconcile; discount unrecorded | `26255d0` |
| B5 | No stock check or decrement at order time | `af4c1c4` |
| B6 | No transaction, no compensation, no idempotency | `3404a4a` |
| B7 | Checkout discarded the delivery address and phone number | `6a3eb0d` |
| B8 | `GET /api/orders` returned any order to anyone | `f43adb5` |
| B9 | `main` was a skeleton; migration metadata untracked | merge to `main` + `560885f` |

## HIGH — all 14 resolved

| ID | Finding | Commit |
|---|---|---|
| H1 | Cart item routes had no ownership check (IDOR) | `882d41e` |
| H2 | Cart cookie unsigned and guessable; `user_id` never written | `3311881` |
| H3 | `shippingAddressId` accepted without an ownership check | `6a3eb0d` |
| H4 | Deactivated products still served on the detail page | `a27eed6` |
| H5 | `session.user = null as any` | `a73527a` |
| H6 | No rate limiting anywhere | `0ca0575` |
| H7 | Analytics endpoint accepted unvalidated, unbounded input | `f1870ad` |
| H8 | No CSP or HSTS; JSON-LD injection | `14d6237` |
| H9 | Middleware imported the full auth config and queried the DB | `ad6cee4` |
| H10 | Imported Radix package in `devDependencies` | `eee8029` |
| H11 | CI never ran the tests | `0be28ee` |
| H12 | No index on the columns every request filters on | `eaf3398` |
| H13 | Env unvalidated; no `.env.example` on this branch | `3823416` |
| H14 | Medical licence numbers not unique | `9489356` |

## MEDIUM — all 17 resolved

| ID | Finding | Commit |
|---|---|---|
| M1 | Admin order status/paymentStatus written unvalidated | `b373f6e` |
| M2 | Server listing pages bypassed the query schema (NaN offset) | `e786577` |
| M3 | `createOrderSchema` / `createSuccessStorySchema` unused | `6a3eb0d`, `016575c` |
| M4 | `product_reviews.rating` unconstrained | `8a7ec4c` |
| M5 | `consent_given` never checked before publishing | `9fe5c73` |
| M6 | Discount brackets unvalidated; first-match wins | `6e5144a` |
| M7 | Email stored as typed; case-variant duplicate accounts | `8bdc46f` |
| M8 | N+1 in `orderService.listByUser` | `48f10d2` |
| M9 | `getBySlug` queried twice per product page | `321b5fa` |
| M10 | `incrementUsage` read-then-write instead of upsert | `49062fa` |
| M11 | No unique constraint on cart identity | `b4b1c8b`, `db96f0a` |
| M12 | `categories.parent_id` had no foreign key | `d36b6f6` |
| M13 | Missing indexes on tag / analytics user / wishlist product | `ee0da9d` |
| M14 | `analytics_events` had no retention policy | `db0297e` |
| M15 | Money computed in floats | `f2e197a` |
| M16 | `allowedDevOrigins: ["*"]` | `134fb8f` |
| M17 | Duplicate and placeholder image hosts | `134fb8f` |

M3 was already closed by the BLOCKER work: `createOrderSchema` came into use
with B7, and the story schemas with B1.

## COSMETIC — 7 of 8 resolved

| ID | Finding | Commit |
|---|---|---|
| C1 | Two parallel UI systems | `aab3130` |
| C2 | Mixed Zod v3/v4 idioms | `84beeb9` |
| C3 | Unused `@tanstack/react-query` dependency | `0b820f4` |
| C4 | `console.*` as the logging strategy | `8da1b8a` |
| C5 | README described a different project | `3b8e932` |
| C6 | i18n configured but strings hardcoded | not done — see below |
| C7 | Unused pagination; size filter that filtered nothing | `d1cadc9` |
| C8 | Dead schema with nothing marking it dead | `3bdd299` |

C7's pagination half was already wired by the six commits that landed on
`develop` after the audit snapshot; only the dead size filter remained, and
that is now functional rather than removed.

Supporting commits: `9729197` (shared authorization helpers — the root cause of
B1, B2, B8, H1 and H3) and `ee39b0b` (test coverage for the rewritten order
schema).

---

## Corrections to the audit

**H10 was overstated.** `gap-analysis.md` says all thirteen `@radix-ui/*`
packages are "imported by runtime components". Grepping `src/` for each one
shows only `@radix-ui/react-slot` is imported anywhere; the other twelve have
zero references. One package was misplaced, not thirteen. The other twelve are
installed and unused, and were left in `devDependencies` rather than promoted
or deleted — see `eee8029`.

**C1 was wrong about the cause.** The audit describes "two complete,
overlapping UI systems" where "neither system won", inferred from duplicated
filenames and a roughly 50/50 split in import paths. Opening the files shows
every duplicate was a barrel re-export — `src/components/ui/button.tsx` is
seven lines and exports nothing of its own. There was one implementation of
each component throughout, in the atomic-design directories, behind a
compatibility layer left over from a finished migration. The import counts were
real; what they counted was old paths, not old implementations.

**H9 was hedged and can now be settled.** The audit said it was uncertain
whether the middleware import broke the edge build. It does not — the project
built successfully with it. The problem was cost, not breakage: a database
round trip on page navigations.

---

## Second round, December 2026

The first round was never built, and its tests could not run without the live
database. It was built and tested in December: it compiled on the first try, and
running it showed more. All of this is on `hardening/safe-orders`.

### From the first round's "not fixed" list

| Item | Now |
|---|---|
| Real transactions | Done. The driver is `pg`, and an order is one transaction |
| Stock is not returned on cancellation | Done, once, with rules for every status change |
| `carts.session_id` has no unique constraint | It has one since migration `0009` |
| E2E is not in CI | Done, on an empty Postgres. CI uses no repository secret |
| CSP ships report-only | Enforced. The browser tests open every page and fail on a violation |

### Found by running it

| Problem | Who felt it |
|---|---|
| Migration `0009` counted moved cart lines twice when the kept cart had the same size on two lines | A shopper would have paid for items never added |
| A server that died half-way left an order without items, and stock missing | The shop |
| Submitting again after an order went through answered "Cart is empty" | A shopper with a bad connection |
| Delivery was shown as 50 EGP and recorded as 0 from 1000 EGP up | Every large order |
| Checkout listed this browser's cart, and the order used the server's | A shopper with two devices |
| M6 was fixed for the order but not for the cart, which still took the first matching bracket | Doctors |
| Two requests right after signing in could both merge the guest cart, doubling it | Shoppers |
| Two quick taps on "add" could count as one, or make two lines | Shoppers |
| The delivery name and phone were stored (B7) and shown nowhere | The shop, for every order |
| A duplicate slug or SKU answered 500: the check read a message the ORM had wrapped | The admin |
| Any page with items in the cart failed to match the server's HTML | Every shopper |
| A missing product answered 200, so search engines kept it | The shop |
| English browsers got `lang="en" dir="ltr"` around Arabic pages | English browsers |
| The product form crashed without Cloudinary settings | The admin |
| Registering from checkout could end on the home page | New shoppers |
| Checkout put the default address back over the one that was picked, every few minutes | Shoppers with two addresses |
| Stock went down and the admin had no way to raise it | The shop |
| The delete button in the stories list did nothing | The admin |

### Found by an independent review of the first round

| Problem | Who felt it |
|---|---|
| Hiding a product from the list wiped its photos: updates filled in defaults | The admin |
| Accounts stored with capital letters could not sign in after M7 | Older customers |
| An old cart cookie was replaced by one that opened nothing (H2) | Guests with a cart |
| Someone who lost the admin role kept it for up to 30 days | The owner |
| `GET /api/products?status=all` listed hidden products to anyone | The shop |
| A customer could move an address into another account | Customers |
| Google sign-in was offered when it was not set up | New customers |

### The proof for the stock

`__tests__/integration/orders-at-once.test.ts`: twenty shoppers order the last
item at the same moment, twelve rounds. On `main` as it was, all twenty were
accepted in every round. Now one is. `orders-crash.test.ts` kills the process
placing an order at three points, and nothing is left behind.

---

## Not fixed, and why

- **Rate limiting is in-process.** On Vercel the real ceiling is
  `limit x warm instances`. Swap the map in `src/lib/rate-limit.ts` for Redis
  or Vercel KV; no call site changes. It also believes the `x-forwarded-for`
  header. Vercel sets that itself; anywhere else, put a proxy that does in front,
  or a caller who invents an address each time is never stopped.
- **C6, English.** The shop is in Arabic only and now says so to the browser.
  `next-intl` and both catalogues are there, but the pages hold their Arabic text
  themselves. Whether to offer English is a product decision.
- **`tax` is 0** and `doctor_profiles.monthly_quota` is not enforced. Both wait
  for someone to say what the rule is.
- **An order points at the saved address, it does not copy it.** A customer who
  edits that address changes where an open order goes, and one that an order uses
  cannot be deleted. Copying it onto the order, like the name and phone, is the
  next thing worth doing here.
- **The doctor role is still given when someone applies**, before approval. No
  discount or access depends on it, only on the approval.
- **No error reporting service.** `src/lib/logger.ts` has one place to add it.
  It needs an account and a decision on what to send.
- **`script-src` still allows `unsafe-inline`**, which Next's own inline scripts
  need. Removing it takes a nonce per request from `src/proxy.ts`.
- **The Cloudinary upload window has not been tried against the policy.** The
  tests answer in its place, so they prove that its address is allowed, not that
  everything it opens is. Upload one picture before relying on it.
- **Three advisories remain in production packages**, all in the copy of Zod 3
  inside `next-cloudinary`, which only the admin's upload button uses. The offered
  fix is an older major version of it.

---

## Before deploying

1. Look for rows that the new rules would refuse. Each of these should return
   nothing. Fix what they show first, or the migration stops there.

   ```sql
   -- 0005: one account per medical licence
   SELECT medical_license_number, COUNT(*) FROM doctor_profiles
   GROUP BY 1 HAVING COUNT(*) > 1;

   -- 0006: ratings from 1 to 5
   SELECT id, rating FROM product_reviews WHERE rating NOT BETWEEN 1 AND 5;

   -- 0008: parent categories that do not exist
   SELECT c.id, c.slug FROM categories c
   LEFT JOIN categories p ON p.id = c.parent_id
   WHERE c.parent_id IS NOT NULL AND p.id IS NULL;

   -- 0010: stock below zero
   SELECT id, sku, stock_quantity FROM product_sizes WHERE stock_quantity < 0;
   ```

   One more list to look at. Accounts that differ only in capital letters stop
   nothing, but `0011` leaves them alone and they cannot sign in until someone
   decides which one to keep:

   ```sql
   SELECT lower(trim(email)) AS address, array_agg(email) AS stored_as
   FROM users GROUP BY 1 HAVING count(*) > 1;
   ```

2. Take a backup, then `npm run db:migrate` applies `0001` to `0011`. `0009` and
   `0010` fold duplicate carts and cart lines together, and `0011` lower-cases emails. Try them on a copy first:
   Neon can branch the database.
3. Deploy the code right after the migrations, not before: it needs the new
   columns.
4. Use the pooled address in `DATABASE_URL`. The new driver keeps connections
   open, and has only been tested on an ordinary Postgres, never on Neon. Place
   one test order on a preview before the real switch.
5. Count the stock. `main` never took anything out of it, so the numbers in the
   live database are whatever was typed in when each product was created.
6. Smoke-test sign-in and an `/admin` redirect.
7. Existing shoppers keep their carts. An old `sess_...` cookie still opens its
   cart, once: the cart then moves to a signed id and the old one opens nothing. Orders placed before this do not
   return stock when cancelled, because they never took any.
