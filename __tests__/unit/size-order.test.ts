/** Sizes are shown from small to large, wherever they are shown. */

import { NextRequest } from "next/server";
import { describe, expect, it, vi } from "vitest";
import { GET } from "@/app/api/products/[slug]/sizes/route";
import { productService } from "@/lib/services/product.service";
import { sortSizes } from "@/lib/size-order";

/** The order Postgres happened to answer in. */
const { ROWS } = vi.hoisted(() => ({
  ROWS: ["XL", "S", "L", "M"].map((sizeLabel) => ({ id: `size-${sizeLabel}`, sizeLabel })),
}));
vi.mock("@/lib/db", () => {
  const where = () =>
    Object.assign(Promise.resolve(ROWS), {
      limit: async () => [{ id: "product-1", basePrice: "300.00" }],
      orderBy: async () => ROWS,
    });
  return { db: { select: () => ({ from: () => ({ where }) }) } };
});

const labels = (sizes: { sizeLabel: string }[]) => sizes.map((size) => size.sizeLabel);
const sorted = (...given: string[]) =>
  labels(sortSizes(given.map((sizeLabel, i) => ({ id: String(i), sizeLabel }))));

describe("the order of sizes", () => {
  it.each([
    ["letters", ["XXS", "XS", "S", "M", "L", "XL", "XXL", "3XL", "XXXXL"]],
    ["the other way to write them", ["S", "M", "L", "XL", "2XL", "3XL", "10XL"]],
    ["two sizes in one", ["XS/S", "S/M", "M/L", "L/XL"]],
    ["numbers", ["8", "36", "38", "110"]],
    ["anything else, after the letters", ["S", "XL", "Custom", "One size"]],
  ])("%s", (_, expected) => {
    expect(sorted(...expected)).toEqual(expected);
    expect(sorted(...[...expected].reverse())).toEqual(expected);
    expect(sorted(...[...expected].sort())).toEqual(expected);
  });

  it("does not mind how the admin typed them", () => {
    expect(sorted("xl", " M ", "s")).toEqual(["s", " M ", "xl"]);
  });

  it("is the same every time, also for two sizes with one name", () => {
    const [a, b] = ["a", "b"].map((id) => ({ id, sizeLabel: "M" }));
    expect(sortSizes([b, a])).toEqual([a, b]);
    expect(sortSizes([a, b])).toEqual([a, b]);
  });

  it("leaves the list it was given alone", () => {
    const given = [...ROWS];
    sortSizes(given);
    expect(given).toEqual(ROWS);
  });
});

describe("is used by", () => {
  const SMALL_TO_LARGE = ["S", "M", "L", "XL"];

  it("the product page", async () => {
    const product = await productService.getBySlug("arm-sleeve");
    expect(labels(product!.sizes)).toEqual(SMALL_TO_LARGE);
  });

  it("the quick-add", async () => {
    const response = await GET(new NextRequest("http://localhost/api"), {
      params: Promise.resolve({ slug: "arm-sleeve" }),
    });
    expect(labels((await response.json()).sizes)).toEqual(SMALL_TO_LARGE);
  });

  it("the admin's stock card", async () => {
    const product = await productService.getById("product-1");
    expect(labels(product!.sizes)).toEqual(SMALL_TO_LARGE);
  });
});
