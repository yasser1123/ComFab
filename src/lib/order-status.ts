/**
 * Which order status can follow which.
 *
 * An order only moves forward. Steps can be skipped on the way to "shipped", so
 * a small shop is not made to click through every stage, but "delivered" is only
 * reachable from "shipped". An order can be cancelled until it is delivered, and
 * cancelling returns its stock.
 *
 * "delivered" and "cancelled" are final. Reopening a cancelled order would need
 * its stock back, and that may have been sold since: place a new order instead.
 *
 * Shared by the server, which enforces it, and the admin pages, which only offer
 * the buttons that would work.
 */

export const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

const NEXT: Record<OrderStatus, readonly OrderStatus[]> = {
  pending: ["confirmed", "processing", "shipped", "cancelled"],
  confirmed: ["processing", "shipped", "cancelled"],
  processing: ["shipped", "cancelled"],
  // Cancelling a shipped order is a parcel refused at the door. The stock
  // returns at that moment, so do it when the parcel is back.
  shipped: ["delivered", "cancelled"],
  delivered: [],
  cancelled: [],
};

/** The statuses an order may move to from here. */
export function nextStatuses(from: OrderStatus): readonly OrderStatus[] {
  return NEXT[from];
}

export function canChangeStatus(from: OrderStatus, to: OrderStatus): boolean {
  return NEXT[from].includes(to);
}
