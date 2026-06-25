# Manual Test Checklist — Accessibility (Section 7)

> **Tester:** _______________  
> **Date:** _______________  
> **Screen Reader Used:** _______________  
> **Browser:** _______________

---

## Prerequisites
- [ ] Screen reader installed (NVDA on Windows or VoiceOver on Mac)
- [ ] axe DevTools browser extension installed
- [ ] Dev server running at `http://localhost:3000`

---

## Accessibility Tests (A11–A17)

| # | Test Case | Tool | Steps | Expected Result | Pass? | Notes |
|---|-----------|------|-------|-----------------|:-----:|-------|
| A11 | **Keyboard navigation** | Tab key | Tab through Home → Products → Product Detail → Cart → Checkout | All interactive elements (links, buttons, inputs, cards) are focusable in logical order | ☐ | |
| A12 | **Screen reader compatibility** | NVDA / VoiceOver | Navigate through key pages using screen reader | All content announced correctly: headings, images (alt text), buttons, form labels | ☐ | |
| A13 | **Color contrast** | axe-core / Lighthouse | Run axe scan on Home, Products, Checkout | WCAG AA compliance (4.5:1 for normal text, 3:1 for large text) | ☐ | |
| A14 | **Alt text on images** | DevTools / View source | Inspect all `<img>` and `Image` components | All images have descriptive `alt` attributes | ☐ | |
| A15 | **Focus indicators** | Tab through all pages | Press Tab through interactive elements | Visible focus ring on all focusable elements (not just outline:none) | ☐ | |
| A16 | **ARIA labels** | axe-core | Run accessibility audit on forms and interactive areas | All buttons, inputs, icons have accessible labels or aria-label | ☐ | |
| A17 | **Motion preference** | OS setting | Enable "Reduce Motion" in OS → reload pages | Animations respect `prefers-reduced-motion` (no animations or instant) | ☐ | |

---

## Page-by-Page Keyboard Flow

### Home Page
| Element | Focusable? | Action on Enter | Pass? |
|---------|:----------:|-----------------|:-----:|
| Logo / Brand | ☐ | Navigate to home | ☐ |
| Nav links | ☐ | Navigate to page | ☐ |
| Hero CTA button | ☐ | Navigate to products | ☐ |
| Product cards | ☐ | Navigate to detail | ☐ |
| Footer links | ☐ | Navigate to page | ☐ |

### Product Detail
| Element | Focusable? | Action on Enter | Pass? |
|---------|:----------:|-----------------|:-----:|
| Size buttons | ☐ | Select size | ☐ |
| Quantity +/- | ☐ | Adjust quantity | ☐ |
| "Add to Cart" button | ☐ | Add to cart | ☐ |
| Wishlist button | ☐ | Toggle wishlist | ☐ |
| Image thumbnails | ☐ | Switch main image | ☐ |

### Checkout Form
| Element | Focusable? | Tab order correct? | Pass? |
|---------|:----------:|:-------------------:|:-----:|
| Name input | ☐ | ☐ | ☐ |
| Phone input | ☐ | ☐ | ☐ |
| Address fields | ☐ | ☐ | ☐ |
| Next/Back buttons | ☐ | ☐ | ☐ |
| Payment method radio | ☐ | ☐ | ☐ |
| Place Order button | ☐ | ☐ | ☐ |

---

## Automated Accessibility Audit Results

Run after manual checks:

```bash
# Using Playwright + axe-core (already configured)
npx playwright test e2e/accessibility.spec.ts
```

| Page | axe Violations | Critical | Serious | Moderate | Minor |
|------|:--------------:|:--------:|:-------:|:--------:|:-----:|
| Home `/` | | | | | |
| Products `/products` | | | | | |
| Product Detail | | | | | |
| Checkout `/checkout` | | | | | |
| Cart `/cart` | | | | | |

---

## Sign-off

**Overall Accessibility Result:** ☐ PASS / ☐ FAIL  
**WCAG Level Achieved:** ☐ A / ☐ AA / ☐ AAA  
**Blockers Found:** _______________
