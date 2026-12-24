import { existsSync } from "node:fs";
import path from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";
import CategoryLayout from "@/app/(storefront)/categories/[slug]/layout";
import ProductLayout from "@/app/(storefront)/products/[slug]/layout";

const { isListed, getCategory } = vi.hoisted(() => ({
  isListed: vi.fn(),
  getCategory: vi.fn(),
}));
vi.mock("@/lib/services/product.service", () => ({ productService: { isListed } }));
vi.mock("@/lib/services/category.service", () => ({
  categoryService: { getBySlug: getCategory },
}));

const STOREFRONT = path.resolve("src/app/(storefront)");
const NOT_FOUND = { digest: "NEXT_HTTP_ERROR_FALLBACK;404" };

const PROPS = {
  children: "the page",
  params: Promise.resolve({ slug: "some-slug" }),
};

describe.each([
  ["products", isListed, () => ProductLayout(PROPS)],
  ["categories", getCategory, () => CategoryLayout(PROPS)],
])("a missing page under /%s", (folder, lookup, open) => {
  beforeEach(() => {
    lookup.mockReset();
  });

  it("is refused by the layout, and a real one is let through", async () => {
    lookup.mockResolvedValue(null);
    await expect(open()).rejects.toMatchObject(NOT_FOUND);

    lookup.mockResolvedValue({ id: "1" });
    expect(await open()).toBe("the page");
  });

  it("is not called missing when the database is what failed", async () => {
    lookup.mockRejectedValue(new Error("connection lost"));
    await expect(open()).rejects.toThrow("connection lost");
  });

  // A loading.tsx in any folder above starts sending the page, with status 200,
  // before the layout has decided.
  it("is decided before anything is sent", () => {
    for (const above of [path.join(STOREFRONT, folder), STOREFRONT, path.dirname(STOREFRONT)]) {
      expect(existsSync(path.join(above, "loading.tsx")), above).toBe(false);
    }
  });
});
