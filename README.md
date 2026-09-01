# ComFab — Medical Compression Garments

> E-commerce platform for medical compression garments serving burns treatment, cosmetic surgery, liposuction, varicose veins, and neck support products. Arabic-first, with a doctor/wholesale tier.

## Tech Stack

- **Framework**: Next.js 16 (App Router, Turbopack in dev)
- **Language**: TypeScript (strict)
- **Styling**: Tailwind CSS v4 — tokens live in `src/app/globals.css`, there is no `tailwind.config`
- **UI Components**: atomic design (`atoms` / `molecules` / `organisms` / `templates`), Radix primitives where needed
- **ORM**: Drizzle ORM
- **Database**: PostgreSQL (Neon, HTTP driver — note: **no transaction support**)
- **Auth**: NextAuth v5 (JWT sessions, Credentials + Google)
- **Validation**: Zod 4 — all schemas in `src/lib/validators`
- **Client state**: Zustand (cart only)
- **i18n**: next-intl, Arabic default + English catalogue
- **Media**: Cloudinary
- **Payments**: none yet — cash on delivery only
- **Testing**: Vitest (unit), Playwright (e2e)
- **Deployment**: Vercel

## Getting Started

```bash
npm install
cp .env.example .env.local   # then fill in DATABASE_URL and AUTH_SECRET
npm run db:migrate           # apply migrations in order
npm run db:seed              # optional: 11 products across 6 categories
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

`DATABASE_URL` and `AUTH_SECRET` are required — the app throws a named error at
boot without them (see `src/lib/env.ts`). Everything else is optional and
degrades a feature rather than breaking startup.

## Scripts

| Script | Purpose |
|---|---|
| `npm run dev` | Dev server (Turbopack) |
| `npm run build` / `start` | Production build and serve |
| `npm run lint` / `lint:fix` | ESLint |
| `npm run type-check` | `tsc --noEmit` |
| `npm test` / `test:watch` | Vitest unit tests |
| `npm run test:e2e` | Playwright (starts its own dev server) |
| `npm run db:generate` | Generate a migration from schema changes |
| `npm run db:migrate` | Apply migrations |
| `npm run db:push` | Push schema directly — **dev only**, bypasses migrations |
| `npm run db:studio` | Drizzle Studio |
| `npm run db:seed` | Seed mock catalogue data |

## Database

Schema lives in `src/lib/db/schema.ts`; migrations and their metadata are
committed under `drizzle/` and are the source of truth for deployment.

Prefer `db:generate` + `db:migrate` over `db:push`. `db:push` diffs the live
database and leaves no migration behind, which is how this project previously
ended up with a journal entry whose SQL file did not exist.

Some migrations add constraints that fail on non-conforming rows, and one
(`0009`) deletes duplicate cart rows. Check before applying to a populated
database — each migration's commit message documents the query to run first.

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
│   ├── db/               # schema, client, seed
│   ├── services/         # business logic — routes and RSCs both call these
│   ├── validators/       # Zod schemas
│   ├── stores/           # Zustand cart
│   ├── authz.ts          # requireUser / requireAdmin / requireOwnership
│   ├── env.ts            # validated environment
│   ├── logger.ts         # structured logging
│   ├── money.ts          # integer minor-unit arithmetic
│   └── rate-limit.ts     # fixed-window limiter
├── hooks/
├── i18n/                 # next-intl config + ar/en catalogues
├── types/
└── proxy.ts              # auth middleware (Next 16 renamed middleware -> proxy)
```

Two conventions worth knowing before adding code:

- **Authorization**: `src/proxy.ts` guards pages but explicitly excludes
  `/api`. Every route handler must gate itself using `src/lib/authz.ts`.
- **Money**: prices are `decimal` in the database and integer minor units in
  arithmetic. Use `src/lib/money.ts`, never `parseFloat`.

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
