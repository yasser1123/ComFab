import type { OrderStatus } from "@/lib/order-status";

/**
 * The ways an order can be refused, as types the API can answer precisely.
 *
 * Each is thrown inside the order transaction, so by the time a caller sees one
 * nothing of the order has been kept.
 */

export interface OutOfStockLine {
  sizeId: string;
  requested: number;
  available: number;
  name: string;
}

/** The cart asks for more than there is. Carries the lines that are short. */
export class OutOfStockError extends Error {
  readonly lines: OutOfStockLine[];

  constructor(lines: OutOfStockLine[]) {
    super("One or more items are no longer available in the requested quantity");
    this.name = "OutOfStockError";
    this.lines = lines;
  }
}

export class EmptyCartError extends Error {
  constructor() {
    super("Cart is empty");
    this.name = "EmptyCartError";
  }
}

/** The address does not exist, or belongs to someone else. */
export class AddressNotFoundError extends Error {
  constructor() {
    super("Shipping address not found");
    this.name = "AddressNotFoundError";
  }
}

/**
 * The total is no longer the one the shopper agreed to.
 *
 * A price changed, or the cart on the server holds something this page never
 * showed. Asking again is better than charging an amount nobody saw.
 */
export class TotalChangedError extends Error {
  readonly totalMinor: number;

  constructor(totalMinor: number) {
    super("The order total has changed since it was shown");
    this.name = "TotalChangedError";
    this.totalMinor = totalMinor;
  }
}

/** This idempotency key already belongs to another customer's order. */
export class IdempotencyKeyTakenError extends Error {
  constructor() {
    super("This idempotency key has already been used");
    this.name = "IdempotencyKeyTakenError";
  }
}

/** The order may not move from its current status to the requested one. */
export class StatusChangeError extends Error {
  readonly from: OrderStatus;
  readonly to: OrderStatus;

  constructor(from: OrderStatus, to: OrderStatus) {
    super(`An order cannot move from "${from}" to "${to}"`);
    this.name = "StatusChangeError";
    this.from = from;
    this.to = to;
  }
}
