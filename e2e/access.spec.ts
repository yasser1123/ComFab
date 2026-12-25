/** Who may see and change what. */

import { getSize, ordersOf, query } from "./database";
import { expect, signIn, someAddress, test } from "./fixtures";

test("a customer cannot read another customer's order", async ({
  page,
  shopper,
  playwright,
  baseURL,
}) => {
  const { id: sizeId } = await getSize("soft-neck-collar", "M");
  await page.request.post("/api/cart", { data: { sizeId, quantity: 1 } });
  await page.request.post("/api/orders", {
    data: {
      customerInfo: { name: "منى تجريبي", phone: "01000000000" },
      shippingAddress: { line1: "1 Example Street", city: "Cairo" },
    },
  });
  const [order] = await ordersOf(shopper.email);
  const paths = [
    `/api/orders?orderNumber=${order.order_number}`,
    `/api/account/orders/${order.id}`,
  ];
  for (const path of paths) {
    expect((await page.request.get(path)).status(), path).toBe(200);
  }

  const stranger = await playwright.request.newContext({
    baseURL,
    extraHTTPHeaders: { "x-forwarded-for": someAddress() },
  });
  for (const path of paths) {
    expect((await stranger.get(path)).status(), path).toBe(401);
  }

  const account = {
    email: `stranger-${Date.now()}@example.com`,
    password: "e2e-password",
  };
  await stranger.post("/api/auth/register", {
    data: {
      ...account,
      confirmPassword: account.password,
      firstName: "غريب",
      lastName: "تجريبي",
    },
  });
  await signIn(stranger, account);
  for (const path of paths) {
    expect((await stranger.get(path)).status(), path).toBe(404);
  }
  await stranger.dispose();
});

test("the admin side is closed to customers and to everyone signed out", async ({
  page,
  shopper,
  request,
}) => {
  expect(shopper.email).toBeTruthy();
  await page.goto("/admin/orders");
  await expect(page).toHaveURL(/\/$/);
  const { id: sizeId } = await getSize("soft-neck-collar", "M");

  const calls = (api: typeof request) => [
    api.get("/api/admin/orders"),
    api.get("/api/admin/stats"),
    api.put("/api/admin/orders", { data: {} }),
    api.post("/api/admin/products", { data: {} }),
    api.post(`/api/admin/product-sizes/${sizeId}/stock`, { data: { change: 1 } }),
    api.post("/api/success-stories", { data: { title: "x", titleAr: "x" } }),
    api.post("/api/cloudinary/sign", { data: { paramsToSign: {} } }),
  ];
  for (const response of await Promise.all([
    ...calls(page.request),
    ...calls(request),
  ])) {
    expect([401, 403], response.url()).toContain(response.status());
  }
});

test("nobody can ask the public list for hidden products", async ({ request }) => {
  const slug = "chin-strap";
  const listed = async (parameters: string) => {
    const response = await request.get(`/api/products?limit=100${parameters}`);
    expect(response.status()).toBe(200);
    const { data } = await response.json();
    return data.map((product: { slug: string }) => product.slug);
  };
  expect(await listed("")).toContain(slug);

  await query("update products set is_active = false where slug = $1", [slug]);
  try {
    expect(await listed("")).not.toContain(slug);
    expect(await listed("&status=all")).not.toContain(slug);
  } finally {
    await query("update products set is_active = true where slug = $1", [slug]);
  }
});

test("a made-up cart cookie gets nobody's cart", async ({ playwright, baseURL }) => {
  const { id: sizeId } = await getSize("soft-neck-collar", "M");
  const guest = await playwright.request.newContext({ baseURL });
  await guest.post("/api/cart", { data: { sizeId, quantity: 1 } });
  const { cookies } = await guest.storageState();
  const cart = cookies.find((cookie) => cookie.name === "cart-session")!;
  expect((await (await guest.get("/api/cart")).json()).totalItems).toBe(1);

  const [id] = cart.value.split(".");
  const forger = await playwright.request.newContext({
    baseURL,
    extraHTTPHeaders: { cookie: `cart-session=${id}.AAAA` },
  });
  expect((await (await forger.get("/api/cart")).json()).totalItems).toBe(0);

  await guest.dispose();
  await forger.dispose();
});

test("an email address is the same account however it is typed", async ({ page }) => {
  const name = `Mixed.Case-${Date.now()}`;
  const password = "e2e-password";
  const register = (email: string) =>
    page.request.post("/api/auth/register", {
      data: {
        email,
        password,
        confirmPassword: password,
        firstName: "عميل",
        lastName: "تجريبي",
      },
    });
  expect((await register(`${name}@Example.com`)).status()).toBe(201);
  expect((await register(`${name.toUpperCase()}@example.com`)).status()).toBe(409);

  await page.goto("/auth/login");
  await page.locator("#login-email").fill(`${name.toUpperCase()}@EXAMPLE.com`);
  await page.locator("#login-password").fill(password);
  await page.locator("#login-submit").click();
  await expect(page).toHaveURL(/\/account$/);

  expect(
    await query("select email from users where lower(email) = lower($1)", [
      `${name}@example.com`,
    ])
  ).toEqual([{ email: `${name.toLowerCase()}@example.com` }]);
});

test("Google sign-in is offered only where it is set up", async ({ page }) => {
  // Not set up in CI. On your own machine it may be, and then both must show it.
  const providers = await (await page.request.get("/api/auth/providers")).json();
  const buttons = providers.google ? 1 : 0;

  for (const form of ["login", "register"]) {
    await page.goto(`/auth/${form}`);
    await expect(page.locator(`#${form}-submit`)).toBeVisible();
    await expect(page.locator(`#${form}-google`)).toHaveCount(buttons);
  }
});

test("a wrong password says so, and signing in never leads off the site", async ({
  page,
  shopper,
  context,
}) => {
  await context.clearCookies();
  await page.goto("/auth/login?callbackUrl=https://evil.example/steal");
  await page.locator("#login-email").fill(shopper.email);
  await page.locator("#login-password").fill("not-the-password");
  await page.locator("#login-submit").click();
  await expect(
    page.getByText("البريد الإلكتروني أو كلمة المرور غير صحيحة")
  ).toBeVisible();

  await page.locator("#login-password").fill(shopper.password);
  await page.locator("#login-submit").click();
  await expect(page).toHaveURL(/\/account$/);
});

test("a customer cannot hand an address over to another account", async ({
  page,
  shopper,
}) => {
  expect(shopper.email).toBeTruthy();
  const created = await page.request.post("/api/account/addresses", {
    data: { line1: "1 Example Street", city: "Cairo" },
  });
  const { address } = await created.json();
  const [admin] = await query<{ id: string }>(
    "select id from users where role = 'admin' limit 1"
  );

  const changed = await page.request.put(`/api/account/addresses/${address.id}`, {
    data: { city: "Giza", userId: admin.id },
  });

  expect(changed.status()).toBe(200);
  expect(
    await query("select user_id, city from addresses where id = $1", [address.id])
  ).toEqual([{ user_id: address.userId, city: "Giza" }]);
});
