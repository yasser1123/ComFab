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
- **MEDIUM and COSMETIC findings** are untouched: the two parallel component
  systems, the unused `@tanstack/react-query` dependency, `tax` hardcoded to 0,
  `monthly_quota` never enforced, N+1 in `orderService.listByUser`, and the
  rest as listed in `gap-analysis.md`.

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
