# Clinical Ethereal UI Redesign Plan (Atomic Architecture)

This plan outlines the redesign of the Medical Garment Suite interface, establishing an "Atomic Design" file structure and integrating the exact "Clinical Ethereal" design tokens defined in `_stitch_designs/Design.md`.

## User Review Required

> [!IMPORTANT]

> Also, confirm the extracted atomic component hierarchy aligns with your vision before we start implementing the UI rebuild.

## Proposed Changes

### 1. Global CSS & Design Tokens

Currently, `globals.css` has brand colors resembling the design tokens, but they don't perfectly match the exact hex codes outlined in `Design.md`. I will update the global CSS to perfectly map to:

*   **Primary (#9469ec):** HSL `260 76% 67%` (Lavender) - Used for brand-critical actions and editorial emphasis.
*   **Secondary (#32b0b0):** HSL `180 56% 44%` (Deep Teal) - Used for success states and secondary highlights.

I will also ensure specific utility classes are added for:
*   `surface-container-low` through `surface-container-highest` for tonal layering without physical borders.
*   Pill-shape radii (`--radius: 9999px` or similar for specific containers like buttons and inputs).
*   Correct box shadows (`shadow-xl` with Primary tint `rgba(148, 105, 236, 0.2)`).

#### [MODIFY] [globals.css](file:///d:/PROJECTS/Medical-Garment-Suite/src/app/globals.css)

---

### 2. Atomic Directory Structure

We will adhere closely to Atomic Design logic to progressively rebuild the pages inside `_stitch_designs`.

#### Atoms (The Primitives)
We currently have `Button.tsx`. We will adapt it and add:
*   `Button.tsx`: Variants for `primary` (Primary bg, large tinted shadow) and `science/secondary` (Glass effect). Pill-shaped forms.
*   `Badge.tsx`: Tiny uppercase tracked-out pills (active, coming-soon, standard).
*   `GlassContainer.tsx`: `rgba(255, 255, 255, 0.4)` with a `12px` blur for floating info-cards.
*   `Input.tsx`: Borderless, `surface-container-high` wrapper inputs.
*   `Typography.tsx`: Reusable heading configurations matching "Manrope" display scale and "Inter" body.

#### Molecules (Functional Combinations)
*   `FormField.tsx`: Input combined with a Label.
*   `BentoCard.tsx`: Large 2.5rem radius container using `surface_container_low`.
*   `StatisticPill.tsx`: Small floating data point (used in Admin / Product details).
*   `NavigationItem.tsx`: Top bar links.

#### Organisms (Complex Sections)
*   `HeroSection.tsx`: Utilizing extreme typographic scale (`20rem` decorative icons).
*   `ApplicationNavbar.tsx`: Glassmorphism navigation bar.
*   `ProductGrid.tsx`: Displays layout of `BentoCard` elements.
*   `BentoFeatureGrid.tsx`: Layout grouping multiple BentoCards into the homepage features.
*   `Footer.tsx`: Universal bottom navigation elements mapping the brand.

#### Templates (Page Layout Logic)
*   `StorefrontLayout.tsx`: Container layout wrapping `ApplicationNavbar` and `Footer`.
*   `AdminLayout.tsx`: Specialized container layout without public features.

---

### 3. Page Reconstruction Phase

Once primitives (Atoms & Molecules) are ready, we will sequentially replace existing Next.js Page structures mirroring the files in `_stitch_designs`:
1.  `Homepage` (Landing features, Bento usage)
2.  `Product Catalog` & `Product Detail` (Cards and glass elements)
3.  `Checkout` & `Shopping Cart` (Form fields and actionable primary buttons)
4.  `Admin Dashboard` (Elevated cards and grid stats)
5.  ...and the remaining authenticated/educational pages.

## Open Questions

> [!WARNING]
> Regarding `src/components/ui/` and `src/components/storefront/` - these folders already exist and overlap with the new Atomic structure. 
> **Question:** Would you prefer we migrate existing components out of `ui` and `storefront` directly into the Atomic folders, or keep them as semantic groupings alongside the `atoms/molecules/organisms` architecture?

## Verification Plan

### Automated Tests
*   Run the dev server (`npm run dev`) and ensure no hydration or CSS compilation errors occur from the updated tokens.

### Manual Verification
*   Inspect `Button.tsx` and atomic primitives in isolation on a test page to verify gradient overlays, pill radii, and glassmorphism styling directly match the "Clinical Ethereal" specs.
