/**
 * An update changes what it was sent, and nothing else.
 *
 * In Zod 4, `.partial()` keeps `.default()` values. The button that hides a
 * product sends `{ isActive: false }`, and it came out with `images: []` beside it.
 */

import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { PUT as updateTier } from "@/app/api/admin/discount-tiers/route";
import { PUT as updateProduct } from "@/app/api/admin/products/route";
import { PATCH as updateStory } from "@/app/api/success-stories/[id]/route";
import {
  updateAddressSchema,
  createProductSchema,
  createStoryPayloadSchema,
  discountTierSchema,
  updateDiscountTierSchema,
  updateProductSchema,
  updateStoryPayloadSchema,
} from "@/lib/validators";

const { tier, product, story } = vi.hoisted(() => ({
  tier: vi.fn(),
  product: vi.fn(),
  story: vi.fn(),
}));
vi.mock("@/lib/auth", () => ({
  auth: async () => ({ user: { id: "1", role: "admin" } }),
}));
vi.mock("@/lib/db", () => ({ db: {} }));
vi.mock("next/cache", () => ({ revalidateTag: vi.fn() }));
vi.mock("@/lib/services/discount-tier.service", () => ({
  discountTierService: { update: tier },
}));
vi.mock("@/lib/services/product.service", () => ({
  productService: { update: product },
}));
vi.mock("@/lib/services/stories.service", () => ({
  successStoriesService: { update: story },
  ConsentRequiredError: class extends Error {},
}));

const ID = "00000000-0000-4000-8000-000000000001";

/** A value for every field, none of them the default. */
const PRODUCT = {
  name: "Vest",
  nameAr: "سترة",
  slug: "vest",
  categoryId: ID,
  description: "x",
  descriptionAr: "س",
  shortDescription: "x",
  shortDescriptionAr: "س",
  basePrice: "100.00",
  sku: "VST",
  images: ["/catalogue/burn-vest.webp"],
  isActive: false,
  sizingCustomizable: true,
  metadata: { a: 1 },
};
const STORY = {
  title: "Story",
  titleAr: "قصة",
  excerpt: "x",
  excerptAr: "س",
  fullStory: "x",
  fullStoryAr: "س",
  beforeImages: ["https://example.com/before.png"],
  afterImages: ["https://example.com/after.png"],
  patientName: "x",
  isAnonymous: false,
  patientQuote: "x",
  patientQuoteAr: "س",
  categoryId: ID,
  productSlugs: ["vest"],
  consentGiven: true,
  treatmentDate: "2026-01-01T00:00:00Z",
  status: "archived",
  sortOrder: 3,
};
const TIER = {
  name: "Clinic",
  description: "x",
  tiers: [{ minQuantity: 1, maxQuantity: null, discountPercent: 10 }],
  isDefault: true,
  isActive: false,
};

describe.each([
  ["product", updateProductSchema, createProductSchema, PRODUCT],
  ["success story", updateStoryPayloadSchema, createStoryPayloadSchema, STORY],
  ["discount tier", updateDiscountTierSchema, discountTierSchema, TIER],
])("updating a %s", (_, update, create, all) => {
  it("knows the same fields as creating one", () => {
    expect(Object.keys(update.shape).sort()).toEqual(Object.keys(create.shape).sort());
    expect(Object.keys(update.shape).sort()).toEqual(Object.keys(all).sort());
  });

  it.each(Object.entries(all))("given only %s, returns only that", (key, value) => {
    expect(update.parse({ [key]: value })).toEqual({ [key]: value });
  });
});

describe("what the routes pass on to be saved", () => {
  const put = (body: object) =>
    new NextRequest("http://localhost/api", {
      method: "PUT",
      body: JSON.stringify(body),
    });

  beforeEach(() => {
    for (const save of [tier, product, story]) save.mockReset().mockResolvedValue({});
  });

  it("hiding a product", async () => {
    await updateProduct(put({ id: ID, isActive: false }));
    expect(product).toHaveBeenCalledWith(ID, { isActive: false });
  });

  it("renaming a discount tier", async () => {
    await updateTier(put({ id: ID, name: "Clinic" }));
    expect(tier).toHaveBeenCalledWith(ID, { name: "Clinic" });
  });

  it("archiving a story", async () => {
    await updateStory(put({ status: "archived" }), {
      params: Promise.resolve({ id: ID }),
    });
    expect(story).toHaveBeenCalledWith(ID, { status: "archived" });
  });
});

describe("an address", () => {
  it("cannot be moved to another account by its owner", () => {
    expect(
      updateAddressSchema.parse({ city: "Giza", userId: "someone-else", id: "x" })
    ).toEqual({ city: "Giza" });
    expect(updateAddressSchema.safeParse({ userId: "someone-else" }).success).toBe(false);
  });
});
