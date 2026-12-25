/**
 * Opens every page of the shop once. The check itself is `pageHealth` in
 * fixtures.ts, which runs for every test: no script error on the page, and
 * nothing the security policy would have blocked.
 */

import type { APIRequestContext, Page } from "@playwright/test";
import { TEST_ACCOUNTS, TEST_PASSWORD } from "../scripts/seed/test-accounts";
import { getSize, ordersOf, query, setStock } from "./database";
import { content, expect, signIn, test } from "./fixtures";

async function openAll(page: Page, paths: string[]) {
  for (const path of paths) {
    expect((await page.goto(path))?.status(), path).toBe(200);
    // Stay until everything has loaded: a late script or picture counts too.
    await page.waitForLoadState("networkidle");
    await expect(content(page).getByRole("heading").first(), path).toBeVisible();
    // Not sent on to some other page.
    const { pathname, search } = new URL(page.url());
    expect(pathname + search).toBe(path);
  }
}

async function addToCart(request: APIRequestContext) {
  await setStock("burn-vest", "S", 10);
  const { id: sizeId } = await getSize("burn-vest", "S");
  const added = await request.post("/api/cart", { data: { sizeId, quantity: 1 } });
  expect(added.ok()).toBe(true);
}

/** Orders what is in the cart, and returns the order. */
async function placeOrder(request: APIRequestContext, email: string) {
  const ordered = await request.post("/api/orders", {
    data: {
      customerInfo: { name: "منى تجريبي", phone: "01000000000" },
      shippingAddress: { line1: "1 Example Street", city: "Cairo" },
    },
  });
  expect(ordered.status()).toBe(201);
  const order = (await ordersOf(email)).at(-1);
  if (!order) throw new Error("The order was accepted but is not in the database.");
  return order;
}

/** A story and a video to open. The demo catalogue has neither. */
async function withStoryAndVideo(
  visit: (ids: { story: string; video: string }) => Promise<void>
) {
  const [story] = await query<{ id: string }>(
    `insert into success_stories
       (title, title_ar, full_story_ar, before_images, after_images, status, consent_given)
     values ('Test story', 'قصة تجريبية', 'نص تجريبي', $1, $1, 'published', true)
     returning id`,
    [JSON.stringify(["/catalogue/burn-vest.webp"])]
  );
  const [video] = await query<{ id: string }>(
    `insert into educational_videos (title, title_ar, video_url, is_published)
     values ('Test video', 'مقطع تجريبي', 'https://www.youtube.com/watch?v=not-real', true)
     returning id`
  );
  try {
    await visit({ story: story.id, video: video.id });
  } finally {
    await query("delete from success_stories where id = $1", [story.id]);
    await query("delete from educational_videos where id = $1", [video.id]);
  }
}

test.describe.configure({ timeout: 120_000 });

test("the pages anyone can open", async ({ page }) => {
  await withStoryAndVideo(({ story, video }) =>
    openAll(page, [
      "/",
      "/products",
      "/products/burn-vest",
      "/categories",
      "/categories/burns-garments",
      "/categories/hernia-belts",
      "/cart",
      "/auth/login",
      "/auth/register",
      "/success-stories",
      `/success-stories/${story}`,
      "/videos",
      `/videos/${video}`,
    ])
  );
});

test("a customer's pages, with something in them", async ({ page, shopper }) => {
  await addToCart(page.request);
  await openAll(page, ["/cart", "/checkout"]);
  const order = await placeOrder(page.request, shopper.email);

  const [product] = await query<{ id: string }>(
    "select id from products where slug = 'burn-vest'"
  );
  await page.request.post("/api/wishlist", { data: { productId: product.id } });

  await openAll(page, [
    `/order-confirmation?order=${order.order_number}`,
    "/account",
    "/account/orders",
    `/account/orders/${order.id}`,
    "/account/addresses",
    "/account/wishlist",
  ]);
});

test("a doctor's page", async ({ page }) => {
  await signIn(page.request, {
    email: TEST_ACCOUNTS.doctor.email,
    password: TEST_PASSWORD,
  });
  await openAll(page, ["/account/doctor"]);
});

test("every admin page", async ({ page, admin }) => {
  await addToCart(page.request);
  const order = await placeOrder(page.request, admin.email);
  const [product] = await query<{ id: string }>(
    "select id from products where slug = 'burn-vest'"
  );
  const [doctor] = await query<{ id: string }>("select id from doctor_profiles limit 1");

  await withStoryAndVideo(({ story, video }) =>
    openAll(page, [
      "/admin",
      "/admin/orders",
      `/admin/orders/${order.id}`,
      "/admin/products",
      "/admin/products/new",
      `/admin/products/${product.id}/edit`,
      "/admin/categories",
      "/admin/customers",
      "/admin/doctors",
      `/admin/doctors/${doctor.id}`,
      "/admin/discount-tiers",
      "/admin/reviews",
      "/admin/insights",
      "/admin/success-stories",
      "/admin/success-stories/new",
      `/admin/success-stories/${story}/edit`,
      "/admin/videos",
      "/admin/videos/new",
      `/admin/videos/${video}/edit`,
      "/admin/settings",
      "/admin/settings/admins",
      "/admin/settings/customers",
    ])
  );
});
