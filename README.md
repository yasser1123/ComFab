# ComFab — Medical Compression Garments

> E-commerce platform for medical compression garments serving burns treatment, cosmetic surgery, liposuction, varicose veins, and neck support products.

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **UI Components**: Radix UI + shadcn/ui
- **ORM**: Drizzle ORM
- **Database**: PostgreSQL (Neon)
- **Auth**: NextAuth.js v5
- **Validation**: Zod
- **State**: TanStack Query + Zustand
- **i18n**: next-intl (Arabic primary + English)
- **Deployment**: Vercel

## Getting Started

```bash
# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local

# Run database migrations
npm run db:push

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
src/
├── app/                  # Next.js App Router (pages & API routes)
│   ├── (storefront)/     # B2C pages (home, products, cart, etc.)
│   ├── admin/            # Admin panel
│   └── api/              # REST API endpoints
├── components/           # Reusable UI components
│   ├── ui/               # Radix + shadcn primitives
│   ├── storefront/       # Storefront-specific components
│   ├── admin/            # Admin-specific components
│   └── shared/           # Shared across both
├── lib/                  # Business logic, utilities
│   ├── db/               # Drizzle ORM schema & client
│   ├── services/         # Business logic layer
│   └── validators/       # Zod schemas
├── hooks/                # Custom React hooks
└── types/                # Shared TypeScript types
```

## Git Workflow

- **Branch**: `main` (production) → `develop` (integration) → `feature/*` (work)
- **Commits**: Semantic format — `feat(scope): description`
- **PRs**: All changes go through Pull Requests to `develop`

See [Git Workflow Guide](.agents/workflows/git-workflow.md) for detailed instructions.

## License

MIT
