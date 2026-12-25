# ComFab — Medical Compression Garments

> An online shop for medical compression garments, in Arabic, with an admin panel and wholesale discounts for doctors. Payment is cash on delivery.

The catalogue in this repository is invented, and its pictures are drawn by a script.

## Stack

| Part | What | Version |
|---|---|---|
| Framework | Next.js, App Router | 16.5 |
| Language | TypeScript, strict | 5 |
| Interface | React, Tailwind CSS | 19.2, 4 |
| Database | PostgreSQL through `pg` and Drizzle ORM | 17 in tests, Drizzle 0.45 |
| Sign-in | NextAuth, email and password or Google | 5 beta |
| Validation | Zod, all schemas in `src/lib/validators` | 4 |
| Cart in the browser | Zustand | 5 |
| Tests | Vitest, Playwright | 4, 1.59 |

Exact versions are in `package-lock.json`. Uploaded pictures go to Cloudinary, which is optional.

**Languages:** Arabic only. `src/i18n/` holds an English catalogue that no page reads yet.
**Payment:** cash on delivery only. Card and wallet are shown as "coming soon" and cannot be picked.

## Run it

Nothing to install besides Node 20 and the packages. `db:local` starts a real Postgres from npm packages.

```bash
npm install
cp .env.example .env.local     # works as it is for this machine
npm run db:local               # keep it running, use a second terminal
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The accounts to sign in with are in [`scripts/seed/test-accounts.ts`](scripts/seed/test-accounts.ts). They are only ever created in a local database.

With a Postgres of your own, set `DATABASE_URL`, then `npm run db:migrate` and `npm run db:seed`.

## Placing an order

One order is one database transaction in [`src/lib/services/order.service.ts`](src/lib/services/order.service.ts).

1. Lock the cart. A second press of "confirm" waits here, then gets the first order back.
2. Lock the stock rows, always in the same order, so two orders can wait for each other but never block each other for good.
3. Check the stock, work out the price, and refuse if the total is not the one the checkout page sent along as shown.
4. Take the stock, write the address, the order and its items, empty the cart.

If anything fails, or the server dies half-way, Postgres undoes all of it. The database also refuses stock below zero, whatever code asks.

An order only moves forward: pending, confirmed, processing, shipped, delivered. It can be cancelled until it is delivered, and cancelling returns its stock once. The rules are in [`src/lib/order-status.ts`](src/lib/order-status.ts).

## Tests

| Command | What it does | Needs |
|---|---|---|
| `npm test` | Unit tests | nothing |
| `npm run test:integration` | Orders, stock, carts and migrations on a real Postgres. Includes 20 orders at once for the last item, 12 rounds, and a server killed in the middle of an order | nothing: starts its own Postgres |
| `npm run build && npm run test:e2e` | A browser goes through the shop: browse, order, cancel, admin, and the security policy on every page | `db:local` running |
| `npm run type-check`, `npm run lint` | Types and lint | nothing |

CI runs all of them on every pull request, on an empty Postgres, with no repository secret.

## Database

The schema is `src/lib/db/schema.ts`. The migrations in `drizzle/` are what gets deployed: change the schema, run `npm run db:generate`, commit both. CI fails if they disagree. Do not use `db:push` on a database you want to keep, because it leaves no migration behind.

Some migrations add rules that old rows can break. Before running them on a database with data, do the checks in [the log](docs/remediation-log.md#before-deploying).

On serverless hosting, use the provider's pooled connection string (for Neon, the host with `-pooler`), and keep `DATABASE_POOL_MAX` low.

## Project Structure

```
src/
├── app/
│   ├── (storefront)/     # customer-facing pages
│   ├── admin/            # admin panel (gated in src/proxy.ts)
│   └── api/              # route handlers
├── components/
│   ├── atoms/            # Button, Input, Badge, Heading, ...
│   ├── molecules/        # ProductCard, CartItemRow, Pagination, ...
│   ├── organisms/        # Navbar, Footer, CartDrawer, FilterSidebar, ...
│   ├── templates/        # page shells
│   ├── admin/            # admin-only forms
│   ├── storefront/       # storefront-only widgets
│   ├── providers/        # Auth and analytics providers
│   └── ui/               # card + Cloudinary upload widget
├── lib/
│   ├── db/               # schema, client, error codes
│   ├── services/         # business logic — routes and RSCs both call these
│   ├── validators/       # Zod schemas
│   ├── stores/           # Zustand cart
│   ├── authz.ts          # requireUser / requireAdmin / requireOwnership
│   ├── env.ts            # validated environment
│   ├── logger.ts         # structured logging
│   ├── money.ts          # integer minor-unit arithmetic
│   ├── order-status.ts   # which status can follow which
│   ├── pricing.ts        # what an order costs, for the pages and the server
│   └── rate-limit.ts     # fixed-window limiter
├── hooks/
├── i18n/                 # next-intl config + ar/en catalogues
├── types/
└── proxy.ts              # auth middleware (Next 16 renamed middleware -> proxy)
scripts/
├── local-db.ts           # npm run db:local
├── seed/                 # demo catalogue and test accounts
└── draw-catalogue.ts     # draws the pictures in public/catalogue
__tests__/                # unit, and integration (needs a Postgres)
e2e/                      # browser tests
```

Three conventions worth knowing before adding code:

- **Authorization**: `src/proxy.ts` guards pages but explicitly excludes
  `/api`. Every route handler must gate itself using `src/lib/authz.ts`.
- **Money**: prices are `decimal` in the database and integer minor units in
  arithmetic. Use `src/lib/money.ts`, never `parseFloat`.
- **Transactions**: inside `db.transaction()`, pass `tx` on to every service
  you call. A query on `db` there runs outside the transaction.

## Documentation

Architecture and audit notes are in [`docs/`](docs/): system map, data model,
feature traces, build order, gap analysis, and the remediation log.

## Git Workflow

- **Branch**: `main` (production) → `develop` (integration) → `feature/*` (work)
- **Commits**: Semantic format — `feat(scope): description`
- **PRs**: All changes go through Pull Requests to `develop`

See [Git Workflow Guide](.agents/workflows/git-workflow.md) for detailed instructions.

## License

MIT
