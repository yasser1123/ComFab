import { and, desc, eq, inArray, sql } from "drizzle-orm";
import { db, type Executor, type Transaction } from "@/lib/db";
import {
  cartItems,
  carts,
  orderItems,
  orders,
  productSizes,
  products,
} from "@/lib/db/schema";
import { fromMinor, minorToNumber, toMinor } from "@/lib/money";
import { canChangeStatus, type OrderStatus } from "@/lib/order-status";
import { calculateTotals } from "@/lib/pricing";
import { generateOrderNumber } from "@/lib/utils";
import { addressService, type NewAddress } from "./address.service";
import { doctorService } from "./doctor.service";
import {
  AddressNotFoundError,
  EmptyCartError,
  IdempotencyKeyTakenError,
  OutOfStockError,
  StatusChangeError,
  TotalChangedError,
} from "./order-errors";

// ─── Types ─────────────────────────────────────────────────────────────────────

type Order = typeof orders.$inferSelect;
type OrderItem = typeof orderItems.$inferSelect;

export type OrderWithItems = Order & { items: OrderItem[] };

export interface CreateOrderInput {
  userId: string;
  /** Null when this shopper has no cart at all. */
  cartId: string | null;
  /** A saved address, or a new one to store together with the order. */
  shippingAddressId?: string;
  shippingAddress?: NewAddress;
  paymentMethod?: string;
  customerName?: string;
  customerPhone?: string;
  /** One value per checkout attempt; makes a repeated submit a no-op. */
  idempotencyKey?: string;
  /** The total the shopper was shown. The order is refused if it is not this. */
  expectedTotal?: string;
}

export interface OrderChanges {
  status?: OrderStatus;
  paymentStatus?: Order["paymentStatus"];
  trackingNumber?: string | null;
}

// ─── Creating an order ─────────────────────────────────────────────────────────

/**
 * Write one order, inside a transaction the caller has opened.
 *
 * Everything here is kept or nothing is: if any step throws, or if the process
 * dies half-way, Postgres undoes the lot. That includes the stock, so a crash
 * can no longer leave units missing or an order without items.
 *
 * Locks are always taken in the same order, cart first and then stock rows by
 * id, so two orders can wait for each other but never deadlock.
 */
async function placeOrder(
  tx: Transaction,
  input: CreateOrderInput,
  cartId: string
): Promise<OrderWithItems & { replayed: boolean }> {
  // If this process stops talking to the database without closing the
  // connection, let go of the locks instead of blocking the shop. SET LOCAL
  // ends with the transaction, so it is safe behind a connection pooler.
  await tx.execute(sql`set local lock_timeout = '10s'`);
  await tx.execute(sql`set local idle_in_transaction_session_timeout = '15s'`);

  // 1. Lock the cart. Two submits of the same cart queue up here, and the second
  //    one finds what the first did. It also holds back "add to cart" until the
  //    order is done, so an item added in that moment stays in the cart.
  const [cart] = await tx
    .select({ id: carts.id })
    .from(carts)
    .where(eq(carts.id, cartId))
    .for("update");

  if (input.idempotencyKey) {
    // Again, now that we hold the lock: the first of two simultaneous submits
    // may have finished while this one was waiting for it.
    const previous = await findByIdempotencyKey(tx, input);
    if (previous) return { ...previous, replayed: true };
  }

  if (!cart) throw new EmptyCartError();

  const wanted = new Map<string, number>();
  const cartLines = await tx
    .select({ sizeId: cartItems.sizeId, quantity: cartItems.quantity })
    .from(cartItems)
    .where(eq(cartItems.cartId, cartId))
    .for("update");

  for (const line of cartLines) {
    wanted.set(line.sizeId, (wanted.get(line.sizeId) ?? 0) + line.quantity);
  }

  if (wanted.size === 0) throw new EmptyCartError();

  // 2. Lock the stock. Of twenty orders for the last unit, one gets past this
  //    line at a time, and each reads what the one before it left behind.
  const rows = await tx
    .select({
      sizeId: productSizes.id,
      sizeLabel: productSizes.sizeLabel,
      priceModifier: productSizes.priceModifier,
      stockQuantity: productSizes.stockQuantity,
      sizeIsActive: productSizes.isActive,
      productName: products.name,
      productNameAr: products.nameAr,
      productBasePrice: products.basePrice,
      productIsActive: products.isActive,
    })
    .from(productSizes)
    .innerJoin(products, eq(productSizes.productId, products.id))
    .where(inArray(productSizes.id, [...wanted.keys()]))
    .orderBy(productSizes.id)
    .for("update", { of: productSizes });

  const lines = rows.map((row) => ({
    ...row,
    name: row.productNameAr || row.productName,
    quantity: wanted.get(row.sizeId)!,
    available: row.sizeIsActive && row.productIsActive ? row.stockQuantity : 0,
    unitPriceMinor: toMinor(row.productBasePrice) + toMinor(row.priceModifier),
  }));

  const short = lines.filter((line) => line.quantity > line.available);
  if (short.length > 0) {
    throw new OutOfStockError(
      short.map((line) => ({
        sizeId: line.sizeId,
        requested: line.quantity,
        available: line.available,
        name: `${line.name} (${line.sizeLabel})`,
      }))
    );
  }

  // 3. Price it, from the prices in the database only.
  const pieces = lines.reduce((sum, line) => sum + line.quantity, 0);
  const { discountPercent, doctorProfileId } =
    await doctorService.getDiscountForUser(input.userId, pieces, tx);
  const totals = calculateTotals(lines, discountPercent);

  if (
    input.expectedTotal !== undefined &&
    toMinor(input.expectedTotal) !== totals.totalMinor
  ) {
    throw new TotalChangedError(totals.totalMinor);
  }

  // 4. Take the stock.
  for (const line of lines) {
    await tx
      .update(productSizes)
      .set({
        stockQuantity: sql`${productSizes.stockQuantity} - ${line.quantity}`,
      })
      .where(eq(productSizes.id, line.sizeId));
  }

  // 5. Write the order.
  const shippingAddressId = await resolveAddress(tx, input);

  const [order] = await tx
    .insert(orders)
    .values({
      userId: input.userId,
      orderNumber: generateOrderNumber(),
      status: "pending",
      subtotal: fromMinor(totals.subtotalMinor),
      shippingCost: fromMinor(totals.shippingMinor),
      tax: fromMinor(totals.taxMinor),
      discountTotal: fromMinor(totals.discountMinor),
      discountDoctorProfileId: doctorProfileId,
      total: fromMinor(totals.totalMinor),
      shippingAddressId,
      customerName: input.customerName ?? null,
      customerPhone: input.customerPhone ?? null,
      paymentMethod: input.paymentMethod ?? "cash_on_delivery",
      paymentStatus: "pending",
      idempotencyKey: input.idempotencyKey ?? null,
      stockReserved: true,
    })
    // An insert that fails would end the whole transaction. Skipping it instead
    // leaves us in charge of what happens next.
    .onConflictDoNothing({ target: orders.idempotencyKey })
    .returning();

  if (!order) throw new IdempotencyKeyTakenError();

  const items = await tx
    .insert(orderItems)
    .values(
      lines.map((line) => ({
        orderId: order.id,
        sizeId: line.sizeId,
        productNameSnapshot: line.name,
        sizeLabelSnapshot: line.sizeLabel,
        unitPriceSnapshot: fromMinor(line.unitPriceMinor),
        quantity: line.quantity,
      }))
    )
    .returning();

  // 6. Empty the cart, and count the discount towards the doctor's month.
  await tx.delete(cartItems).where(eq(cartItems.cartId, cartId));

  if (doctorProfileId && totals.discountMinor > 0) {
    await doctorService.incrementUsage(
      doctorProfileId,
      pieces,
      minorToNumber(totals.discountMinor),
      tx
    );
  }

  return { ...order, items, replayed: false };
}

/** Store a new address with the order, or check that a saved one is theirs. */
async function resolveAddress(tx: Transaction, input: CreateOrderInput) {
  if (input.shippingAddress) {
    const created = await addressService.create(
      input.userId,
      input.shippingAddress,
      tx
    );
    return created.id;
  }

  if (!input.shippingAddressId) return null;

  const owned = await addressService.getOwned(
    input.shippingAddressId,
    input.userId,
    tx
  );
  if (!owned) throw new AddressNotFoundError();

  return owned.id;
}

async function withItems(
  executor: Executor,
  order: Order | undefined
): Promise<OrderWithItems | null> {
  if (!order) return null;

  const items = await executor
    .select()
    .from(orderItems)
    .where(eq(orderItems.orderId, order.id));

  return { ...order, items };
}

/** The order an earlier submit with this key created, for the same customer. */
async function findByIdempotencyKey(
  executor: Executor,
  { idempotencyKey, userId }: Pick<CreateOrderInput, "idempotencyKey" | "userId">
) {
  if (!idempotencyKey) return null;

  const [order] = await executor
    .select()
    .from(orders)
    .where(
      and(eq(orders.idempotencyKey, idempotencyKey), eq(orders.userId, userId))
    )
    .limit(1);

  return withItems(executor, order);
}

// ─── Cancelling an order ───────────────────────────────────────────────────────

/** Undo what placing the order took. The caller holds the lock on the order. */
async function returnStock(tx: Transaction, order: Order) {
  // Orders placed before stock was tracked never took any, so there is nothing
  // to give back. Adding it anyway would invent units that do not exist.
  if (!order.stockReserved) return;

  const items = await tx
    .select({ sizeId: orderItems.sizeId, quantity: orderItems.quantity })
    .from(orderItems)
    .where(eq(orderItems.orderId, order.id));

  const sizeIds = items.flatMap((item) => (item.sizeId ? [item.sizeId] : []));

  if (sizeIds.length > 0) {
    // Same lock order as placeOrder.
    await tx
      .select({ id: productSizes.id })
      .from(productSizes)
      .where(inArray(productSizes.id, sizeIds))
      .orderBy(productSizes.id)
      .for("update");
  }

  for (const item of items) {
    if (!item.sizeId) continue;

    await tx
      .update(productSizes)
      .set({
        stockQuantity: sql`${productSizes.stockQuantity} + ${item.quantity}`,
      })
      .where(eq(productSizes.id, item.sizeId));
  }

  if (order.discountDoctorProfileId && toMinor(order.discountTotal) > 0) {
    await doctorService.decrementUsage(
      order.discountDoctorProfileId,
      items.reduce((sum, item) => sum + item.quantity, 0),
      order.discountTotal,
      order.createdAt,
      tx
    );
  }
}

// ─── Service ───────────────────────────────────────────────────────────────────

export const orderService = {
  /**
   * Create an order from the customer's cart.
   *
   * Returns the original order, marked `replayed`, when this checkout attempt
   * has already produced one.
   */
  async create(input: CreateOrderInput) {
    // Before looking at the cart: the order this key created has emptied it, so
    // a shopper retrying after a lost response would be told it is empty.
    const previous = await findByIdempotencyKey(db, input);
    if (previous) return { ...previous, replayed: true };

    const { cartId } = input;
    if (!cartId) throw new EmptyCartError();

    try {
      return await db.transaction((tx) => placeOrder(tx, input, cartId));
    } catch (error) {
      if (!(error instanceof IdempotencyKeyTakenError)) throw error;

      // The same key won the race from another cart of the same customer.
      const winner = await findByIdempotencyKey(db, input);
      if (!winner) throw error;
      return { ...winner, replayed: true };
    }
  },

  /** Get order by ID with its items. */
  async getById(id: string) {
    const [order] = await db.select().from(orders).where(eq(orders.id, id));
    return withItems(db, order);
  },

  /** Get order by order number (for confirmation page). */
  async getByOrderNumber(orderNumber: string) {
    const [order] = await db
      .select()
      .from(orders)
      .where(eq(orders.orderNumber, orderNumber));
    return withItems(db, order);
  },

  /** List all orders for a user, newest first. */
  async listByUser(userId: string): Promise<OrderWithItems[]> {
    const userOrders = await db
      .select()
      .from(orders)
      .where(eq(orders.userId, userId))
      .orderBy(desc(orders.createdAt));

    if (userOrders.length === 0) return [];

    // One query for every line across every order, then group in memory, rather
    // than one query per order.
    const items = await db
      .select()
      .from(orderItems)
      .where(
        inArray(
          orderItems.orderId,
          userOrders.map((order) => order.id)
        )
      );

    const itemsByOrder = new Map<string, OrderItem[]>();
    for (const item of items) {
      const bucket = itemsByOrder.get(item.orderId);
      if (bucket) bucket.push(item);
      else itemsByOrder.set(item.orderId, [item]);
    }

    return userOrders.map((order) => ({
      ...order,
      items: itemsByOrder.get(order.id) ?? [],
    }));
  },

  /**
   * Change an order (for admin): its status, payment status or tracking number.
   *
   * Returns null when there is no such order. Throws StatusChangeError when the
   * order may not move to that status. Cancelling returns the stock.
   */
  async update(id: string, changes: OrderChanges) {
    return db.transaction(async (tx) => {
      // Locked, so two admins cancelling the same order return its stock once.
      const [order] = await tx
        .select()
        .from(orders)
        .where(eq(orders.id, id))
        .for("update");

      if (!order) return null;

      const { status } = changes;
      const moves = status !== undefined && status !== order.status;
      const cancels = moves && status === "cancelled";

      if (moves && !canChangeStatus(order.status, status)) {
        throw new StatusChangeError(order.status, status);
      }

      if (cancels) await returnStock(tx, order);

      const [updated] = await tx
        .update(orders)
        .set({ ...changes, ...(cancels && { stockReserved: false }) })
        .where(eq(orders.id, id))
        .returning();

      return updated;
    });
  },
};
