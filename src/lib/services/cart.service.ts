import { db } from "@/lib/db";
import { carts, cartItems, productSizes, products } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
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
  async getOrCreate(userId?: string, sessionId?: string): Promise<string> {
    // Existing cart, if there is one.
    const existingId = userId
      ? await this.findByUser(userId)
      : sessionId
        ? await this.findBySession(sessionId)
        : null;

    if (existingId) return existingId;

    // Create, tolerating a concurrent creator.
    //
    // This is still read-then-insert, so two simultaneous first-adds both
    // reach here. The partial unique indexes on carts(session_id) and
    // carts(user_id) mean one of them loses — onConflictDoNothing turns that
    // loss into an empty result rather than a thrown unique violation, and
    // the re-read below picks up the row the winner created.
    const [cart] = await db
      .insert(carts)
      .values({
        userId: userId ?? null,
        sessionId: sessionId ?? null,
      })
      .onConflictDoNothing()
      .returning({ id: carts.id });

    if (cart) return cart.id;

    const settledId = userId
      ? await this.findByUser(userId)
      : sessionId
        ? await this.findBySession(sessionId)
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
   * Add an item to the cart (or update quantity if it already exists).
   */
  async addItem(cartId: string, data: AddToCartInput) {
    // Check if item already in cart
    const [existing] = await db
      .select()
      .from(cartItems)
      .where(and(eq(cartItems.cartId, cartId), eq(cartItems.sizeId, data.sizeId)))
      .limit(1);

    if (existing) {
      // Update quantity
      const [updated] = await db
        .update(cartItems)
        .set({ quantity: existing.quantity + data.quantity })
        .where(eq(cartItems.id, existing.id))
        .returning();
      return updated;
    }

    // Insert new item
    const [item] = await db
      .insert(cartItems)
      .values({
        cartId,
        sizeId: data.sizeId,
        quantity: data.quantity,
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
  async findBySession(sessionId: string): Promise<string | null> {
    const [cart] = await db
      .select({ id: carts.id })
      .from(carts)
      .where(eq(carts.sessionId, sessionId))
      .limit(1);

    return cart?.id ?? null;
  },

  /**
   * Find an existing cart owned by a user, without creating one.
   */
  async findByUser(userId: string): Promise<string | null> {
    const [cart] = await db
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
   * Update quantity of a specific cart item.
   */
  async updateItem(itemId: string, quantity: number) {
    if (quantity <= 0) {
      return this.removeItem(itemId);
    }

    const [updated] = await db
      .update(cartItems)
      .set({ quantity })
      .where(eq(cartItems.id, itemId))
      .returning();

    return updated ?? null;
  },

  /**
   * Remove a specific item from the cart.
   */
  async removeItem(itemId: string) {
    await db.delete(cartItems).where(eq(cartItems.id, itemId));
    return { success: true };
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
   */
  async mergeCarts(sessionId: string, userId: string) {
    // Find session cart
    const [sessionCart] = await db
      .select()
      .from(carts)
      .where(eq(carts.sessionId, sessionId))
      .limit(1);

    if (!sessionCart) return;

    // Get or create user cart
    const userCartId = await this.getOrCreate(userId);

    // Move items from session cart to user cart
    const sessionItems = await this.getItems(sessionCart.id);
    for (const item of sessionItems) {
      await this.addItem(userCartId, {
        sizeId: item.sizeId,
        quantity: item.quantity,
      });
    }

    // Delete session cart
    await db.delete(carts).where(eq(carts.id, sessionCart.id));
  },
};
