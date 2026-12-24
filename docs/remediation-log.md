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

## Not fixed, and why

Each of these was reachable but deliberately left, with the reason recorded in
the relevant commit message.

- **Real transactions.** `drizzle-orm/neon-http` has none. `3404a4a` rebuilds
  the guarantees from a unique constraint plus explicit compensation, which
  covers application-level failures but not a process killed mid-sequence.
  Closing that means moving to `neon-serverless` (WebSocket pool) — a driver
  swap touching every service.
- **Rate limiting is in-process.** On Vercel the real ceiling is
  `limit x warm instances`. Swap the map in `src/lib/rate-limit.ts` for Redis
  or Vercel KV; no call site changes.
- **CSP ships report-only.** An enforcing policy that is slightly wrong takes
  the site down, and it could not be observed in a browser here. Promote it
  after watching the console across storefront, checkout and admin upload.
- **Stock is not returned on cancellation.** `updateStatus` can move an order
  to `cancelled` without restoring inventory. Needs the order state machine.
- **`carts.session_id` has no unique constraint.** Would fix the duplicate-cart
  race (M11), but needs a data migration to deduplicate existing rows first.
- **E2E is not in CI.** The only database credential available to the workflow
  points at the live database. Needs an ephemeral seeded database first.
- **C6, i18n.** `next-intl` is configured and both catalogues exist, but the
  storefront pages hardcode Arabic strings and there is no language switcher.
  Extracting them is mechanical across dozens of files; the reason not to do it
  blind is that a switcher exposing half-translated pages is worse than no
  switcher, and which strings are worth translating is a product call about
  whether English is actually being launched. The setup works — this is
  content, not plumbing.
- **`tax` is still hardcoded to 0** and `doctor_profiles.monthly_quota` is
  still never enforced against `doctor_monthly_usage`. Both are business rules
  awaiting a decision rather than defects: the column and the quota exist, and
  nothing can be written until someone says what the rule is.
- **No error reporting service.** `src/lib/logger.ts` gives structure and a
  single `emit()` hook, but nothing is sent anywhere. Wiring Sentry needs a DSN
  and a sampling policy.
- **CSP `script-src` still carries `unsafe-inline`**, which limits how much the
  policy actually protects against XSS. Removing it needs per-request nonces
  from `src/proxy.ts`, and only pays off once the policy is enforcing rather
  than report-only.

---

## Before merging

1. `npm run build` — commits from `ee39b0b` onward are typechecked and unit
   tested but were NOT build-verified. This environment lost network access to
   `fonts.googleapis.com`, and `next/font` fails the build fetching Manrope,
   Inter and IBM Plex Sans Arabic. Unrelated to these changes, but it means the
   bundle was not compiled.
2. Smoke-test sign-in and an `/admin` redirect. `ad6cee4` changes how
   middleware resolves the session; if it were wrong, routing fails closed.
3. Apply migrations `0001`–`0005`. Before `0005`, check for duplicate licence
   numbers — `CREATE UNIQUE INDEX` fails if any exist:

   ```sql
   SELECT medical_license_number, COUNT(*) FROM doctor_profiles
   GROUP BY 1 HAVING COUNT(*) > 1;
   ```

4. Existing shoppers keep their carts: legacy `sess_...` cookies are still
   accepted and re-issued signed (`3311881`).
