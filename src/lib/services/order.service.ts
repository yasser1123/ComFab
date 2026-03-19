import { db } from "@/lib/db";
import {
  orders,
  orderItems,
  carts,
  cartItems,
  productSizes,
  products,
} from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";
import { generateOrderNumber } from "@/lib/utils";

// ─── Types ─────────────────────────────────────────────────────────────────────

export interface CreateOrderInput {
  userId: string;
  cartId: string;
  shippingAddressId?: string;
  paymentMethod?: string;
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
   * Snapshots product names, sizes, and prices into order_items for history integrity.
   */
  async create(data: CreateOrderInput) {
    // 1. Get cart items with product details
    const items = await db
      .select({
        sizeId: cartItems.sizeId,
        quantity: cartItems.quantity,
        sizeLabel: productSizes.sizeLabel,
        priceModifier: productSizes.priceModifier,
        productName: products.name,
        productNameAr: products.nameAr,
        productBasePrice: products.basePrice,
      })
      .from(cartItems)
      .innerJoin(productSizes, eq(cartItems.sizeId, productSizes.id))
      .innerJoin(products, eq(productSizes.productId, products.id))
      .where(eq(cartItems.cartId, data.cartId));

    if (items.length === 0) {
      throw new Error("Cart is empty");
    }

    // 2. Calculate totals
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

    const shippingCost = subtotal >= 1000 ? 0 : 50; // Free shipping over 1000 EGP
    const tax = 0; // No tax for now
    const total = subtotal + shippingCost + tax;

    // 3. Create order with items in a single flow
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
        total: String(total),
        shippingAddressId: data.shippingAddressId ?? null,
        paymentMethod: data.paymentMethod ?? "cash_on_delivery",
        paymentStatus: "pending",
      })
      .returning();

    // 4. Insert order items with snapshots
    await db.insert(orderItems).values(
      orderItemEntries.map((item) => ({
        orderId: order.id,
        ...item,
      }))
    );

    // 5. Clear the cart
    await db.delete(cartItems).where(eq(cartItems.cartId, data.cartId));

    return {
      ...order,
      items: orderItemEntries,
    };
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
