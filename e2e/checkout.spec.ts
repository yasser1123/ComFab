/** From the first click to an order the shop can deliver. */

import type { Page } from "@playwright/test";
import { TEST_ACCOUNTS, TEST_PASSWORD } from "../scripts/seed/test-accounts";
import { getSize, ordersOf, setPrice, setStock } from "./database";
import { content, expect, signIn, test } from "./fixtures";

async function addToCart(page: Page, slug: string, size: string, quantity = 1) {
  await page.goto(`/products/${slug}`);
  await page.getByRole("button", { name: size, exact: true }).click();
  for (let i = 1; i < quantity; i++) {
    await page.getByRole("button", { name: "+", exact: true }).click();
  }
  const saved = page.waitForResponse(
    (r) => r.url().endsWith("/api/cart") && r.request().method() === "POST"
  );
  await page.getByRole("button", { name: "أضف إلى السلة" }).click();
  expect((await saved).status()).toBe(201);
}

const next = (page: Page) => page.getByRole("button", { name: "استمرار" }).click();
const confirm = (page: Page) =>
  page.getByRole("button", { name: "تأكيد الطلب" });

/** Fill the steps up to the review. Uses a new address unless told not to. */
async function fillCheckout(page: Page, options: { savedAddress?: boolean } = {}) {
  await page.getByLabel("الاسم الكامل").fill("منى تجريبي");
  await page.getByLabel("رقم الهاتف").fill("01000000000");
  await next(page);
  if (!options.savedAddress) {
    await page.getByLabel("العنوان (سطر 1)").fill("١ شارع المثال");
    await page.getByLabel("المدينة").fill("القاهرة");
  }
  await next(page);
  await next(page);
  await expect(page.getByRole("heading", { name: "مراجعة الطلب" })).toBeVisible();
}

/** Why an order was refused. Next keeps an empty alert of its own outside the page. */
const refusal = (page: Page) => content(page).getByRole("alert");

/** The big number at the end of the summary, as the shopper reads it. */
const shownTotal = (page: Page) =>
  page.getByText("الإجمالي", { exact: true }).locator("xpath=following-sibling::*[1]");

test("a guest fills a cart, registers on the way, and the order arrives", async ({
  page,
}) => {
  const email = `guest-${Date.now()}@example.com`;
  await setStock("abdominal-corset", "XL", 7);
  await addToCart(page, "abdominal-corset", "XL", 2);

  await page.getByRole("link", { name: /إتمام الطلب/ }).click();
  await expect(page).toHaveURL(/\/auth\/login\?callbackUrl=%2Fcheckout/);
  await page.getByRole("link", { name: "إنشاء حساب جديد" }).click();

  await page.locator("#register-first-name").fill("منى");
  await page.locator("#register-last-name").fill("تجريبي");
  await page.locator("#register-email").fill(email);
  await page.locator("#register-password").fill("a-long-password");
  await page.locator("#register-confirm-password").fill("a-long-password");
  await page.locator("#register-submit").click();

  // Back at the checkout, with the cart from before the account existed.
  await expect(page).toHaveURL(/\/checkout$/);
  await fillCheckout(page);
  await expect(page.getByText("١ شارع المثال")).toBeVisible();
  // 2 x (980 + 50 for XL), plus 50 for delivery.
  await expect(shownTotal(page)).toHaveText("٢٬١١٠ ج.م");
  await confirm(page).click();

  await expect(page).toHaveURL(/\/order-confirmation\?order=CF-/);
  const orderNumber = new URL(page.url()).searchParams.get("order")!;
  await expect(content(page).getByText(orderNumber)).toBeVisible();

  expect(await ordersOf(email)).toMatchObject([
    {
      order_number: orderNumber,
      status: "pending",
      subtotal: "2060.00",
      shipping_cost: "50.00",
      total: "2110.00",
      customer_name: "منى تجريبي",
      customer_phone: "01000000000",
      city: "القاهرة",
    },
  ]);
  expect((await getSize("abdominal-corset", "XL")).stock).toBe(5);

  await page.goto("/account/orders");
  await expect(content(page).getByText(orderNumber)).toBeVisible();
  await expect(content(page).getByText("٢٬١١٠ ج.م")).toBeVisible();
  await page.goto("/cart");
  await expect(content(page).getByText("سلة التسوق فارغة")).toBeVisible();
});

test("the review shows the saved address that was picked", async ({
  page,
  shopper,
}) => {
  await page.request.post("/api/account/addresses", {
    data: { line1: "٧ شارع محفوظ", city: "الجيزة", isDefault: true },
  });
  await addToCart(page, "burn-arm-sleeve", "M");
  await page.goto("/checkout");
  await fillCheckout(page, { savedAddress: true });

  await expect(page.getByText("٧ شارع محفوظ")).toBeVisible();
  await confirm(page).click();
  await expect(page).toHaveURL(/\/order-confirmation/);
  expect(await ordersOf(shopper.email)).toMatchObject([{ city: "الجيزة" }]);
});

test("pressing again after the answer got lost gives the same order", async ({
  page,
  shopper,
}) => {
  await setStock("burn-face-mask", "M", 9);
  await addToCart(page, "burn-face-mask", "M");
  await page.goto("/checkout");
  await fillCheckout(page);

  // The order reaches the server, and the connection drops before the answer.
  await page.route(
    "**/api/orders",
    async (route) => {
      await route.fetch();
      await route.abort("connectionreset");
    },
    { times: 1 }
  );
  await confirm(page).click();
  await expect(refusal(page)).toContainText("لن يُسجّل طلبك مرتين");

  await confirm(page).click();
  await expect(page).toHaveURL(/\/order-confirmation\?order=CF-/);

  const orders = await ordersOf(shopper.email);
  expect(orders).toHaveLength(1);
  expect(page.url()).toContain(orders[0].order_number);
  expect((await getSize("burn-face-mask", "M")).stock).toBe(8);
});

test("says which item ran out, and orders nothing", async ({ page, shopper }) => {
  await setStock("rigid-neck-collar", "L", 3);
  await addToCart(page, "rigid-neck-collar", "L", 3);
  await page.goto("/checkout");
  await fillCheckout(page);

  // Someone else buys two of them.
  await setStock("rigid-neck-collar", "L", 1);
  await confirm(page).click();

  const alert = refusal(page);
  await expect(alert).toContainText("دعامة رقبة صلبة (L)");
  await expect(alert).toContainText("المتاح ١ فقط");
  expect(await ordersOf(shopper.email)).toEqual([]);
  expect((await getSize("rigid-neck-collar", "L")).stock).toBe(1);
});

test("never charges a total the shopper has not seen", async ({ page, shopper }) => {
  await addToCart(page, "soft-neck-collar", "S");
  await page.goto("/checkout");
  await fillCheckout(page);
  await expect(shownTotal(page)).toHaveText("٢٦٠ ج.م");

  await setPrice("soft-neck-collar", "250.00");
  try {
    await confirm(page).click();
    await expect(refusal(page)).toContainText("تغيّر إجمالي الطلب");
    expect(await ordersOf(shopper.email)).toEqual([]);

    await expect(shownTotal(page)).toHaveText("٣٠٠ ج.م");
    await confirm(page).click();
    await expect(page).toHaveURL(/\/order-confirmation/);
    expect(await ordersOf(shopper.email)).toMatchObject([{ total: "300.00" }]);
  } finally {
    await setPrice("soft-neck-collar", "210.00");
  }
});

test("checkout shows the whole cart, also what was added on another device", async ({
  page,
  shopper,
}) => {
  await addToCart(page, "knee-high-stockings", "M");
  // The phone, meanwhile. This browser knows nothing about it.
  const { id } = await getSize("thigh-high-stockings", "S");
  await page.request.post("/api/cart", { data: { sizeId: id, quantity: 1 } });

  await page.goto("/checkout");
  await expect(page.getByText("جورب ضاغط حتى الفخذ")).toBeVisible();
  await expect(shownTotal(page)).toHaveText("٨٥٠ ج.م");
  expect(await ordersOf(shopper.email)).toEqual([]);
});

test("a doctor is charged the discount the checkout shows", async ({ page }) => {
  const doctor = { email: TEST_ACCOUNTS.doctor.email, password: TEST_PASSWORD };
  await signIn(page.request, doctor);
  // The one account here that outlives a test. Whatever an earlier attempt left
  // behind, start from an empty cart and an address to deliver to.
  await page.request.delete("/api/cart");
  await page.request.post("/api/account/addresses", {
    data: { line1: "٥ شارع العيادة", city: "أسيوط", isDefault: true },
  });
  await addToCart(page, "compression-shorts", "M", 5);
  await page.goto("/checkout");
  await fillCheckout(page, { savedAddress: true });

  // 5 x 760 = 3800, less 10% for five pieces, plus 50.
  await expect(page.getByText("خصم الأطباء — 10%")).toBeVisible();
  await expect(shownTotal(page)).toHaveText("٣٬٤٧٠ ج.م");
  await confirm(page).click();
  await expect(page).toHaveURL(/\/order-confirmation/);

  expect((await ordersOf(doctor.email)).at(-1)).toMatchObject({
    subtotal: "3800.00",
    discount_total: "380.00",
    total: "3470.00",
  });
});
