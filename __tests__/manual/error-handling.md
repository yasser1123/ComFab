# Manual Test Checklist — Error Handling (Section 10)

> **Tester:** _______________  
> **Date:** _______________  
> **Browser:** _______________

---

## Prerequisites
- [ ] Dev server running at `http://localhost:3000`
- [ ] Network throttling available (DevTools → Network → Throttle)
- [ ] Browser DevTools console open to catch unhandled errors

---

## Error Handling Tests (E1–E8)

| # | Test Case | Type | Steps | Expected Result | Pass? | Notes |
|---|-----------|------|-------|-----------------|:-----:|-------|
| E1 | **Global 404** | 👁️ | Visit `/random-nonexistent-url` | Custom 404 page with Arabic text, "Go Home" button, styled consistently | ☐ | |
| E2 | **Product 404** | 👁️ | Visit `/products/fake-slug-that-does-not-exist` | Product not-found page with back/browse CTA | ☐ | |
| E3 | **Storefront error boundary** | 🤖👁️ | Temporarily break a storefront component (or inject error) | Error UI with "Try Again" button, header/footer remain intact | ☐ | |
| E4 | **Admin error boundary** | 🤖👁️ | Temporarily break an admin page component | Error UI with "Try Again" button, sidebar remains intact | ☐ | |
| E5 | **Global error boundary** | 🤖👁️ | Force throw in root layout (or simulate) | Full-page recovery UI with inline styles (no external CSS dependency) | ☐ | |
| E6 | **API error response format** | 🤖 | Send malformed JSON to `/api/orders` (e.g., empty body) | Consistent JSON error: `{ "error": "..." }`, appropriate HTTP status code | ☐ | |
| E7 | **DB connection failure** | 🤖 | Simulate DB down (invalid connection string in `.env`) | Graceful fallback page, no raw stack traces exposed to user | ☐ | |
| E8 | **Loading states visible** | 👁️ | Throttle network to "Slow 3G" → navigate between pages | Skeleton loaders appear before content renders, no blank screens | ☐ | |

---

## How to Test Error Boundaries

### E3 — Storefront Error Boundary
1. Open `src/app/(storefront)/products/(list)/page.tsx`
2. Add `throw new Error("Test error boundary")` at the top of the component
3. Visit `/products`
4. ✅ Should see error UI, not a white screen
5. **Remove the throw after testing**

### E4 — Admin Error Boundary
1. Open `src/app/admin/page.tsx`
2. Add `throw new Error("Test admin error boundary")` at the top
3. Visit `/admin` (logged in as admin)
4. ✅ Should see error UI with sidebar intact
5. **Remove the throw after testing**

### E5 — Global Error Boundary
1. Open `src/app/layout.tsx`
2. Add `throw new Error("Test global error")` inside the body
3. Visit any page
4. ✅ Should see full-page recovery UI with inline styles
5. **Remove the throw after testing**

### E6 — API Error Consistency
```bash
# Test malformed request
curl -X POST http://localhost:3000/api/orders \
  -H "Content-Type: application/json" \
  -d '{}'

# Expected: { "error": "..." } with 400 or 401 status

# Test invalid endpoint
curl http://localhost:3000/api/nonexistent
# Expected: 404 response

# Test SQL injection attempt
curl "http://localhost:3000/api/products?search=%27%20OR%201%3D1%20--"
# Expected: Normal 200 response with no data leak
```

### E7 — DB Failure Simulation
1. Temporarily change `DATABASE_URL` in `.env` to an invalid value
2. Restart dev server
3. Visit any page
4. ✅ Should show graceful error, not raw stack trace
5. **Restore the correct DATABASE_URL after testing**

---

## API Error Response Audit

| Endpoint | Method | Malformed Input | Expected Status | Expected Body | Pass? |
|----------|--------|-----------------|:---------------:|---------------|:-----:|
| `/api/orders` | POST | Empty body `{}` | 400 or 401 | `{ "error": "..." }` | ☐ |
| `/api/cart` | POST | No `sizeId` | 400 | `{ "error": "..." }` | ☐ |
| `/api/auth/register` | POST | Weak password | 400 | `{ "error": "..." }` | ☐ |
| `/api/wishlist` | POST | No auth | 401 | `{ "error": "..." }` | ☐ |
| `/api/admin/stats` | GET | No auth / customer | 401 or 403 | `{ "error": "..." }` | ☐ |

---

## Sign-off

**Overall Error Handling Result:** ☐ PASS / ☐ FAIL  
**Unhandled Errors Found:** _______________  
**Stack Traces Exposed:** ☐ Yes (FAIL) / ☐ No (PASS)
