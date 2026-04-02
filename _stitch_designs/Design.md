# Design System Document: The Clinical Ethereal Narrative

## 1. Overview & Creative North Star
**Creative North Star: "The Digital Apothecary"**

This design system moves away from the sterile, rigid grids of traditional medical e-commerce. Instead, it adopts a "Digital Apothecary" aesthetic—a high-tech, editorial approach that blends clinical precision with human accessibility. We achieve this through **Layered Luminosity**: using glassmorphism, depth-based hierarchy, and intentional asymmetry to create a space that feels advanced yet calming.

The goal is to move beyond the "template" look. We break the layout with overlapping elements, oversized display typography, and a "floating" interface that suggests the lightness of the garments themselves.

---

### 2. Colors & Surface Architecture
The palette transitions from a deep, authoritative Primary Purple (`#6c3fc2`) to a sterile, breathable Secondary Teal (`#006a6a`).

* **The "No-Line" Rule:** 1px solid borders are strictly prohibited for sectioning. Boundaries must be defined through background color shifts. For instance, a `surface-container-low` section should sit directly on a `surface` background to create a soft, natural edge.
* **Surface Hierarchy & Nesting:** Treat the UI as physical layers of frosted glass.
* **Level 0 (Base):** `surface` (#f8f9fc)
* **Level 1 (Sections):** `surface-container-low` (#f2f3f6)
* **Level 2 (Cards):** `surface-container-lowest` (#ffffff)
* **The "Glass & Gradient" Rule:** Floating elements (Modals, Navigation Bars) must utilize backdrop-blur (12px–20px) with a semi-transparent `surface-container-lowest` fill at 70% opacity.
* **Signature Textures:** Main CTAs and Hero sections should utilize a subtle linear gradient (135°) from `primary` (#6c3fc2) to `primary-container` (#865add) to provide a "pulsing" high-tech soul.

---

### 3. Typography: Editorial Precision
We utilize a dual-typeface system to balance clinical authority with modern tech.

* **Display & Headlines (Manrope):** Chosen for its geometric purity and modern "tech" feel. Use `display-lg` (3.5rem) for hero statements to create a high-end editorial impact.
* **Body & UI (Inter):** Chosen for its exceptional legibility in medical contexts.
* **The Hierarchy Strategy:**
* **Clinical Authority:** Headlines use `headline-lg` with tight letter-spacing (-0.02em).
* **Product Clarity:** Titles use `title-md` in semi-bold to highlight product names.
* **Technical Data:** Labels (`label-md`) should be used for material specs or medical certifications, often in all-caps with increased letter-spacing (0.05em) for a "lab-certified" look.

---

### 4. Elevation & Depth
In this system, depth is a functional tool, not a decoration.

* **The Layering Principle:** Avoid shadows where color shifts can work. A `surface-container-highest` element placed on a `surface-dim` background creates sufficient contrast without visual clutter.
* **Ambient Shadows:** If an element must "float" (e.g., a cart drawer), use a shadow with a 40px blur, 0px spread, and 6% opacity using the `on-surface` color. It should feel like a soft glow, not a dark drop.
* **The "Ghost Border" Fallback:** For interactive states or accessibility, use a "Ghost Border." Apply `outline-variant` at 15% opacity. Never use 100% opaque lines.
* **Glassmorphism Depth:** To signify "active" states, increase the backdrop-blur value rather than darkening the color. This maintains the "clinical light" of the interface.

---

### 5. Components

#### Buttons
* **Primary:** Gradient fill (`primary` to `primary-container`), `round-full` (9999px), white text.
* **Secondary:** Glassmorphism style. `surface-container-lowest` at 40% opacity, 12px blur, and a 15% `outline-variant` ghost border.
* **Tertiary:** Text-only in `primary`, using `1.5` (0.5rem) padding-x for a clean look.

#### Cards & Product Grids
* **Rule:** Forbid divider lines.
* **Structure:** Use `spacing-6` (2rem) between cards. Content within cards is separated by a shift from `surface-container-lowest` (top/image area) to `surface-container-low` (bottom/info area).
* **Corners:** Use `xl` (1.5rem) for product cards to emphasize softness and accessibility.

#### Input Fields
* **Style:** Minimalist. No bottom line. Use `surface-container-high` as a subtle background fill with `md` (0.75rem) roundedness.
* **Focus State:** A 2px "Ghost Border" using `secondary` at 40% opacity.

#### Contextual Components (Medical Specifics)
* **Spec-Chips:** Small, semi-transparent `secondary-container` tags used for product attributes (e.g., "Latex-Free," "Grade 2 Compression").
* **The "Anatomy" Overlay:** Glassmorphism pop-overs used on product images to explain medical benefits at specific body points.

---

### 6. Do's and Don'ts

**Do:**
* **Do** use asymmetrical white space (e.g., `spacing-24` on one side of a hero image) to create a premium editorial feel.
* **Do** overlap text onto images using high-contrast `display-sm` typography and glassmorphic backing.
* **Do** maintain a "high-tech" feel by using `secondary` (Teal) for all success states and clinical callouts.

**Don't:**
* **Don't** use 1px solid black or grey dividers. It kills the "ethereal" medical aesthetic.
* **Don't** use standard "Material Design" shadows. They are too heavy for this clinical look.
* **Don't** crowd the interface. If in doubt, increase the spacing by one tier on the scale (e.g., move from `8` to `10`).
* **Don't** use pure black (#000000). Always use `on-surface` (#191c1e) to keep the contrast sophisticated.