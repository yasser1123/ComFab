# Manual Test Checklist — UI/UX (Section 3)

> **Tester:** _______________  
> **Date:** _______________  
> **Browser:** _______________  
> **Resolution:** _______________

---

## 3.0 Visual Design (U1–U12)

| # | Test Case | Pass? | Notes |
|---|-----------|:-----:|-------|
| U1 | **Visual consistency** — Purple/teal palette, glassmorphism, rounded-3xl surfaces used throughout | ☐ | |
| U2 | **Typography hierarchy** — Manrope headings, Inter body, Noto Sans Arabic for RTL | ☐ | |
| U3 | **Hover effects** — Cards, buttons, links have smooth scale/shadow transitions | ☐ | |
| U4 | **Loading skeletons** — Skeleton appears before content loads on route transitions | ☐ | |
| U5 | **Empty states** — Cart, orders, wishlist, products (no results) show branded empty state with CTA | ☐ | |
| U6 | **Gradient badges** — `gradient-primary` renders correctly in storefront headers and cards | ☐ | |
| U7 | **Glass card effect** — Backdrop-blur with semi-transparent bg renders on floating overlays, header | ☐ | |
| U8 | **Status badges** — Admin orders and account orders show correct color per status | ☐ | |
| U9 | **Form validation UX** — Checkout, login, register show inline errors with field highlighting | ☐ | |
| U10 | **Toast/feedback** — Add to cart, form submit give user visual confirmation | ☐ | |
| U11 | **Image loading** — Product cards and hero images load smoothly, no layout shift | ☐ | |
| U12 | **CTAs above fold** — Home page primary action visible without scrolling | ☐ | |

---

## 3.1 Responsive Design (R1–R4)

### R1: Mobile (375px)

| Check | Pass? | Notes |
|-------|:-----:|-------|
| Header shows hamburger menu | ☐ | |
| Product grid shows 1 column | ☐ | |
| Checkout stacks vertically | ☐ | |
| Cart drawer takes full width | ☐ | |
| All text readable, no horizontal overflow | ☐ | |
| Touch targets ≥ 44px | ☐ | |

### R2: Tablet (768px)

| Check | Pass? | Notes |
|-------|:-----:|-------|
| Product grid shows 2 columns | ☐ | |
| Admin sidebar behavior (collapsed or overlay) | ☐ | |
| Form layouts adapt correctly | ☐ | |
| Images resize proportionally | ☐ | |

### R3: Desktop (1280px)

| Check | Pass? | Notes |
|-------|:-----:|-------|
| Full layout with sidebar visible (admin) | ☐ | |
| Product grid shows 3–4 columns | ☐ | |
| Hover states all functional | ☐ | |
| Header search and nav all visible | ☐ | |

### R4: Large (1920px)

| Check | Pass? | Notes |
|-------|:-----:|-------|
| Max-width container centered | ☐ | |
| No horizontal overflow | ☐ | |
| Content doesn't stretch too wide | ☐ | |

---

## Sign-off

**Overall UI/UX Result:** ☐ PASS / ☐ FAIL  
**Blockers Found:** _______________  
**Screenshots Attached:** ☐ Yes / ☐ No
