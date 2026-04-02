# Com Fab Medical Garment Suite — Complete Project Reinitiation Plan

## 1. Executive Summary

This document is the **master plan** for reinitializing the Com Fab Medical Garment Suite project from scratch. It consolidates the [previous implementation plan](file:///C:/Users/Ahmed%20Yasser/.gemini/antigravity/brain/5e62d118-73c1-415d-981f-311bb929cf89/implementation_plan.md) with all new business requirements and technical improvements.

### What's Changing

| Area | Previous State | New Plan |
|---|---|---|
| **Codebase** | Vite SPA with mock data, no real backend | Clean slate → Next.js 15 App Router (production-grade) |
| **Products** | Generic "compression garments" | 10+ specific product lines (burns, cosmetic, lipo, varicose, etc.) with active/inactive management |
| **Sizing** | Not implemented | Standard sizes (active) + Customizable sizes (inactive until developed) |
| **Success Stories** | Not present | New section for customer testimonials and before/after results |
| **Git Workflow** | Basic commits | Professional branching, semantic commits, CI/CD, PR reviews |
| **Architecture** | No defined patterns | Service Layer, Repository, DTO, Middleware, Observer patterns |
| **Database** | Minimal schema (users only) | Complete relational schema (15+ tables) |

---

## 2. Project Cleanup Strategy

### What to Delete

Delete everything **except** essential config and dependency declarations:

```
DELETE:
├── client/src/           # All existing React components, pages, hooks, etc.
├── server/               # All Express routes and logic  
├── shared/schema.ts      # Old minimal schema
├── dist/                 # Build output
├── .replit               # Replit-specific config
├── script/               # Build scripts
├── components.json       # Old shadcn config
├── drizzle.config.ts     # Will be recreated for Next.js
├── vite.config.ts        # Replaced by Next.js
├── vite-plugin-meta-images.ts
├── postcss.config.js     # Will be recreated
├── tsconfig.json         # Will be recreated for Next.js
├── vercel.json           # Will be recreated
├── .github/              # Will be recreated with new workflows
```

### What to Keep

```
KEEP:
├── .git/                 # Git history (we'll reinitialize this)
├── .gitignore            # Will be updated
├── LICENSE               # Keep license
├── package.json          # Reference only (will be replaced for Next.js)
├── node_modules/         # Will be deleted and reinstalled
```

> [!IMPORTANT]
> After cleanup, we initialize a fresh Next.js project in the same directory. The old [package.json](file:///d:/PROJECTS/Medical-Garment-Suite/package.json) (Vite + Express) will be replaced by a Next.js [package.json](file:///d:/PROJECTS/Medical-Garment-Suite/package.json).

---

## 3. SQL vs NoSQL Decision

### Recommendation: **PostgreSQL (SQL)** ✅

| Criterion | PostgreSQL (SQL) ✅ | MongoDB (NoSQL) |
|---|---|---|
| **Product variants & sizing** | Excellent — normalized tables, referential integrity | Embedded docs can get bloated and hard to query |
| **Category hierarchies** | Adjacency list + recursive CTEs | Possible but no native joins |
| **Order history integrity** | Foreign keys enforce data consistency | No built-in referential integrity |
| **Search & filtering** | Native `tsvector` full-text search | Requires Atlas Search (paid) |
| **Analytics queries** | Window functions, GROUP BY, aggregates | Aggregation pipeline is complex |
| **E-commerce standards** | Industry standard for e-commerce (Shopify, Stripe use PostgreSQL) | Better for content-heavy, schema-less data |
| **ORM support** | Drizzle ORM — type-safe, excellent DX | Mongoose or Prisma (less mature for Mongo) |
| **Scaling** | Handles millions of products easily | Horizontal scaling is easier, but not needed at MVP |

> [!NOTE]
> **Why not NoSQL?** Our data is inherently relational (products → variants → sizes, users → orders → items, categories → subcategories). SQL enforces the consistency guarantees critical for e-commerce (no orphaned orders, no invalid product references). NoSQL would add complexity without benefits at this scale.

### PostgreSQL Hosting Options

| Provider | Free Tier | Best For |
|---|---|---|
| **Neon** | 0.5 GB free | Development, serverless |
| **Supabase** | 500 MB free | Full BaaS with auth |
| **Railway** | $5/month | Simple hosting |
| **Vercel Postgres** | 256 MB free | Integrated with Vercel deployment |

---

## 4. Architecture: Next.js 15 App Router

### System Architecture Diagram

```mermaid
graph TB
    subgraph "Client Layer"
        WEB["Next.js Web App<br/>(SSR + Client Components)"]
        FLUTTER["Flutter Mobile App<br/>(Phase 2)"]
    end

    subgraph "Next.js Backend — App Router"
        PAGES["Server Components<br/>(SSR/SSG Pages)"]
        API["Route Handlers<br/>(REST API — /api/...)"]
        MW["Middleware<br/>(Auth, CORS, Rate Limit)"]
    end

    subgraph "Services Layer"
        AUTH["Auth Service<br/>(NextAuth.js v5)"]
        PRODUCT["Product Service"]
        ORDER["Order Service"]
        CART["Cart Service"]
        ANALYTICS["Analytics Service"]
        VIDEO["Video Service"]
        STORIES["Success Stories Service"]
        UPLOAD["Upload Service<br/>(Cloudinary/S3)"]
    end

    subgraph "Data Layer"
        DB[("PostgreSQL<br/>via Drizzle ORM")]
        CACHE["Redis Cache<br/>(Phase 2)"]
        STORAGE["Cloud Storage<br/>(Images/Videos)"]
    end

    WEB --> PAGES
    WEB --> API
    FLUTTER --> API
    PAGES --> MW
    API --> MW
    MW --> AUTH
    MW --> PRODUCT
    MW --> ORDER
    MW --> CART
    MW --> ANALYTICS
    MW --> VIDEO
    MW --> STORIES
    PRODUCT --> DB
    ORDER --> DB
    CART --> DB
    ANALYTICS --> DB
    VIDEO --> DB
    STORIES --> DB
    UPLOAD --> STORAGE
```

### Design Patterns

| Pattern | Where | Purpose |
|---|---|---|
| **Service Layer** | `lib/services/*.service.ts` | Business logic separated from route handlers |
| **Repository Pattern** | Via Drizzle ORM queries | Data access abstraction |
| **DTO / Validator** | Zod schemas in `lib/validators/` | Input validation shared between frontend forms and API |
| **Middleware** | `middleware.ts` | Auth guards, CORS, rate limiting |
| **Observer** | `lib/analytics.ts` | Decoupled event tracking |
| **Strategy Pattern** | Pricing & sizing | Standard vs Customizable sizing logic |
| **Factory Pattern** | Product creation | Different product types with shared base |
| **Composite Pattern** | Category hierarchy | Tree-structured categories |

### Project Structure

```
com-fab/
├── .github/
│   └── workflows/
│       ├── ci.yml                # Lint + type-check + test on every PR
│       ├── deploy-staging.yml    # Auto-deploy to staging on develop merge
│       └── deploy-prod.yml      # Deploy to production on main merge
│
├── app/                          # Next.js App Router
│   ├── (storefront)/             # Route Group: B2C pages
│   │   ├── layout.tsx
│   │   ├── page.tsx              # Home (SSG)
│   │   ├── products/
│   │   │   ├── page.tsx          # Product listing (SSR)
│   │   │   └── [slug]/
│   │   │       └── page.tsx      # Product detail (SSG + ISR)
│   │   ├── categories/
│   │   │   └── [slug]/
│   │   │       └── page.tsx      # Category page
│   │   ├── cart/page.tsx
│   │   ├── checkout/page.tsx
│   │   ├── orders/[id]/page.tsx
│   │   ├── videos/page.tsx
│   │   ├── success-stories/      # NEW
│   │   │   └── page.tsx
│   │   ├── account/
│   │   │   ├── page.tsx
│   │   │   └── orders/page.tsx
│   │   ├── about/page.tsx
│   │   └── auth/
│   │       ├── login/page.tsx
│   │       └── register/page.tsx
│   │
│   ├── admin/                    # Admin panel
│   │   ├── layout.tsx
│   │   ├── page.tsx              # Dashboard
│   │   ├── products/
│   │   ├── categories/
│   │   ├── orders/
│   │   ├── customers/
│   │   ├── videos/
│   │   ├── success-stories/      # NEW: Manage stories
│   │   └── insights/
│   │
│   └── api/                      # REST API
│       ├── auth/[...nextauth]/route.ts
│       ├── products/route.ts
│       ├── products/[id]/route.ts
│       ├── categories/route.ts
│       ├── cart/route.ts
│       ├── orders/route.ts
│       ├── videos/route.ts
│       ├── success-stories/route.ts   # NEW
│       ├── analytics/events/route.ts
│       └── upload/route.ts
│
├── components/
│   ├── ui/                       # Radix + shadcn primitives
│   ├── storefront/               # ProductCard, CategoryNav, etc.
│   ├── admin/                    # DataTable, StatsCard, etc.
│   └── shared/                   # Pagination, ImageUpload, etc.
│
├── lib/
│   ├── db/
│   │   ├── index.ts              # Drizzle client
│   │   ├── schema.ts             # Complete schema
│   │   └── migrations/
│   ├── services/                 # Business logic
│   ├── validators/               # Zod schemas
│   ├── auth.ts
│   ├── analytics.ts
│   └── utils.ts
│
├── hooks/
├── types/
├── public/assets/
├── drizzle.config.ts
├── next.config.ts
├── tailwind.config.ts
├── package.json
└── tsconfig.json
```

---

## 5. Product Category System & Product Lines

### Business Context

Com Fab manufactures **medical garments** for various conditions. Products are organized by **medical use case**, and each product line has its own launch status.

### Product Lines & Launch Status

| Product Line | Status | Priority | Description |
|---|---|---|---|
| **Burns Treatment Garments/Suits** | 🟢 Active (MVP) | P0 | Pressure garments for post-burn scar management |
| **Neck Holders** | 🟢 Active (MVP) | P0 | Cervical collars and neck support devices |
| **Liposuction Garments** | 🟢 Active (MVP) | P0 | Post-liposuction compression garments |
| **Cosmetic Surgery Garments** | 🟢 Active (MVP) | P0 | Post-operative compression for cosmetic procedures |
| **Varicose Veins** | 🟢 Active (MVP) | P0 | Graduated compression stockings and sleeves |
| **Hernia Belts** | 🔴 Under Development | P2 | Abdominal support belts for hernia management |
| **Belly Belts** | 🔴 Under Development | P2 | Postpartum and abdominal compression belts |
| **Cream Products** | 🔴 Under Development | P3 | Scar treatment and skin care creams |
| **Sports Physical Therapy** | 🔴 Under Development | P3 | Compression for sports injury recovery |
| **Diet Support Garments** | 🔴 Under Development | P3 | Compression garments for weight management |

### Category Hierarchy

```
Medical Garments (Root)
├── Burns Treatment              [ACTIVE]
│   ├── Full Body Suits
│   ├── Upper Body Garments
│   ├── Lower Body Garments
│   ├── Gloves & Hand
│   ├── Face Masks
│   └── Accessories
├── Cosmetic Surgery             [ACTIVE]
│   ├── Facelift Garments
│   ├── Body Contouring
│   ├── Breast Surgery
│   └── Chin & Neck
├── Liposuction                  [ACTIVE]
│   ├── Abdominal
│   ├── Thigh & Leg
│   ├── Arm
│   └── Full Body
├── Varicose Veins               [ACTIVE]
│   ├── Knee High Stockings
│   ├── Thigh High Stockings
│   ├── Pantyhose
│   └── Arm Sleeves
├── Neck Holders                 [ACTIVE]
│   ├── Soft Cervical Collars
│   ├── Rigid Cervical Collars
│   └── Neck Braces
├── Hernia Belts                 [UNDER DEVELOPMENT]
├── Belly Belts                  [UNDER DEVELOPMENT]
├── Cream Products               [UNDER DEVELOPMENT]
├── Sports & Physical Therapy    [UNDER DEVELOPMENT]
└── Diet Support                 [UNDER DEVELOPMENT]
```

### Category Schema Design

```typescript
// Categories use adjacency list pattern with status management
categories {
    uuid id PK
    uuid parent_id FK "self-referencing, null = root"
    string name
    string slug UK "SEO-friendly URL"
    text description
    string image_url
    int sort_order
    enum status "active | under_development | inactive"
    string coming_soon_message "shown for under_development categories"
    timestamp created_at
    timestamp updated_at
}
```

### How to Handle "Under Development" Products in the UI

1. **Category Listings Page**: Show all categories, but mark under-development ones with a "Coming Soon" badge and a different visual treatment (greyed out or with overlay)
2. **Clicking on "Coming Soon" Category**: Shows a landing page with:
   - Category description and sample image
   - "Get Notified" email signup form
   - Expected availability date (optional)
3. **Admin Panel**: Admin can toggle category status between `active`, `under_development`, and `inactive`
4. **API**: Filter parameter `?status=active` returns only launchable products by default

---

## 6. Product Sizing System: Standard vs Customizable

### Design Decision

Products have **two sizing modes**:

| Mode | Status | How It Works |
|---|---|---|
| **Standard Sizes** | 🟢 Active | Pre-defined sizes (XS, S, M, L, XL, XXL, etc.) — customer selects from dropdown |
| **Custom Measurements** | 🔴 Inactive (Phase 2) | Customer enters body measurements via a measurement wizard — button visible but disabled with "Coming Soon" tooltip |

### Database Schema for Sizing

```typescript
// Size options for standard sizing
product_sizes {
    uuid id PK
    uuid product_id FK
    string size_label     // "XS", "S", "M", "L", "XL", "XXL"
    string size_type      // "standard" | "custom"
    jsonb measurements    // { chest: "86-90cm", waist: "70-74cm", ... } for standard reference
    decimal price_modifier // +0 for standard, premium for custom
    int stock_quantity
    boolean is_active     // false for custom sizes until developed
    string sku UK
}

// Future: Custom measurement submissions (Phase 2)
custom_measurements {
    uuid id PK
    uuid user_id FK
    uuid product_id FK
    uuid order_item_id FK
    jsonb measurements    // { chest: 88.5, waist: 72, ... }
    enum status           // "submitted" | "under_review" | "approved" | "rejected"
    string reviewer_notes
    timestamp created_at
}
```

### UI Behavior

```
Product Detail Page:
┌─────────────────────────────────┐
│  Select Size                     │
│  ┌─────┬─────┬─────┬─────┐     │
│  │  S  │  M  │  L  │ XL  │     │  ← Standard (clickable)
│  └─────┴─────┴─────┴─────┘     │
│                                  │
│  ┌──────────────────────────┐   │
│  │ 📐 Custom Measurements  │   │  ← Greyed out button
│  │     Coming Soon          │   │     with tooltip
│  └──────────────────────────┘   │
└─────────────────────────────────┘
```

---

## 7. Success Stories Section

### Purpose

Build trust and credibility by showcasing real patient recovery stories with before/after images and testimonials.

### Features

| Feature | Description | Priority |
|---|---|---|
| **Story Cards** | Grid of stories with cover image, title, excerpt | P0 |
| **Story Detail** | Full story with before/after images, patient quote, product used | P0 |
| **Category Filter** | Filter by product line (burns, cosmetic, etc.) | P1 |
| **Admin Management** | CRUD stories, approve/reject submissions | P0 |
| **Privacy Controls** | Consent flag, anonymization option | P0 |

### Database Schema

```typescript
success_stories {
    uuid id PK
    string title
    text excerpt            // Short preview text
    text full_story         // Rich text content
    string[] before_images  // Array of image URLs
    string[] after_images   // Array of image URLs
    string patient_name     // Can be anonymized
    boolean is_anonymous    // If true, show "Anonymous Patient"
    string patient_quote    // Pull quote for display
    uuid category_id FK     // Which product line this relates to
    string[] product_slugs  // Products used in the treatment
    enum status             // "draft" | "published" | "archived"
    boolean consent_given   // Legal consent flag
    int sort_order
    timestamp treatment_date
    timestamp created_at
    timestamp updated_at
}
```

---

## 8. Complete Database Schema (ER Diagram)

```mermaid
erDiagram
    users {
        uuid id PK
        string email UK
        string password_hash
        string first_name
        string last_name
        string phone
        enum role "customer | admin"
        boolean is_active
        timestamp created_at
        timestamp updated_at
    }

    addresses {
        uuid id PK
        uuid user_id FK
        string label "home | work | other"
        string line1
        string line2
        string city
        string state
        string zip
        string country
        boolean is_default
    }

    categories {
        uuid id PK
        uuid parent_id FK "self-ref"
        string name
        string slug UK
        text description
        string image_url
        int sort_order
        enum status "active | under_development | inactive"
        string coming_soon_message
        timestamp created_at
        timestamp updated_at
    }

    products {
        uuid id PK
        uuid category_id FK
        string name
        string slug UK
        text description
        text short_description
        decimal base_price
        string sku UK
        string[] images
        boolean is_active
        boolean sizing_customizable "false until Phase 2"
        text search_vector "tsvector"
        jsonb metadata
        timestamp created_at
        timestamp updated_at
    }

    product_sizes {
        uuid id PK
        uuid product_id FK
        string size_label
        enum size_type "standard | custom"
        jsonb measurements "reference measurements"
        decimal price_modifier
        int stock_quantity
        boolean is_active
        string sku UK
    }

    product_tags {
        uuid id PK
        uuid product_id FK
        string tag
    }

    product_reviews {
        uuid id PK
        uuid product_id FK
        uuid user_id FK
        int rating "1-5"
        text comment
        boolean is_approved
        timestamp created_at
    }

    success_stories {
        uuid id PK
        string title
        text excerpt
        text full_story
        string[] before_images
        string[] after_images
        string patient_name
        boolean is_anonymous
        string patient_quote
        uuid category_id FK
        string[] product_slugs
        enum status "draft | published | archived"
        boolean consent_given
        int sort_order
        timestamp treatment_date
        timestamp created_at
        timestamp updated_at
    }

    carts {
        uuid id PK
        uuid user_id FK
        string session_id
        timestamp created_at
        timestamp updated_at
    }

    cart_items {
        uuid id PK
        uuid cart_id FK
        uuid size_id FK "references product_sizes"
        int quantity
    }

    orders {
        uuid id PK
        uuid user_id FK
        string order_number UK
        enum status "pending | confirmed | processing | shipped | delivered | cancelled"
        decimal subtotal
        decimal shipping_cost
        decimal tax
        decimal total
        uuid shipping_address_id FK
        string payment_method
        enum payment_status "pending | paid | failed | refunded"
        string tracking_number
        timestamp created_at
        timestamp updated_at
    }

    order_items {
        uuid id PK
        uuid order_id FK
        uuid size_id FK
        string product_name_snapshot
        string size_label_snapshot
        decimal unit_price_snapshot
        int quantity
    }

    wishlists {
        uuid id PK
        uuid user_id FK
        uuid product_id FK
        timestamp created_at
    }

    educational_videos {
        uuid id PK
        string title
        text description
        string video_url
        string thumbnail_url
        uuid category_id FK
        enum video_category "care | usage | medical | general"
        int sort_order
        boolean is_published
        int view_count
        timestamp created_at
    }

    analytics_events {
        uuid id PK
        uuid user_id FK
        string session_id
        enum event_type "page_view | search | add_to_cart | checkout | purchase | video_view"
        jsonb event_data
        string page_url
        string referrer
        string user_agent
        timestamp created_at
    }

    newsletter_subscribers {
        uuid id PK
        string email UK
        uuid category_id FK "interested in which product line"
        boolean is_active
        timestamp subscribed_at
    }

    coupons {
        uuid id PK
        string code UK
        enum type "percentage | fixed"
        decimal value
        decimal min_order_amount
        int usage_limit
        int used_count
        timestamp expires_at
        boolean is_active
    }

    users ||--o{ addresses : "has"
    users ||--o{ orders : "places"
    users ||--o{ product_reviews : "writes"
    users ||--o{ wishlists : "saves"
    users ||--o{ carts : "owns"
    categories ||--o{ categories : "parent-child"
    categories ||--o{ products : "contains"
    categories ||--o{ success_stories : "relates to"
    products ||--o{ product_sizes : "has"
    products ||--o{ product_tags : "tagged"
    products ||--o{ product_reviews : "receives"
    products ||--o{ wishlists : "in"
    carts ||--o{ cart_items : "contains"
    product_sizes ||--o{ cart_items : "in"
    orders ||--o{ order_items : "contains"
    product_sizes ||--o{ order_items : "ordered as"
    users ||--o{ analytics_events : "generates"
```

---

## 9. Git & GitHub Professional Workflow

### Branching Strategy (Git Flow Lite)

```mermaid
gitGraph
    commit id: "Initial Commit"
    branch develop
    checkout develop
    commit id: "Project Setup"
    branch feature/auth
    checkout feature/auth
    commit id: "Add NextAuth"
    commit id: "Add Login Page"
    checkout develop
    merge feature/auth id: "PR #1: Auth System"
    branch feature/products
    checkout feature/products
    commit id: "Product Schema"
    commit id: "Product API"
    commit id: "Product UI"
    checkout develop
    merge feature/products id: "PR #2: Products"
    checkout main
    merge develop id: "v0.1.0 Release"
    checkout develop
    branch feature/cart
    checkout feature/cart
    commit id: "Cart Logic"
    checkout develop
    merge feature/cart id: "PR #3: Cart"
    branch hotfix/fix-login
    checkout hotfix/fix-login
    commit id: "Fix login bug"
    checkout main
    merge hotfix/fix-login id: "v0.1.1 Hotfix"
    checkout develop
    merge hotfix/fix-login
```

### Branch Naming Convention

| Branch Type | Pattern | Example |
|---|---|---|
| **Main** | `main` | Production-ready code |
| **Development** | `develop` | Integration branch |
| **Feature** | `feature/<scope>` | `feature/product-catalog` |
| **Bugfix** | `bugfix/<issue>` | `bugfix/cart-quantity-reset` |
| **Hotfix** | `hotfix/<issue>` | `hotfix/checkout-crash` |
| **Release** | `release/v<semver>` | `release/v0.1.0` |

### Semantic Commit Messages

Format: `<type>(<scope>): <description>`

| Type | When to Use | Example |
|---|---|---|
| `feat` | New feature | `feat(products): add category filtering` |
| `fix` | Bug fix | `fix(cart): resolve quantity sync issue` |
| `docs` | Documentation | `docs(readme): add setup instructions` |
| `style` | Formatting, no logic change | `style(ui): fix button padding` |
| `refactor` | Code restructuring | `refactor(api): extract product service` |
| `test` | Adding tests | `test(orders): add checkout flow tests` |
| `chore` | Tooling, deps, config | `chore(deps): bump next to 15.1` |
| `perf` | Performance improvement | `perf(images): add lazy loading` |
| `ci` | CI/CD changes | `ci: add staging deploy workflow` |

### CI/CD Pipeline (GitHub Actions)

**On every PR to `develop`:**
1. ✅ Type checking (`tsc --noEmit`)
2. ✅ Linting (`eslint .`)
3. ✅ Build verification (`next build`)
4. ✅ Unit tests (if present)

**On merge to `develop`:**
1. ✅ All PR checks
2. 🚀 Auto-deploy to staging (Vercel Preview)

**On merge to `main`:**
1. ✅ All checks
2. 🚀 Deploy to production (Vercel Production)

### PR Template

```markdown
## What does this PR do?
<!-- Brief description -->

## Type of change
- [ ] New feature
- [ ] Bug fix
- [ ] Refactor
- [ ] Documentation

## Screenshots (if applicable)

## Checklist
- [ ] TypeScript types are correct
- [ ] No console.log left
- [ ] Responsive on mobile
- [ ] SEO metadata updated (if new page)
```

### Issue Templates

- **Bug Report**: Steps to reproduce, expected vs actual, screenshots
- **Feature Request**: User story format, acceptance criteria
- **Task**: Technical description, checklist

---

## 10. Technology Stack

| Layer | Technology | Rationale |
|---|---|---|
| **Framework** | Next.js 15 (App Router) | SSR + API in one project |
| **Language** | TypeScript 5.6+ | Type safety across stack |
| **Styling** | Tailwind CSS v4 | Rapid development, utility-first |
| **UI Components** | Radix UI + shadcn/ui | Accessible, customizable |
| **ORM** | Drizzle ORM | Type-safe, performant |
| **Database** | PostgreSQL (Neon) | Relational, full-text search |
| **Auth** | NextAuth.js v5 | JWT, OAuth, role-based |
| **Validation** | Zod | Shared schemas frontend ↔ backend |
| **State** | TanStack Query + Zustand | Server state + client state |
| **Charts** | Recharts | React-native charts |
| **Animations** | Framer Motion | Smooth transitions |
| **File Uploads** | Cloudinary | Images + video thumbnails |
| **Deployment** | Vercel | Optimized for Next.js |
| **CI/CD** | GitHub Actions | Automated testing & deployment |

---

## 11. Implementation Phases

### Phase 0: Project Cleanup & Initialization (Day 1-2)
- [ ] Delete all old source files (client/, server/, shared/, etc.)
- [ ] Reinitialize Git repository with clean history
- [ ] Set up `main` and `develop` branches
- [ ] Initialize Next.js 15 project with App Router
- [ ] Configure TypeScript, Tailwind CSS v4, ESLint, Prettier
- [ ] Install and configure shadcn/ui
- [ ] Set up Drizzle ORM + PostgreSQL connection
- [ ] Create GitHub repository with PR template, issue templates
- [ ] Set up GitHub Actions CI/CD workflows
- [ ] Create [.gitignore](file:///d:/PROJECTS/Medical-Garment-Suite/.gitignore), `.env.example`, `README.md`
- [ ] Create Git workflow guide (`.agents/workflows/git-workflow.md`)

### Phase 1: Foundation & Auth (Week 1)
- [ ] Define complete database schema (all tables)
- [ ] Run Drizzle migrations
- [ ] Set up NextAuth.js v5 with credentials + roles
- [ ] Build storefront layout (header, footer, nav)
- [ ] Build admin layout (sidebar, dark theme)
- [ ] SEO foundations: metadata, sitemap, robots.txt
- [ ] Implement responsive base styles

### Phase 2: Product & Category System (Week 2-3)
- [ ] Category CRUD API + admin UI
- [ ] Category status management (active / under_development / inactive)
- [ ] Product CRUD API + admin UI (with image upload)
- [ ] Product listing page with filters, search, pagination
- [ ] Product detail page with standard sizing selector
- [ ] "Custom Measurements" button (disabled, "Coming Soon")
- [ ] Category navigation with "Coming Soon" badges
- [ ] "Coming Soon" landing pages with email signup

### Phase 3: Success Stories (Week 3)
- [ ] Success stories CRUD API + admin UI
- [ ] Success stories listing page with category filter
- [ ] Story detail page with before/after gallery
- [ ] Privacy controls (anonymous option, consent flag)

### Phase 4: Cart & Checkout (Week 3-4)
- [ ] Cart API + client state management
- [ ] Cart drawer/page UI
- [ ] Checkout flow (multi-step form)
- [ ] Order creation + order items with snapshots
- [ ] Order confirmation page

### Phase 5: User Account & Orders (Week 4-5)
- [ ] Registration + login pages
- [ ] User profile + address management
- [ ] Order history page
- [ ] Order tracking with timeline
- [ ] Wishlist feature

### Phase 6: Admin Panel (Week 5-6)
- [ ] Dashboard with KPI cards + charts
- [ ] Order management with status updates
- [ ] Customer management table
- [ ] Product reviews moderation
- [ ] Category status management

### Phase 7: Educational Videos (Week 6)
- [ ] Video CRUD API + admin UI
- [ ] Video library page with categories
- [ ] Video player with view counting

### Phase 8: Analytics & Insights (Week 7)
- [ ] Client-side analytics tracking
- [ ] Analytics API + database storage
- [ ] Admin insights dashboard
- [ ] Search analytics + zero-result tracking

### Phase 9: Polish & Launch (Week 8)
- [ ] Full SEO audit (Lighthouse, structured data)
- [ ] Performance optimization
- [ ] Error handling, loading states, empty states
- [ ] Responsive design QA
- [ ] Deploy to Vercel production

---

## 12. API Endpoints Summary

```
# Auth
POST   /api/auth/register
POST   /api/auth/login
GET    /api/auth/me

# Products
GET    /api/products?category=burns&search=suit&page=1&limit=20
GET    /api/products/:slug
POST   /api/products                    (admin)
PUT    /api/products/:id                (admin)
DELETE /api/products/:id                (admin)

# Categories
GET    /api/categories?status=active
GET    /api/categories/:slug/products
POST   /api/categories                  (admin)
PUT    /api/categories/:id              (admin)

# Success Stories
GET    /api/success-stories?category=burns
GET    /api/success-stories/:id
POST   /api/success-stories             (admin)
PUT    /api/success-stories/:id         (admin)

# Cart
GET    /api/cart
POST   /api/cart/items
PUT    /api/cart/items/:id
DELETE /api/cart/items/:id

# Orders
POST   /api/orders
GET    /api/orders
GET    /api/orders/:id

# Videos
GET    /api/videos
POST   /api/videos                      (admin)

# Newsletter
POST   /api/newsletter/subscribe

# Analytics
POST   /api/analytics/events
GET    /api/admin/insights/overview     (admin)
GET    /api/admin/insights/funnel       (admin)
```

---

## 13. SEO Strategy

| Page | Rendering | Meta Title Pattern | Structured Data |
|---|---|---|---|
| Home | SSG | "Com Fab — Medical Compression Garments" | Organization, WebSite |
| Product List | SSR | "{Category} — Com Fab" | BreadcrumbList, ItemList |
| Product Detail | SSG + ISR | "{Product Name} — Com Fab" | Product, BreadcrumbList |
| Success Stories | SSR | "Success Stories — Com Fab" | Article |
| Video Library | SSR | "Educational Videos — Com Fab" | VideoObject |
| Cart/Checkout | CSR | "Cart — Com Fab" | _(no indexing)_ |
| Admin | CSR | _(noindex, nofollow)_ | _(none)_ |

---

## Verification Plan

Since this is a **planning document**, the primary verification is your review and approval. Once approved, we'll execute Phase 0 (project cleanup & initialization) first.

### Phase-by-Phase Verification

| Phase | Verification Method |
|---|---|
| **Phase 0 (Cleanup)** | `next build` succeeds, Git repo initialized, CI/CD pipeline runs green |
| **Phase 1 (Foundation)** | `drizzle-kit push` creates tables, NextAuth login works, layouts render |
| **Phase 2 (Products)** | Browse products, filter by category, "Coming Soon" badges display correctly |
| **Phase 3 (Stories)** | Create story in admin, verify it appears on public page with images |
| **Phase 4 (Cart)** | Add items to cart, proceed through checkout, verify order creation |
| **Phase 5 (Users)** | Register, login, view order history, manage addresses |
| **Phase 6 (Admin)** | Dashboard shows KPIs, orders can be status-updated |
| **Phase 7 (Videos)** | Upload video in admin, verify playback on public page |
| **Phase 8 (Analytics)** | Trigger events, verify they appear in admin insights |
| **Phase 9 (Polish)** | Lighthouse score > 90, responsive on mobile, no console errors |

### Manual Verification Steps
1. Open browser at `localhost:3000`, navigate through all pages
2. Test on the browser tool to verify layouts, responsiveness, and interactions
3. Run `npx next build` to verify TypeScript types and build correctness
4. Run the CI pipeline on GitHub to verify automated checks pass
