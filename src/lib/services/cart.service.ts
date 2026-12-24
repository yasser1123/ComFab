import { db, type Executor } from "@/lib/db";
import { carts, cartItems, productSizes, products } from "@/lib/db/schema";
import { eq, and, sql } from "drizzle-orm";
import { minorToNumber, toMinor } from "@/lib/money";

// ─── Types ─────────────────────────────────────────────────────────────────────

export interface AddToCartInput {
  sizeId: string;
  quantity: number;
}

export interface CartItemWithProduct {
  id: string;
  sizeId: string;
  quantity: number;
  size: {
    id: string;
    sizeLabel: string;
    priceModifier: string;
    stockQuantity: number;
    product: {
      id: string;
      name: string;
      nameAr: string;
      slug: string;
      basePrice: string;
      images: string[];
    };
  };
}

// ─── Service ───────────────────────────────────────────────────────────────────

export const cartService = {
  /**
   * Get or create a cart for the current user/session.
   * - If userId is provided, looks for an existing user cart
   * - If sessionId is provided, looks for a session cart
   * - Creates a new cart if none exists
   */
  async getOrCreate(
    userId?: string,
    sessionId?: string,
    executor: Executor = db
  ): Promise<string> {
    // Existing cart, if there is one.
    const existingId = userId
      ? await this.findByUser(userId, executor)
      : sessionId
        ? await this.findBySession(sessionId, executor)
        : null;

    if (existingId) return existingId;

    // Create, tolerating a concurrent creator.
    //
    // This is still read-then-insert, so two simultaneous first-adds both
    // reach here. The partial unique indexes on carts(session_id) and
    // carts(user_id) mean one of them loses — onConflictDoNothing turns that
    // loss into an empty result rather than a thrown unique violation, and
    // the re-read below picks up the row the winner created.
    const [cart] = await executor
      .insert(carts)
      .values({
        userId: userId ?? null,
        sessionId: sessionId ?? null,
      })
      .onConflictDoNothing()
      .returning({ id: carts.id });

    if (cart) return cart.id;

    const settledId = userId
      ? await this.findByUser(userId, executor)
      : sessionId
        ? await this.findBySession(sessionId, executor)
        : null;

    if (!settledId) {
      // Neither inserted nor found: nothing sensible is left to return.
      throw new Error("Failed to resolve a cart");
    }

    return settledId;
  },

  /**
   * Get all items in a cart with product and size details.
   */
  async getItems(cartId: string): Promise<CartItemWithProduct[]> {
    const rows = await db
      .select({
        id: cartItems.id,
        sizeId: cartItems.sizeId,
        quantity: cartItems.quantity,
        sizeLabel: productSizes.sizeLabel,
        priceModifier: productSizes.priceModifier,
        stockQuantity: productSizes.stockQuantity,
        sizeDbId: productSizes.id,
        productId: products.id,
        productName: products.name,
        productNameAr: products.nameAr,
        productSlug: products.slug,
        productBasePrice: products.basePrice,
        productImages: products.images,
      })
      .from(cartItems)
      .innerJoin(productSizes, eq(cartItems.sizeId, productSizes.id))
      .innerJoin(products, eq(productSizes.productId, products.id))
      .where(eq(cartItems.cartId, cartId));

    return rows.map((r) => ({
      id: r.id,
      sizeId: r.sizeId,
      quantity: r.quantity,
      size: {
        id: r.sizeDbId,
        sizeLabel: r.sizeLabel,
        priceModifier: r.priceModifier,
        stockQuantity: r.stockQuantity,
        product: {
          id: r.productId,
          name: r.productName,
          nameAr: r.productNameAr,
          slug: r.productSlug,
          basePrice: r.productBasePrice,
          images: r.productImages as string[],
        },
      },
    }));
  },

  /**
   * Add an item to the cart, on top of what is already there.
   *
   * One statement, so two quick taps on "add" count as two. Reading first and
   * writing after let both taps read the same quantity, or both insert a line.
   */
  async addItem(cartId: string, data: AddToCartInput, executor: Executor = db) {
    const [item] = await executor
      .insert(cartItems)
      .values({
        cartId,
        sizeId: data.sizeId,
        quantity: data.quantity,
      })
      .onConflictDoUpdate({
        target: [cartItems.cartId, cartItems.sizeId],
        set: { quantity: sql`${cartItems.quantity} + excluded.quantity` },
      })
      .returning();

    return item;
  },

  /**
   * Find an existing cart for a session without creating one.
   *
   * Mutations must not create a cart as a side effect: a PATCH or DELETE
   * against a session that has no cart is a no-op, not a reason to allocate
   * a row.
   */
  async findBySession(
    sessionId: string,
    executor: Executor = db
  ): Promise<string | null> {
    const [cart] = await executor
      .select({ id: carts.id })
      .from(carts)
      .where(eq(carts.sessionId, sessionId))
      .limit(1);

    return cart?.id ?? null;
  },

  /**
   * Give a cart another session id. False when there is no cart under the old one.
   *
   * One statement, so of several requests that try at once exactly one gets true:
   * Postgres makes the others wait for it, and then the old id matches nothing.
   */
  async moveSession(from: string, to: string): Promise<boolean> {
    const moved = await db
      .update(carts)
      .set({ sessionId: to })
      .where(eq(carts.sessionId, from))
      .returning({ id: carts.id });

    return moved.length > 0;
  },

  /**
   * Find an existing cart owned by a user, without creating one.
   */
  async findByUser(
    userId: string,
    executor: Executor = db
  ): Promise<string | null> {
    const [cart] = await executor
      .select({ id: carts.id })
      .from(carts)
      .where(eq(carts.userId, userId))
      .limit(1);

    return cart?.id ?? null;
  },

  /**
   * Set the quantity of a line, addressed by (cart, size).
   *
   * Addressing by size within a known cart is what makes this safe: the caller
   * can only ever reach a line in their own cart, so there is no id to guess.
   */
  async setItemQuantity(cartId: string, sizeId: string, quantity: number) {
    if (quantity <= 0) {
      return this.removeItemBySize(cartId, sizeId);
    }

    const [updated] = await db
      .update(cartItems)
      .set({ quantity })
      .where(and(eq(cartItems.cartId, cartId), eq(cartItems.sizeId, sizeId)))
      .returning();

    return updated ?? null;
  },

  /**
   * Remove a line from a cart, addressed by (cart, size).
   */
  async removeItemBySize(cartId: string, sizeId: string) {
    const [deleted] = await db
      .delete(cartItems)
      .where(and(eq(cartItems.cartId, cartId), eq(cartItems.sizeId, sizeId)))
      .returning();

    return deleted ?? null;
  },

  /**
   * Clear all items from a cart.
   */
  async clear(cartId: string) {
    await db.delete(cartItems).where(eq(cartItems.cartId, cartId));
    return { success: true };
  },

  /**
   * Calculate the cart summary (subtotal, item count).
   */
  async getSummary(cartId: string) {
    const items = await this.getItems(cartId);

    // Integer minor units, converted once at the end. See src/lib/money.ts.
    let subtotalMinor = 0;
    let totalItems = 0;

    for (const item of items) {
      const unitPriceMinor =
        toMinor(item.size.product.basePrice) + toMinor(item.size.priceModifier);
      subtotalMinor += unitPriceMinor * item.quantity;
      totalItems += item.quantity;
    }

    return {
      subtotal: minorToNumber(subtotalMinor),
      totalItems,
      items,
    };
  },

  /**
   * Merge a guest (session) cart into a user cart after login.
   *
   * Every cart request after signing in tries this, and a page can send several
   * at once. The guest cart is locked first, so the first request moves the
   * items and the others find nothing left to move. Without the lock each one
   * added the same items again, and the shopper paid for two of everything.
   */
  async mergeCarts(sessionId: string, userId: string) {
    await db.transaction(async (tx) => {
      const [guestCart] = await tx
        .select({ id: carts.id })
        .from(carts)
        .where(eq(carts.sessionId, sessionId))
        .for("update");

      if (!guestCart) return;

      const guestItems = await tx
        .select({ sizeId: cartItems.sizeId, quantity: cartItems.quantity })
        .from(cartItems)
        .where(eq(cartItems.cartId, guestCart.id));

      if (guestItems.length > 0) {
        const userCartId = await this.getOrCreate(userId, undefined, tx);
        for (const item of guestItems) {
          await this.addItem(userCartId, item, tx);
        }
      }

      await tx.delete(carts).where(eq(carts.id, guestCart.id));
    });
  },
};
