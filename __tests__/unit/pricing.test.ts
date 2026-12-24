import { describe, expect, it } from "vitest";
import { calculateTotals } from "@/lib/pricing";

describe("calculateTotals", () => {
  it("adds the lines and the flat delivery fee", () => {
    expect(
      calculateTotals([
        { unitPriceMinor: 30_000, quantity: 2 },
        { unitPriceMinor: 34_999, quantity: 1 },
      ])
    ).toEqual({
      subtotalMinor: 94_999,
      discountMinor: 0,
      shippingMinor: 5_000,
      taxMinor: 0,
      totalMinor: 99_999,
    });
  });

  it.each([99_999, 100_000, 5_000_000])(
    "charges the same delivery on %i piastres",
    (unitPriceMinor) => {
      const totals = calculateTotals([{ unitPriceMinor, quantity: 1 }]);
      expect(totals.shippingMinor).toBe(5_000);
    }
  );

  it("takes the discount off the goods and never off the delivery", () => {
    const totals = calculateTotals([{ unitPriceMinor: 10_000, quantity: 1 }], 100);
    expect(totals.totalMinor).toBe(5_000);
  });

  it("costs nothing when the cart is empty", () => {
    expect(calculateTotals([]).totalMinor).toBe(0);
  });
});
