/** The shop's side of an order. */

import { getSize, ordersOf, query, setStock } from "./database";
import { expect, signIn, someAddress, test } from "./fixtures";

const ITEM = { slug: "chin-strap", label: "L" };

/** An order from a new customer, placed through the shop. */
async function orderFromNewCustomer(
  playwright: Parameters<Parameters<typeof test>[2]>[0]["playwright"],
  baseURL: string | undefined
) {
  const account = {
    email: `customer-${Date.now()}@example.com`,
    password: "e2e-password",
  };
  const customer = await playwright.request.newContext({
    baseURL,
    extraHTTPHeaders: { "x-forwarded-for": someAddress() },
  });
  await customer.post("/api/auth/register", {
    data: {
      ...account,
      confirmPassword: account.password,
      firstName: "حساب",
      lastName: "تجريبي",
    },
  });
  await signIn(customer, account);

  const { id: sizeId } = await getSize(ITEM.slug, ITEM.label);
  await customer.post("/api/cart", { data: { sizeId, quantity: 2 } });
  const response = await customer.post("/api/orders", {
    data: {
      customerInfo: { name: "منى تجريبي", phone: "01000000000" },
      shippingAddress: { line1: "٣ شارع التوصيل", city: "طنطا" },
    },
  });
  expect(response.status()).toBe(201);
  await customer.dispose();

  const [order] = await ordersOf(account.email);
  return order;
}

test("the admin sees who to call, moves the order on, and cancelling returns the stock", async ({
  page,
  admin,
  playwright,
  baseURL,
}) => {
  expect(admin.email).toBeTruthy();
  await setStock(ITEM.slug, ITEM.label, 10);
  const order = await orderFromNewCustomer(playwright, baseURL);
  expect((await getSize(ITEM.slug, ITEM.label)).stock).toBe(8);

  await page.goto("/admin/orders");
  const row = page.getByRole("row").filter({ hasText: order.order_number });
  await expect(row).toContainText("منى تجريبي");
  await expect(row).toContainText("01000000000");

  await row.getByRole("link", { name: "Inspect" }).click();
  await expect(page.getByRole("link", { name: "01000000000" })).toBeVisible();
  await expect(page.getByText("٣ شارع التوصيل")).toBeVisible();

  const status = (name: string) =>
    page.getByRole("button", { name, exact: true });

  // "Delivered" is not reachable from here, so it is not offered.
  await expect(status("Delivered")).toBeDisabled();
  await status("Shipped").click();
  await expect(page.getByText('Order status updated to "Shipped"')).toBeVisible();
  await expect(status("Confirmed")).toBeDisabled();
  await expect(status("Delivered")).toBeEnabled();

  // Changing your mind in the dialog changes nothing.
  page.once("dialog", (dialog) => dialog.dismiss());
  await status("Cancelled").click();
  expect((await getSize(ITEM.slug, ITEM.label)).stock).toBe(8);

  page.once("dialog", (dialog) => dialog.accept());
  await status("Cancelled").click();
  await expect(page.getByText('Order status updated to "Cancelled"')).toBeVisible();
  expect((await getSize(ITEM.slug, ITEM.label)).stock).toBe(10);
  await expect(status("Pending")).toBeDisabled();
});

test("a change that is not allowed is refused by the server too", async ({
  page,
  admin,
  playwright,
  baseURL,
}) => {
  expect(admin.email).toBeTruthy();
  const order = await orderFromNewCustomer(playwright, baseURL);
  const change = (status: string) =>
    page.request.patch(`/api/admin/orders/${order.id}`, { data: { status } });

  expect((await change("cancelled")).status()).toBe(200);
  const stock = (await getSize(ITEM.slug, ITEM.label)).stock;

  const reopened = await change("pending");
  expect(reopened.status()).toBe(409);
  expect((await reopened.json()).error).toContain("cancelled");

  // The list has an endpoint of its own. Same rules.
  const fromList = await page.request.put("/api/admin/orders", {
    data: { orderId: order.id, status: "shipped" },
  });
  expect(fromList.status()).toBe(409);
  expect((await getSize(ITEM.slug, ITEM.label)).stock).toBe(stock);
});

test("an admin can add a product and its page opens", async ({ page, admin }) => {
  expect(admin.email).toBeTruthy();
  // The upload widget comes from Cloudinary. Answer for it, so the test needs no
  // outside service, while the security policy is still asked about the address.
  let widgetAsked = false;
  await page.route("https://*.cloudinary.com/**", (route) => {
    widgetAsked = true;
    return route.fulfill({
      contentType: "text/javascript",
      body: "window.cloudinary = { createUploadWidget: () => ({ open() {}, destroy() {} }) };",
    });
  });

  const slug = `e2e-knee-support-${Date.now()}`;
  await page.goto("/admin/products/new");
  await page.getByPlaceholder("e.g., Compression Vest").fill("Knee support");
  await page.getByPlaceholder("مثال: سترة ضغط").fill("دعامة ركبة");
  await page.getByPlaceholder("e.g., compression-vest").fill(slug);
  await page.getByPlaceholder("e.g., CMP-VEST-001").fill(slug.toUpperCase());
  await page.locator("select").first().selectOption({ index: 1 });
  await page.getByPlaceholder("e.g., 450.00").fill("275.50");
  await page.getByRole("button", { name: "Add Size" }).click();
  await page.getByPlaceholder("e.g., S / M / L").fill("M");
  await page.locator('input[type="number"][min="0"]').last().fill("4");
  await page.getByPlaceholder("e.g., CMP-VEST-S").fill(`${slug}-M`);
  await page.getByRole("button", { name: "Create Product" }).click();

  await expect(page).toHaveURL(/\/admin\/products$/);
  try {
    await page.goto(`/products/${slug}`);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("دعامة ركبة");
    await expect(page.getByText("٢٧٥٫٥").first()).toBeVisible();
    expect(widgetAsked).toBe(true);
  } finally {
    await query("delete from products where slug = $1", [slug]);
  }
});

test("every admin page opens", async ({ page, admin }) => {
  expect(admin.email).toBeTruthy();
  for (const path of [
    "/admin",
    "/admin/orders",
    "/admin/products",
    "/admin/categories",
    "/admin/customers",
    "/admin/doctors",
    "/admin/discount-tiers",
    "/admin/reviews",
    "/admin/insights",
    "/admin/success-stories",
    "/admin/videos",
    "/admin/settings",
  ]) {
    expect((await page.goto(path))?.status(), path).toBe(200);
    await expect(page.locator("h1, h2, h3, h4").first(), path).toBeVisible();
  }
});
