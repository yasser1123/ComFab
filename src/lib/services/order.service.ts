import { db } from "@/lib/db";
import {
  orders,
  orderItems,
  cartItems,
  productSizes,
  products,
  doctorProfiles,
} from "@/lib/db/schema";
import { eq, desc, and, gte, sql, inArray } from "drizzle-orm";
import { generateOrderNumber } from "@/lib/utils";
import { fromMinor, minorToNumber, percentOfMinor, toMinor } from "@/lib/money";
import { doctorService } from "./doctor.service";
import { logger } from "@/lib/logger";

// ─── Types ─────────────────────────────────────────────────────────────────────

export interface CreateOrderInput {
  userId: string;
  cartId: string;
  shippingAddressId?: string;
  paymentMethod?: string;
  customerName?: string;
  customerPhone?: string;
  /** One value per checkout attempt; makes a repeated submit a no-op. */
  idempotencyKey?: string;
}

export interface OutOfStockLine {
  sizeId: string;
  requested: number;
  available: number;
  name: string;
}

/**
 * Raised when a cart cannot be fulfilled from current stock.
 *
 * Carries the offending lines so the API can tell the customer which item is
 * short instead of returning a bare 500.
 */
export class OutOfStockError extends Error {
  readonly status = 409;
  readonly lines: OutOfStockLine[];

  constructor(lines: OutOfStockLine[]) {
    super("One or more items are no longer available in the requested quantity");
    this.name = "OutOfStockError";
    this.lines = lines;
  }
}

/** Postgres unique-violation SQLSTATE. */
function isUniqueViolation(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    ("code" in error
      ? (error as { code?: string }).code === "23505"
      : false)
  ) || (error instanceof Error && /duplicate key|unique constraint/i.test(error.message));
}

/** Free shipping at or above 1000 EGP; otherwise a flat 50 EGP. */
const FREE_SHIPPING_THRESHOLD_MINOR = 100_000;
const SHIPPING_FLAT_MINOR = 5_000;

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

// ─── Service ───────────────────────────────────────────────────────────────────

export const orderService = {
  /**
   * Create an order from the current cart.
   *
   * Snapshots product names, sizes, and prices into order_items for history
   * integrity. Applies the doctor wholesale discount if the user is approved.
   * Reserves stock before writing anything, and hands the reservation back if
   * any later step fails.
   */
  async create(data: CreateOrderInput) {
    // 1. Read the cart, including the stock and active flags we must check.
    const items = await db
      .select({
        sizeId: cartItems.sizeId,
        quantity: cartItems.quantity,
        sizeLabel: productSizes.sizeLabel,
        priceModifier: productSizes.priceModifier,
        stockQuantity: productSizes.stockQuantity,
        sizeIsActive: productSizes.isActive,
        productName: products.name,
        productNameAr: products.nameAr,
        productBasePrice: products.basePrice,
        productIsActive: products.isActive,
      })
      .from(cartItems)
      .innerJoin(productSizes, eq(cartItems.sizeId, productSizes.id))
      .innerJoin(products, eq(productSizes.productId, products.id))
      .where(eq(cartItems.cartId, data.cartId));

    // Fast path for the common double-submit: if this key already produced an
    // order, return it without touching stock. The unique index at insert time
    // is what handles the genuinely concurrent case.
    if (data.idempotencyKey) {
      const existing = await this.getByIdempotencyKey(
        data.idempotencyKey,
        data.userId
      );
      if (existing) return { ...existing, duplicate: true as const };
    }

    if (items.length === 0) {
      throw new Error("Cart is empty");
    }

    const describe = (i: (typeof items)[number]) =>
      [i.productNameAr || i.productName, " (", i.sizeLabel, ")"].join("");

    // 2. Reject what we can already see is unfulfillable. This is the friendly
    //    check that produces a useful message; step 3 is the actual guarantee.
    const unavailable: OutOfStockLine[] = items
      .filter(
        (i) => !i.sizeIsActive || !i.productIsActive || i.quantity > i.stockQuantity
      )
      .map((i) => ({
        sizeId: i.sizeId,
        requested: i.quantity,
        available: i.sizeIsActive && i.productIsActive ? i.stockQuantity : 0,
        name: describe(i),
      }));

    if (unavailable.length > 0) {
      throw new OutOfStockError(unavailable);
    }

    // 3. Reserve stock before anything else is written.
    //
    //    The Neon HTTP driver has no transactions, so the guard lives in the
    //    WHERE clause: the decrement applies only if the row still holds enough
    //    stock, and Postgres serialises concurrent updates to the same row. A
    //    returned row means we won the reservation; no row means another order
    //    took the units between step 2 and here.
    const reserved: { sizeId: string; quantity: number }[] = [];

    const releaseReserved = async () => {
      for (const line of reserved) {
        try {
          await db
            .update(productSizes)
            .set({
              stockQuantity: sql`${productSizes.stockQuantity} + ${line.quantity}`,
            })
            .where(eq(productSizes.id, line.sizeId));
        } catch (releaseError) {
          // Nothing further we can do automatically; make it findable.
          logger.error(
            "[orderService.create] failed to release reserved stock",
            { sizeId: line.sizeId, quantity: line.quantity, releaseError }
          );
        }
      }
    };

    for (const item of items) {
      const [row] = await db
        .update(productSizes)
        .set({
          stockQuantity: sql`${productSizes.stockQuantity} - ${item.quantity}`,
        })
        .where(
          and(
            eq(productSizes.id, item.sizeId),
            eq(productSizes.isActive, true),
            gte(productSizes.stockQuantity, item.quantity)
          )
        )
        .returning({ id: productSizes.id });

      if (!row) {
        await releaseReserved();
        throw new OutOfStockError([
          {
            sizeId: item.sizeId,
            requested: item.quantity,
            available: 0,
            name: describe(item),
          },
        ]);
      }

      reserved.push({ sizeId: item.sizeId, quantity: item.quantity });
    }

    // From here on, any failure must hand the reserved units back.
    try {
      // 4. Doctor discount
      let discountPercent = 0;
      let doctorProfileId: string | null = null;

      const [profile] = await db
        .select()
        .from(doctorProfiles)
        .where(eq(doctorProfiles.userId, data.userId))
        .limit(1);

      if (profile && profile.verificationStatus === "approved") {
        doctorProfileId = profile.id;
        const totalPieces = items.reduce((sum, item) => sum + item.quantity, 0);
        const discountResult = await doctorService.getDiscountForQuantity(
          profile.id,
          totalPieces
        );
        discountPercent = discountResult.discountPercent;
      }

      // 5. Totals, computed only from server-side prices, in integer minor
      //    units. See src/lib/money.ts for why: float arithmetic on prices
      //    drifts by cents across a large cart, and `total` is the figure the
      //    customer is charged.
      let subtotalMinor = 0;

      const orderItemEntries = items.map((item) => {
        const unitPriceMinor =
          toMinor(item.productBasePrice) + toMinor(item.priceModifier);
        subtotalMinor += unitPriceMinor * item.quantity;

        return {
          sizeId: item.sizeId,
          productNameSnapshot: item.productNameAr || item.productName,
          sizeLabelSnapshot: item.sizeLabel,
          unitPriceSnapshot: fromMinor(unitPriceMinor),
          quantity: item.quantity,
        };
      });

      const discountMinor = percentOfMinor(subtotalMinor, discountPercent);
      const discountAmount = minorToNumber(discountMinor);
      const subtotalAfterDiscountMinor = subtotalMinor - discountMinor;

      const shippingMinor =
        subtotalAfterDiscountMinor >= FREE_SHIPPING_THRESHOLD_MINOR
          ? 0
          : SHIPPING_FLAT_MINOR;
      const taxMinor = 0;
      const totalMinor = subtotalAfterDiscountMinor + shippingMinor + taxMinor;

      // 6. Create the order.
      //
      //    The unique index on idempotency_key is the real double-submit
      //    guard: two concurrent requests carrying the same key both reach
      //    here, and Postgres lets exactly one insert win.
      const orderNumber = generateOrderNumber();

      let order: typeof orders.$inferSelect;

      try {
        [order] = await db
          .insert(orders)
          .values({
            userId: data.userId,
            orderNumber,
            status: "pending",
            subtotal: fromMinor(subtotalMinor),
            shippingCost: fromMinor(shippingMinor),
            tax: fromMinor(taxMinor),
            discountTotal: fromMinor(discountMinor),
            discountDoctorProfileId: doctorProfileId,
            total: fromMinor(totalMinor),
            shippingAddressId: data.shippingAddressId ?? null,
            customerName: data.customerName ?? null,
            customerPhone: data.customerPhone ?? null,
            paymentMethod: data.paymentMethod ?? "cash_on_delivery",
            paymentStatus: "pending",
            idempotencyKey: data.idempotencyKey ?? null,
          })
          .returning();
      } catch (insertError) {
        // Lost the race on the idempotency key: the other request created the
        // order and reserved the stock, so give ours back and return theirs.
        if (data.idempotencyKey && isUniqueViolation(insertError)) {
          await releaseReserved();
          const existing = await this.getByIdempotencyKey(
            data.idempotencyKey,
            data.userId
          );
          if (existing) return { ...existing, duplicate: true as const };
        }
        throw insertError;
      }

      // 7. Order items, with snapshots.
      //
      //    If this fails the order row must not survive: an order with no
      //    items still counts toward revenue in getDashboardStats.
      try {
        await db.insert(orderItems).values(
          orderItemEntries.map((item) => ({
            orderId: order.id,
            ...item,
          }))
        );
      } catch (itemsError) {
        try {
          await db.delete(orders).where(eq(orders.id, order.id));
        } catch (rollbackError) {
          logger.error(
            "[orderService.create] order row left without items",
            { orderId: order.id, orderNumber, rollbackError }
          );
        }
        throw itemsError;
      }

      // 8. Clear the cart. Past this point the order is real, so a failure
      //    here must not roll it back — a stale cart is recoverable, a lost
      //    paid order is not.
      try {
        await db.delete(cartItems).where(eq(cartItems.cartId, data.cartId));
      } catch (clearError) {
        logger.error("[orderService.create] failed to clear cart", {
          cartId: data.cartId,
          orderId: order.id,
          clearError,
        });
      }

      // 9. Track doctor usage if a discount was applied. Also non-fatal: the
      //    order is committed, and the roll-up is reporting data.
      if (doctorProfileId && discountMinor > 0) {
        const totalPieces = items.reduce((sum, item) => sum + item.quantity, 0);
        try {
          await doctorService.incrementUsage(
            doctorProfileId,
            totalPieces,
            discountAmount
          );
        } catch (usageError) {
          logger.error("[orderService.create] failed to record doctor usage", {
            doctorProfileId,
            orderId: order.id,
            usageError,
          });
        }
      }

      return {
        ...order,
        items: orderItemEntries,
        discountPercent,
        discountAmount,
      };
    } catch (error) {
      await releaseReserved();
      throw error;
    }
  },

  /**
   * Find an order previously created with this idempotency key, scoped to the
   * user who created it.
   */
  async getByIdempotencyKey(key: string, userId: string) {
    const [order] = await db
      .select()
      .from(orders)
      .where(and(eq(orders.idempotencyKey, key), eq(orders.userId, userId)))
      .limit(1);

    if (!order) return null;

    const items = await db
      .select()
      .from(orderItems)
      .where(eq(orderItems.orderId, order.id));

    return { ...order, items };
  },

  /**
   * Get order by ID with its items.
   */
  async getById(id: string) {
    const [order] = await db
      .select()
      .from(orders)
      .where(eq(orders.id, id))
      .limit(1);

    if (!order) return null;

    const items = await db
      .select()
      .from(orderItems)
      .where(eq(orderItems.orderId, id));

    return { ...order, items };
  },

  /**
   * Get order by order number (for confirmation page).
   */
  async getByOrderNumber(orderNumber: string) {
    const [order] = await db
      .select()
      .from(orders)
      .where(eq(orders.orderNumber, orderNumber))
      .limit(1);

    if (!order) return null;

    const items = await db
      .select()
      .from(orderItems)
      .where(eq(orderItems.orderId, order.id));

    return { ...order, items };
  },

  /**
   * List all orders for a user, newest first.
   */
  async listByUser(userId: string) {
    const userOrders = await db
      .select()
      .from(orders)
      .where(eq(orders.userId, userId))
      .orderBy(desc(orders.createdAt));

    if (userOrders.length === 0) return [];

    // One query for every line across every order, then group in memory.
    //
    // This used to issue a query per order inside Promise.all. Over the Neon
    // HTTP driver each of those is a separate round trip, so a customer with
    // twenty orders paid for twenty-one sequential-ish round trips to render
    // one page. Promise.all made them concurrent, not fewer.
    const orderIds = userOrders.map((order) => order.id);

    const items = await db
      .select()
      .from(orderItems)
      .where(inArray(orderItems.orderId, orderIds));

    const itemsByOrder = new Map<string, typeof items>();
    for (const item of items) {
      const bucket = itemsByOrder.get(item.orderId);
      if (bucket) {
        bucket.push(item);
      } else {
        itemsByOrder.set(item.orderId, [item]);
      }
    }

    return userOrders.map((order) => ({
      ...order,
      items: itemsByOrder.get(order.id) ?? [],
    }));
  },

  /**
   * Update order status (for admin).
   */
  async updateStatus(id: string, status: OrderStatus, trackingNumber?: string) {
    const updateData: Record<string, unknown> = {
      status,
      updatedAt: new Date(),
    };
    if (trackingNumber !== undefined) {
      updateData.trackingNumber = trackingNumber;
    }

    const [updated] = await db
      .update(orders)
      .set(updateData)
      .where(eq(orders.id, id))
      .returning();

    return updated ?? null;
  },
};
