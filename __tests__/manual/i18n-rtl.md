# Manual Test Checklist — Internationalization & RTL (Section 8)

> **Tester:** _______________  
> **Date:** _______________  
> **Browser:** _______________

---

## Prerequisites
- [ ] Dev server running at `http://localhost:3000`
- [ ] Browser language set to Arabic for RTL tests
- [ ] Both Arabic and English content seeded (product names, categories)

---

## i18n Tests (I1–I7)

| # | Test Case | Steps | Expected Result | Pass? | Notes |
|---|-----------|-------|-----------------|:-----:|-------|
| I1 | **Arabic (default) layout** | Load site at `/` | RTL direction applied, Arabic text renders correctly | ☐ | |
| I2 | **English layout** | Switch locale to `en` (if supported) or test English-only pages | LTR direction, English text renders correctly | ☐ | |
| I3 | **RTL element alignment** | Check all storefront pages in Arabic mode | Icons, chevrons, padding all mirrored correctly for RTL | ☐ | |
| I4 | **Number formatting** | Check prices and dates on product pages | Prices formatted correctly (e.g., "2,500 EGP"), dates locale-appropriate | ☐ | |
| I5 | **Long text overflow** | Check Arabic product names in product cards | No text clipping, `line-clamp` works properly, no horizontal overflow | ☐ | |
| I6 | **Admin always LTR** | Visit `/admin` in Arabic browser | Admin dashboard uses `dir="ltr"` regardless of user locale | ☐ | |
| I7 | **Mixed content** | View English brand names in Arabic page | "ComFab" and other English terms render correctly within Arabic context | ☐ | |

---

## Page-by-Page RTL Verification

### Home Page
| Element | Correct RTL? | Notes |
|---------|:------------:|-------|
| Header nav items order | ☐ | |
| Hero text alignment (right-aligned) | ☐ | |
| CTA buttons position | ☐ | |
| Product cards grid direction | ☐ | |
| Footer layout | ☐ | |

### Product Detail Page
| Element | Correct RTL? | Notes |
|---------|:------------:|-------|
| Image gallery position (right side) | ☐ | |
| Product info text alignment | ☐ | |
| Size buttons layout | ☐ | |
| Add to cart button position | ☐ | |
| Price formatting | ☐ | |

### Cart / Checkout
| Element | Correct RTL? | Notes |
|---------|:------------:|-------|
| Cart items layout direction | ☐ | |
| Quantity buttons (+/- order) | ☐ | |
| Form labels alignment | ☐ | |
| Step indicator direction | ☐ | |
| Order summary alignment | ☐ | |

### Admin Panel
| Element | Correct? | Notes |
|---------|:--------:|-------|
| Sidebar stays on left (LTR) | ☐ | |
| Table headers left-aligned | ☐ | |
| Form labels left-aligned | ☐ | |
| Charts render correctly | ☐ | |

---

## Font Rendering

| Font | Used For | Renders Correctly? | Notes |
|------|----------|-:-:|-------|
| Manrope | English headings | ☐ | |
| Inter | English body text | ☐ | |
| Noto Sans Arabic | Arabic text | ☐ | |
| System fallback | Edge cases | ☐ | |

---

## Sign-off

**Overall i18n/RTL Result:** ☐ PASS / ☐ FAIL  
**Blockers Found:** _______________
