# Manual Test Checklist — Admin Panel (Section 1.6)

> **Tester:** _______________  
> **Date:** _______________  
> **Admin Account:** _______________

---

## Prerequisites
- [ ] Admin account created with `role = "admin"`
- [ ] At least 5 products, 3 categories, 2 orders, and 1 video seeded
- [ ] Dev server running at `http://localhost:3000`

---

## Admin Dashboard (AD1–AD10)

| # | Test Case | Steps | Expected Result | Pass? | Notes |
|---|-----------|-------|-----------------|:-----:|-------|
| AD1 | Dashboard KPIs | Login as admin → visit `/admin` | Stats cards show orders count, revenue, customer count, product count | ☐ | |
| AD2 | Products CRUD | Create → edit → delete a product | Product appears in list after create, updates reflect, deleted product removed | ☐ | |
| AD3 | Categories CRUD | Create → edit → delete a category | Category appears in list, updates saved, deletion removes from storefront | ☐ | |
| AD4 | Orders management | View an order → change status (e.g., pending → shipped) | Status badge updates, order detail reflects new status | ☐ | |
| AD5 | Customers list | Visit `/admin/customers` | Customer list with names, emails, order counts, join dates | ☐ | |
| AD6 | Videos CRUD | Create → edit → delete a video | Video appears in admin list, storefront videos page updates | ☐ | |
| AD7 | Success Stories CRUD | Create story via form with all fields | Story saved with title, excerpt, images, patient info, category | ☐ | |
| AD8 | Reviews moderation | Toggle approve/reject on a review | `isApproved` status updates, review visibility changes on storefront | ☐ | |
| AD9 | Insights page | Visit `/admin/insights` | Revenue chart, top products chart, category performance, funnel all render | ☐ | |
| AD10 | "View Storefront" link | Click "View Storefront →" in admin header | Opens storefront home page (same tab or new tab) | ☐ | |

---

## Doctor Management

| # | Test Case | Steps | Expected Result | Pass? | Notes |
|---|-----------|-------|-----------------|:-----:|-------|
| DR1 | View pending applications | Visit `/admin/doctors` | List of doctor applications with status badges | ☐ | |
| DR2 | Approve a doctor | Click a pending doctor → review → approve | Status changes to "approved", doctor can now login with discount | ☐ | |
| DR3 | Assign discount tier | During approval, select a discount tier | Tier linked to doctor profile, visible on detail page | ☐ | |
| DR4 | Reject a doctor | Reject a pending application with notes | Status changes to "rejected", rejection notes saved | ☐ | |

---

## Discount Tiers

| # | Test Case | Steps | Expected Result | Pass? | Notes |
|---|-----------|-------|-----------------|:-----:|-------|
| DT1 | Create discount tier | Visit `/admin/discount-tiers` → create with brackets | Tier saved with brackets (e.g., 10+ items = 10%, 50+ = 20%) | ☐ | |
| DT2 | Edit discount tier | Modify brackets on existing tier | Changes persist on refresh | ☐ | |
| DT3 | Delete discount tier | Delete an unused tier | Tier removed from list | ☐ | |

---

## Settings

| # | Test Case | Steps | Expected Result | Pass? | Notes |
|---|-----------|-------|-----------------|:-----:|-------|
| ST1 | Admin user management | Visit `/admin/settings/admins` | Admin list with ability to add/remove admins | ☐ | |
| ST2 | Customer management | Visit `/admin/settings/customers` | Block/unblock customers | ☐ | |

---

## Admin Access Control

| # | Test Case | Steps | Expected Result | Pass? | Notes |
|---|-----------|-------|-----------------|:-----:|-------|
| AC1 | Non-admin user visits `/admin` | Login as customer → navigate to `/admin` | Redirected to login or 403 page | ☐ | |
| AC2 | Unauthenticated user visits `/admin` | Visit `/admin` without login | Redirected to login page | ☐ | |

---

## Sign-off

**Overall Admin Result:** ☐ PASS / ☐ FAIL  
**Blockers Found:** _______________
