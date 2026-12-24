import { percentOfMinor } from "@/lib/money";

/**
 * The price rules of an order, in one place.
 *
 * The cart page, the checkout page and the server each had their own copy, and
 * they drifted: free shipping was removed from the two pages but not from the
 * server, so every order of 1000 EGP or more showed 50 EGP of shipping and then
 * recorded none. Everything that shows or charges a total calls this instead.
 *
 * Integer piastres throughout. See src/lib/money.ts.
 */

/** Delivery costs the same for every order: 50 EGP. */
export const SHIPPING_MINOR = 5_000;

export interface PricedLine {
  unitPriceMinor: number;
  quantity: number;
}

export interface OrderTotals {
  subtotalMinor: number;
  discountMinor: number;
  shippingMinor: number;
  taxMinor: number;
  totalMinor: number;
}

export function calculateTotals(
  lines: PricedLine[],
  discountPercent = 0
): OrderTotals {
  const subtotalMinor = lines.reduce(
    (sum, line) => sum + line.unitPriceMinor * line.quantity,
    0
  );
  const discountMinor = percentOfMinor(subtotalMinor, discountPercent);
  const shippingMinor = lines.length > 0 ? SHIPPING_MINOR : 0;
  // No tax rule has been decided. The column exists, and stays zero until then.
  const taxMinor = 0;

  return {
    subtotalMinor,
    discountMinor,
    shippingMinor,
    taxMinor,
    totalMinor: subtotalMinor - discountMinor + shippingMinor + taxMinor,
  };
}
