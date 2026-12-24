/** The shop's side of an order. */

import { getSize, ordersOf, query, setStock } from "./database";
import {
  content,
  expect,
  signIn,
  someAddress,
  test,
  UPLOAD_WIDGET,
} from "./fixtures";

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

test("the admin restocks a sold-out size, and orders placed meanwhile still count", async ({
  page,
  admin,
  playwright,
  baseURL,
}) => {
  expect(admin.email).toBeTruthy();
  await setStock(ITEM.slug, ITEM.label, 0);
  const [product] = await query<{ id: string }>(
    "select id from products where slug = $1",
    [ITEM.slug]
  );

  // The page is live once it asks for this script. See the next test.
  const uploadScript = page.waitForResponse(UPLOAD_WIDGET);
  await page.goto(`/admin/products/${product.id}/edit`);
  await uploadScript;

  const size = content(page).getByRole("group", {
    name: `Size ${ITEM.label}`,
    exact: true,
  });
  await expect(size.getByText("0 in stock", { exact: true })).toBeVisible();
  await size.getByLabel("Units").fill("5");
  await size.getByRole("button", { name: "Add" }).click();
  await expect(size.getByText("5 in stock", { exact: true })).toBeVisible();
  expect((await getSize(ITEM.slug, ITEM.label)).stock).toBe(5);

  // Two are sold while this page still says 5.
  await orderFromNewCustomer(playwright, baseURL);
  await size.getByLabel("Units").fill("4");
  await size.getByRole("button", { name: "Add" }).click();
  await expect(size.getByText("7 in stock", { exact: true })).toBeVisible();

  await size.getByLabel("Units").fill("8");
  await size.getByRole("button", { name: "Take away" }).click();
  await expect(size.getByRole("alert")).toContainText("only 7 left");
  expect((await getSize(ITEM.slug, ITEM.label)).stock).toBe(7);

  await page.goto(`/products/${ITEM.slug}`);
  await expect(
    content(page).getByRole("button", { name: ITEM.label, exact: true })
  ).toBeEnabled();
});

test("an admin can add a product and its page opens", async ({ page, admin }) => {
  expect(admin.email).toBeTruthy();
  const slug = `e2e-knee-support-${Date.now()}`;
  // The form asks for the upload script (a stand-in, see fixtures.ts) once it is
  // live, so from here on it also notices typing. This needs a build with the
  // Cloudinary values in ci.yml; the form without them has a unit test,
  // __tests__/unit/upload-widget.test.tsx.
  const uploadScript = page.waitForResponse(UPLOAD_WIDGET);
  await page.goto("/admin/products/new");
  await uploadScript;

  const form = content(page);
  await form.getByPlaceholder("e.g., Compression Vest").fill("Knee support");
  await form.getByPlaceholder("مثال: سترة ضغط").fill("دعامة ركبة");
  await form.getByPlaceholder("e.g., compression-vest").fill(slug);
  await form.getByPlaceholder("e.g., CMP-VEST-001").fill(slug.toUpperCase());
  await form.locator("select").first().selectOption({ index: 1 });
  await form.getByPlaceholder("e.g., 450.00").fill("275.50");
  await form.getByRole("button", { name: "Add Size" }).click();
  await form.getByPlaceholder("e.g., S / M / L").fill("M");
  await form.locator('input[type="number"][min="0"]').last().fill("4");
  await form.getByPlaceholder("e.g., CMP-VEST-S").fill(`${slug}-M`);
  await form.getByRole("button", { name: "Create Product" }).click();

  await expect(page).toHaveURL(/\/admin\/products$/);
  try {
    await page.goto(`/products/${slug}`);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("دعامة ركبة");
    await expect(page.getByText("٢٧٥٫٥").first()).toBeVisible();
  } finally {
    await query("delete from products where slug = $1", [slug]);
  }
});

test("hiding a product and showing it again leaves its pictures alone", async ({
  page,
  admin,
}) => {
  expect(admin.email).toBeTruthy();
  const stored = async () => {
    const [product] = await query<{ sku: string; is_active: boolean; images: string[] }>(
      "select sku, is_active, images from products where slug = $1",
      [ITEM.slug]
    );
    return product;
  };
  const before = await stored();
  expect(before.is_active).toBe(true);
  expect(before.images).not.toEqual([]);

  try {
    await page.goto("/admin/products");
    // The list loads twice, the second time for the search box. Wait for both.
    await page.waitForLoadState("networkidle");
    const row = content(page).getByRole("row").filter({ hasText: before.sku });

    await row.getByRole("button", { name: "Deactivate", exact: true }).click();
    await expect(row.getByText("Inactive", { exact: true })).toBeVisible();
    expect(await stored()).toEqual({ ...before, is_active: false });

    await row.getByRole("button", { name: "Activate", exact: true }).click();
    await expect(row.getByText("Active", { exact: true })).toBeVisible();
    expect(await stored()).toEqual(before);
  } finally {
    await query("update products set is_active = true, images = $2 where slug = $1", [
      ITEM.slug,
      JSON.stringify(before.images),
    ]);
  }
});

test("the admin deletes a story, after being asked", async ({ page, admin }) => {
  expect(admin.email).toBeTruthy();
  const title = `قصة تجريبية ${Date.now()}`;
  const [story] = await query<{ id: string }>(
    "insert into success_stories (title, title_ar) values ('Test story', $1) returning id",
    [title]
  );
  const stored = () => query("select id from success_stories where id = $1", [story.id]);

  let asked = 0;
  let answer = false;
  page.on("dialog", (dialog) => {
    asked++;
    return answer ? dialog.accept() : dialog.dismiss();
  });

  try {
    await page.goto("/admin/success-stories");
    const row = content(page).getByRole("row").filter({ hasText: title });
    const remove = row.getByRole("button", { name: "حذف" });

    // The button is there before the page is live. Press until it asks.
    await expect(async () => {
      await remove.click();
      expect(asked).toBeGreaterThan(0);
    }).toPass();
    expect(await stored()).toHaveLength(1);

    answer = true;
    await remove.click();
    await expect(row).toHaveCount(0);
    expect(await stored()).toEqual([]);
  } finally {
    await query("delete from success_stories where id = $1", [story.id]);
  }
});
