import { db } from "@/lib/db";
import {
  orders,
  orderItems,
  cartItems,
  productSizes,
  products,
  doctorProfiles,
} from "@/lib/db/schema";
import { eq, desc, and, gte, sql } from "drizzle-orm";
import { generateOrderNumber } from "@/lib/utils";
import { doctorService } from "./doctor.service";

// ─── Types ─────────────────────────────────────────────────────────────────────

export interface CreateOrderInput {
  userId: string;
  cartId: string;
  shippingAddressId?: string;
  paymentMethod?: string;
  customerName?: string;
  customerPhone?: string;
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
          console.error(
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

      // 5. Totals, computed only from server-side prices.
      let subtotal = 0;
      const orderItemEntries = items.map((item) => {
        const unitPrice =
          parseFloat(item.productBasePrice) + parseFloat(item.priceModifier);
        subtotal += unitPrice * item.quantity;

        return {
          sizeId: item.sizeId,
          productNameSnapshot: item.productNameAr || item.productName,
          sizeLabelSnapshot: item.sizeLabel,
          unitPriceSnapshot: String(unitPrice),
          quantity: item.quantity,
        };
      });

      const discountAmount =
        discountPercent > 0 ? subtotal * (discountPercent / 100) : 0;
      const subtotalAfterDiscount = subtotal - discountAmount;

      const shippingCost = subtotalAfterDiscount >= 1000 ? 0 : 50;
      const tax = 0;
      const total = subtotalAfterDiscount + shippingCost + tax;

      // 6. Create the order
      const orderNumber = generateOrderNumber();

      const [order] = await db
        .insert(orders)
        .values({
          userId: data.userId,
          orderNumber,
          status: "pending",
          subtotal: String(subtotal),
          shippingCost: String(shippingCost),
          tax: String(tax),
          discountTotal: String(discountAmount),
          discountDoctorProfileId: doctorProfileId,
          total: String(total),
          shippingAddressId: data.shippingAddressId ?? null,
          customerName: data.customerName ?? null,
          customerPhone: data.customerPhone ?? null,
          paymentMethod: data.paymentMethod ?? "cash_on_delivery",
          paymentStatus: "pending",
        })
        .returning();

      // 7. Order items, with snapshots
      await db.insert(orderItems).values(
        orderItemEntries.map((item) => ({
          orderId: order.id,
          ...item,
        }))
      );

      // 8. Clear the cart
      await db.delete(cartItems).where(eq(cartItems.cartId, data.cartId));

      // 9. Track doctor usage if a discount was applied
      if (doctorProfileId && discountAmount > 0) {
        const totalPieces = items.reduce((sum, item) => sum + item.quantity, 0);
        await doctorService.incrementUsage(
          doctorProfileId,
          totalPieces,
          discountAmount
        );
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

    // Load items for each order
    const ordersWithItems = await Promise.all(
      userOrders.map(async (order) => {
        const items = await db
          .select()
          .from(orderItems)
          .where(eq(orderItems.orderId, order.id));
        return { ...order, items };
      })
    );

    return ordersWithItems;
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
