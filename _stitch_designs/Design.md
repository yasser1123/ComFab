# Clinical Ethereal Design System



### 1. Overview & Creative North Star

**Creative North Star: The Laboratory Editorial.**

Clinical Ethereal is a design system that marries the sterile precision of medical science with the high-contrast, airy aesthetic of premium fashion editorial. It is defined by "Clinical Precision, Human Performance." We break the "template" look by using exaggerated typographic scales (20rem decorative icons), intentional white space, and a mix of hyper-functional layouts (Bento grids) and organic, floating elements.

    

The system relies on "The Ethereal Drift"—subtle, slow-moving background gradients and blurs that prevent the interface from feeling cold or static, despite its clean, clinical white base.



### 2. Colors

Our palette utilizes a high-fidelity Lavender (`Primary`) and Deep Teal (`Secondary`) set against a pristine, clinical white backdrop.



* **Primary (#9469ec):** Used for brand-critical actions and editorial emphasis (e.g., italicized headlines).

* **Secondary (#32b0b0):** Used for success states, secondary highlights, and technical certifications.

* **The "No-Line" Rule:** Sectioning is strictly prohibited from using 1px solid borders. Boundaries must be defined by shifts between `surface_container_low` (#f8f9fc) and `surface` (#ffffff).

* **Surface Hierarchy & Nesting:** Use `surface_container_low` for large section backgrounds and `surface_container_lowest` (pure white) for cards to create a subtle "lift" without shadows.

* **The "Glass & Gradient" Rule:** Use `rgba(255, 255, 255, 0.4)` with a `12px` backdrop blur for floating info-cards and secondary buttons.

* **Signature Textures:** Apply a 5% opacity primary or secondary glow to large, rounded background circles to create depth.



### 3. Typography

The system uses a pairing of **Manrope** (Headlines) and **Inter** (Body/Labels) to balance technological character with universal readability.



**Extracted Scale & Rhythm:**

* **Display (Decorative):** 20rem (Used for watermarked background icons).

* **Hero Headline:** 3rem to 4.5rem (approx. 72px-112px). Use `font-extrabold` and `tracking-tighter`.

* **Editorial Headline:** 2.25rem (36px).

* **Section Header:** 1.875rem (30px).

* **Body Content:** 1.125rem (18px) for readability.

* **Utility/Labels:** 0.875rem (14px) and 0.75rem (12px).

* **Micro-data:** 10px (Used for cart badges).



*Typography Instruction:* Headlines should frequently mix weights—use `font-light` and `italic` for specific words to create an editorial "signature" effect.



### 4. Elevation & Depth

Hierarchy is achieved through **Tonal Layering** and specific shadow casting rather than structural lines.



* **The Layering Principle:** Stack `surface_container` tiers to create depth. A `surface_container_low` section may contain `surface_container_lowest` cards.

* **Ambient Shadows:**

* `shadow-sm`: Used for standard interactive cards.

* `shadow-xl`: 0 20px 25px -5px rgba(148, 105, 236, 0.2) (Primary tinted shadow for main CTAs).

* `shadow-2xl`: Used for large image containers to create significant separation from the background.

* **Glassmorphism:** Navigation bars and floating "lab-test" cards must use `backdrop-filter: blur(12px)` and a white semi-transparent background to maintain the "Ethereal" feel.



### 5. Components

* **Buttons:**

* *Primary:* Pill-shaped, Primary background, white text, with a large tinted shadow.

* *Science/Secondary:* Pill-shaped, Glass-card effect with a 1px border at 20% opacity.

* **The Bento Card:** Large-radius containers (2.5rem / 40px) with either `surface_container_low` backgrounds or high-quality imagery.

* **Badges:** Tiny, uppercase, tracked-out text (0.75rem) inside a pill container with 10% opacity fills.

* **Inputs:** Borderless, hosted within `surface-container-high` pill-shaped wrappers.



### 6. Do's and Don'ts

* **Do:** Use extreme roundedness (pill-shapes) for all interactive elements.

* **Do:** Use high-contrast font weights within the same sentence.

* **Do:** Use "gentle-drift" animations for background blobs to add life to clinical layouts.

* **Don't:** Use standard grey borders for any reason.

* **Don't:** Use sharp corners (roundedness < 12px) unless it's a technical chart.

* **Don't:** Crowd the layout; if a section feels full, increase the spacing to `3` (Spacious).