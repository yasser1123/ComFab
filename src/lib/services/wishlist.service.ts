import { db } from "@/lib/db";
import { wishlists, products, productSizes } from "@/lib/db/schema";
import { eq, and, count } from "drizzle-orm";

export const wishlistService = {
  /**
   * List user's wishlist items with product details.
   */
  async list(userId: string) {
    const items = await db
      .select({
        id: wishlists.id,
        productId: wishlists.productId,
        createdAt: wishlists.createdAt,
        product: {
          id: products.id,
          name: products.name,
          nameAr: products.nameAr,
          slug: products.slug,
          basePrice: products.basePrice,
          images: products.images,
          shortDescription: products.shortDescription,
          shortDescriptionAr: products.shortDescriptionAr,
        },
      })
      .from(wishlists)
      .innerJoin(products, eq(wishlists.productId, products.id))
      .where(eq(wishlists.userId, userId))
      .orderBy(wishlists.createdAt);

    return items;
  },

  /**
   * Add a product to the wishlist. Silently ignores if already exists.
   */
  async add(userId: string, productId: string) {
    try {
      const [item] = await db
        .insert(wishlists)
        .values({ userId, productId })
        .onConflictDoNothing()
        .returning();

      return item ?? null;
    } catch {
      // Unique constraint violation — already in wishlist
      return null;
    }
  },

  /**
   * Remove a product from the wishlist.
   */
  async remove(userId: string, productId: string) {
    const [deleted] = await db
      .delete(wishlists)
      .where(
        and(eq(wishlists.userId, userId), eq(wishlists.productId, productId))
      )
      .returning();

    return deleted ?? null;
  },

  /**
   * Check if a product is in the user's wishlist.
   */
  async check(userId: string, productId: string) {
    const [item] = await db
      .select({ id: wishlists.id })
      .from(wishlists)
      .where(
        and(eq(wishlists.userId, userId), eq(wishlists.productId, productId))
      )
      .limit(1);

    return !!item;
  },

  /**
   * Count items in the user's wishlist.
   */
  async count(userId: string) {
    const [result] = await db
      .select({ value: count() })
      .from(wishlists)
      .where(eq(wishlists.userId, userId));

    return result?.value ?? 0;
  },
};
