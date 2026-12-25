/** Finding a product: the pages, the filters, and what search engines read. */

import type { Page } from "@playwright/test";
import { CATALOGUE } from "../scripts/seed/catalogue";
import { query } from "./database";
import { content, expect, test } from "./fixtures";

const products = CATALOGUE.flatMap((category) => category.products);

/** The names on the product cards. Wait for the count above them first. */
const cardNames = async (page: Page) =>
  (await content(page).locator("h4").allTextContents()).map((name) => name.trim());

test("the shop is in Arabic, right to left, also in an English browser", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("lang", "ar");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("جودة طبية");

  for (const { nameAr } of CATALOGUE) {
    await expect(page.getByRole("heading", { name: nameAr })).toBeVisible();
  }
});

test("every product can be reached, twelve to a page", async ({ page }) => {
  await page.goto("/products");
  await expect(content(page).getByText(`من ${products.length} منتج`)).toBeVisible();

  const firstPage = await cardNames(page);
  expect(firstPage).toHaveLength(12);
  await page.goto("/products?page=2");
  await expect(content(page).getByText(`من ${products.length} منتج`)).toBeVisible();
  const secondPage = await cardNames(page);

  const shown = [...firstPage, ...secondPage];
  for (const { nameAr } of products) expect(shown).toContain(nameAr);
});

test("filters by category and by size, sorts by price, and searches", async ({
  page,
}) => {
  const namesAt = async (path: string) => {
    await page.goto(path);
    await expect(content(page).getByText(/عرض \d+–\d+ من \d+ منتج/)).toBeVisible();
    return cardNames(page);
  };

  const necks = CATALOGUE.find((c) => c.slug === "neck-holders")!.products;
  expect(await namesAt("/products?category=neck-holders")).toEqual(
    necks.map((p) => p.nameAr)
  );

  expect(await namesAt("/products?search=جورب")).toEqual(
    products.filter((p) => p.nameAr.includes("جورب")).map((p) => p.nameAr)
  );

  const cheapest = [...products].sort((a, b) => +a.price - +b.price)[0];
  expect((await namesAt("/products?sortBy=price_asc"))[0]).toBe(cheapest.nameAr);

  const inXxl = products.filter((p) => p.sizes.some((s) => s.label === "XXL"));
  expect(inXxl).toEqual([]);
  expect((await namesAt("/products?size=XL")).length).toBe(
    Math.min(12, products.filter((p) => p.sizes.some((s) => s.label === "XL")).length)
  );
  await page.goto("/products?size=XXL");
  await expect(content(page).getByText("لا توجد منتجات")).toBeVisible();
});

test("a product page shows its price, and a size that is sold out", async ({
  page,
}) => {
  await page.goto("/products/burn-glove");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("قفاز ضاغط");
  await expect(page.getByText("٣٨٠").first()).toBeVisible();

  // The catalogue has no M left in this one.
  await expect(page.getByRole("button", { name: "M نفذ" })).toBeDisabled();
  await expect(page.getByRole("button", { name: "S", exact: true })).toBeEnabled();
});

test("a product or category that does not exist, or was taken down, is not found", async ({
  page,
}) => {
  expect((await page.goto("/products/no-such-product"))?.status()).toBe(404);

  await query("update products set is_active = false where slug = 'chin-strap'");
  try {
    expect((await page.goto("/products/chin-strap"))?.status()).toBe(404);
  } finally {
    await query("update products set is_active = true where slug = 'chin-strap'");
  }

  expect((await page.goto("/categories/no-such-category"))?.status()).toBe(404);
});

test("a story or video that does not exist, or is not published, is not found", async ({
  page,
}) => {
  const [story] = await query<{ id: string }>(
    `insert into success_stories (title, title_ar, status)
     values ('Test draft', 'مسودة تجريبية', 'draft') returning id`
  );
  const [video] = await query<{ id: string }>(
    `insert into educational_videos (title, title_ar, video_url, is_published)
     values ('Test draft', 'مسودة تجريبية', 'https://www.youtube.com/watch?v=not-real', false)
     returning id`
  );
  try {
    for (const path of [
      `/success-stories/${story.id}`,
      "/success-stories/00000000-0000-4000-8000-000000000000",
      "/success-stories/no-such-story",
      `/videos/${video.id}`,
      "/videos/00000000-0000-4000-8000-000000000000",
      "/videos/no-such-video",
    ]) {
      expect((await page.goto(path))?.status(), path).toBe(404);
    }
  } finally {
    await query("delete from success_stories where id = $1", [story.id]);
    await query("delete from educational_videos where id = $1", [video.id]);
  }
});

test("a category that is coming soon takes an email address", async ({ page }) => {
  const email = `launch-${Date.now()}@example.com`;
  await page.goto("/categories/hernia-belts");
  await page.getByLabel("بريدك الإلكتروني").fill(email);
  await page.getByRole("button", { name: "إرسال" }).click();

  await expect(page.getByText("تم تسجيل بريدك")).toBeVisible();
  expect(
    await query(
      `select c.slug from newsletter_subscribers n
       join categories c on c.id = n.category_id where n.email = $1`,
      [email]
    )
  ).toEqual([{ slug: "hernia-belts" }]);
});

test("no link in the header or the footer is broken", async ({ page }) => {
  await page.goto("/");
  const links = await page
    .locator("header a[href^='/'], footer a[href^='/']")
    .evaluateAll((all) => [...new Set(all.map((a) => a.getAttribute("href")!))]);

  expect(links.length).toBeGreaterThan(4);
  for (const link of links) {
    const response = await page.request.get(link);
    expect(response.status(), link).toBe(200);
  }
});

test("search engines get a title, structured data, a sitemap and robots.txt", async ({
  page,
  request,
}) => {
  await page.goto("/products/burn-vest");
  await expect(page).toHaveTitle(/سترة ضاغطة للجذع/);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    "content",
    /سترة/
  );

  const data = await page
    .locator('script[type="application/ld+json"]')
    .evaluateAll((all) => all.map((s) => JSON.parse(s.textContent!)));
  const product = data.find((entry) => entry["@type"] === "Product");
  expect(product).toMatchObject({
    name: "سترة ضاغطة للجذع",
    offers: { price: 1200, priceCurrency: "EGP" },
  });
  expect(product.image).toMatch(/^https?:\/\/.+\/catalogue\/burn-vest\.webp$/);

  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain("<urlset");
  expect(sitemap).toContain("/products/burn-vest");

  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toMatch(/Disallow: \/admin\//);
});
