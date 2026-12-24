import { existsSync } from "node:fs";
import path from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";

const isListed = vi.fn();
const getCategory = vi.fn();
vi.mock("@/lib/services/product.service", () => ({ productService: { isListed } }));
vi.mock("@/lib/services/category.service", () => ({
  categoryService: { getBySlug: getCategory },
}));

const STOREFRONT = path.resolve("src/app/(storefront)");
const NOT_FOUND = { digest: "NEXT_HTTP_ERROR_FALLBACK;404" };

const open = async (page: { default: (props: never) => Promise<unknown> }) =>
  page.default({
    children: "the page",
    params: Promise.resolve({ slug: "some-slug" }),
  } as never);

describe.each([
  ["products", isListed, () => import("@/app/(storefront)/products/[slug]/layout")],
  ["categories", getCategory, () => import("@/app/(storefront)/categories/[slug]/layout")],
])("a missing page under /%s", (folder, lookup, layout) => {
  beforeEach(() => {
    lookup.mockReset();
  });

  it("is refused by the layout, and a real one is let through", async () => {
    lookup.mockResolvedValue(null);
    await expect(open(await layout())).rejects.toMatchObject(NOT_FOUND);

    lookup.mockResolvedValue({ id: "1" });
    expect(await open(await layout())).toBe("the page");
  });

  it("is not called missing when the database is what failed", async () => {
    lookup.mockRejectedValue(new Error("connection lost"));
    await expect(open(await layout())).rejects.toThrow("connection lost");
  });

  // A loading.tsx in any folder above starts sending the page, with status 200,
  // before the layout has decided.
  it("is decided before anything is sent", () => {
    for (const above of [path.join(STOREFRONT, folder), STOREFRONT, path.dirname(STOREFRONT)]) {
      expect(existsSync(path.join(above, "loading.tsx")), above).toBe(false);
    }
  });
});
