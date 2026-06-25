# Manual Test Checklist — Checkout Flow (Section 1.4)

> **Tester:** _______________  
> **Date:** _______________  
> **Test Account:** _______________

---

## Prerequisites
- [ ] At least 2 products with stock exist in the database
- [ ] At least 1 customer account exists for login
- [ ] Dev server running at `http://localhost:3000`

---

## Checkout Steps (CK1–CK8)

| # | Test Case | Steps | Expected Result | Pass? | Notes |
|---|-----------|-------|-----------------|:-----:|-------|
| CK1 | Empty cart → checkout | Navigate to `/checkout` with empty cart | Empty state shown, redirect to products page or CTA to browse | ☐ | |
| CK2 | Step 1 — shipping info | Add items to cart → go to checkout → fill in name, phone, address | Form accepts input, "Next" button becomes enabled | ☐ | |
| CK3 | Step 1 — validation | Submit Step 1 with empty required fields (name, phone, address) | Inline validation errors appear on required fields | ☐ | |
| CK4 | Step 2 — order review | Fill Step 1 correctly → advance to Step 2 | Order items listed with correct quantities, sizes, and subtotal | ☐ | |
| CK5 | Step 3 — payment method | Advance to Step 3 → select a payment method | Selected method highlighted with visual indicator | ☐ | |
| CK6 | Step navigation | Click back/next between all steps | State preserved when navigating back (shipping info not lost) | ☐ | |
| CK7 | Order placement | Complete all steps → place order | Order created, success notification, cart cleared | ☐ | |
| CK8 | Order confirmation | After successful order → redirected to `/order-confirmation` | Order number displayed, items summary, shipping address shown | ☐ | |

---

## Doctor Discount Flow (bonus)

| # | Test Case | Steps | Expected Result | Pass? | Notes |
|---|-----------|-------|-----------------|:-----:|-------|
| D1 | Doctor discount banner | Login as approved doctor → add items to cart | Discount banner appears showing applicable percentage | ☐ | |
| D2 | Discount applied at checkout | Doctor proceeds through checkout | Discount line item shown in order summary with savings amount | ☐ | |
| D3 | Quantity-based discount | Add 10+ items (matching tier bracket) | Discount percentage updates dynamically per bracket | ☐ | |

---

## Edge Cases

| # | Test Case | Steps | Expected Result | Pass? | Notes |
|---|-----------|-------|-----------------|:-----:|-------|
| E-CK1 | Network failure during order | Throttle network → place order | Error message shown, no duplicate order created | ☐ | |
| E-CK2 | Out-of-stock during checkout | Another user buys last item while on checkout | Graceful error message, not a crash | ☐ | |
| E-CK3 | Browser refresh during checkout | Fill Step 1 → refresh page | Cart items persist, step may reset (acceptable) | ☐ | |

---

## Sign-off

**Overall Checkout Result:** ☐ PASS / ☐ FAIL  
**Blockers Found:** _______________
