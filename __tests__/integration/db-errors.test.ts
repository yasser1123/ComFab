/** Duplicates must be recognised through whatever the driver and Drizzle wrap. */

import { beforeEach, describe, expect, it } from "vitest";
import { db } from "@/lib/db";
import { isLockTimeout, isUniqueViolation, pgErrorCode } from "@/lib/db/errors";
import { categories } from "@/lib/db/schema";
import { productService } from "@/lib/services/product.service";
import { emptyDatabase } from "./helpers";

beforeEach(emptyDatabase);

describe("a duplicate", () => {
  it("is recognised as one", async () => {
    const category = { name: "Sleeves", nameAr: "أكمام", slug: "sleeves" };
    await db.insert(categories).values(category);

    const error = await db.insert(categories).values(category).catch((e) => e);

    // The text the old check looked for is not in the message.
    expect((error as Error).message).not.toMatch(/unique|duplicate/);
    expect(isUniqueViolation(error)).toBe(true);
    expect(isLockTimeout(error)).toBe(false);
  });

  it("in the sizes of a new product leaves no half-made product behind", async () => {
    const [category] = await db
      .insert(categories)
      .values({ name: "Sleeves", nameAr: "أكمام", slug: "sleeves" })
      .returning();
    const product = {
      name: "Arm sleeve",
      nameAr: "كم ضاغط",
      slug: "arm-sleeve",
      sku: "SLV",
      categoryId: category.id,
      basePrice: "300.00",
      images: [],
      isActive: true,
      sizingCustomizable: false,
    };

    const error = await productService
      .create({
        ...product,
        sizes: [
          { sizeLabel: "S", sku: "SLV-S" },
          { sizeLabel: "M", sku: "SLV-S" },
        ],
      })
      .catch((e) => e);
    expect(isUniqueViolation(error)).toBe(true);

    // The admin corrects the SKU and saves again.
    await productService.create({
      ...product,
      sizes: [
        { sizeLabel: "S", sku: "SLV-S" },
        { sizeLabel: "M", sku: "SLV-M" },
      ],
    });
  });
});

describe("pgErrorCode", () => {
  it("finds nothing where there is nothing to find", () => {
    const loop: { cause?: unknown } = {};
    loop.cause = loop;

    for (const value of [undefined, null, "23505", new Error("x"), loop]) {
      expect(pgErrorCode(value)).toBeUndefined();
    }
  });
});
