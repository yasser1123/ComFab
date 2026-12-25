import { db, type Executor } from "@/lib/db";
import { addresses } from "@/lib/db/schema";
import { and, eq } from "drizzle-orm";

export interface NewAddress {
  label?: string;
  line1: string;
  line2?: string;
  city: string;
  state?: string;
  zip?: string;
  country?: string;
  isDefault?: boolean;
}

export const addressService = {
  /**
   * List all shipping addresses for a user.
   */
  async list(userId: string) {
    return db
      .select()
      .from(addresses)
      .where(eq(addresses.userId, userId))
      .orderBy(addresses.isDefault);
  },

  /**
   * Fetch one address only if it belongs to the given user.
   *
   * Returns null for both "no such address" and "someone else's address" so
   * callers cannot use the difference to probe for valid ids.
   */
  async getOwned(id: string, userId: string, executor: Executor = db) {
    const [address] = await executor
      .select()
      .from(addresses)
      .where(and(eq(addresses.id, id), eq(addresses.userId, userId)))
      .limit(1);

    return address ?? null;
  },

  /**
   * Create a new shipping address.
   * If isDefault is true, unset default on all other addresses first.
   */
  async create(userId: string, data: NewAddress, executor: Executor = db) {
    if (data.isDefault) {
      await executor
        .update(addresses)
        .set({ isDefault: false })
        .where(eq(addresses.userId, userId));
    }

    const [address] = await executor
      .insert(addresses)
      .values({
        userId,
        label: data.label ?? "home",
        line1: data.line1,
        line2: data.line2 ?? null,
        city: data.city,
        state: data.state ?? null,
        zip: data.zip ?? null,
        country: data.country ?? "Egypt",
        isDefault: data.isDefault ?? false,
      })
      .returning();

    return address;
  },

  /**
   * Update an address (with ownership check).
   */
  async update(
    id: string,
    userId: string,
    data: {
      label?: string;
      line1?: string;
      line2?: string | null;
      city?: string;
      state?: string | null;
      zip?: string | null;
      country?: string;
      isDefault?: boolean;
    }
  ) {
    return db.transaction(async (tx) => {
      // If setting as default, unset others first
      if (data.isDefault) {
        await tx
          .update(addresses)
          .set({ isDefault: false })
          .where(eq(addresses.userId, userId));
      }

      const [updated] = await tx
        .update(addresses)
        .set(data)
        .where(and(eq(addresses.id, id), eq(addresses.userId, userId)))
        .returning();

      return updated ?? null;
    });
  },

  /**
   * Delete an address (with ownership check).
   */
  async delete(id: string, userId: string) {
    const [deleted] = await db
      .delete(addresses)
      .where(and(eq(addresses.id, id), eq(addresses.userId, userId)))
      .returning();

    return deleted ?? null;
  },

  /**
   * Set an address as the default.
   */
  async setDefault(id: string, userId: string) {
    return db.transaction(async (tx) => {
      // Unset all
      await tx
        .update(addresses)
        .set({ isDefault: false })
        .where(eq(addresses.userId, userId));

      // Set the target
      const [updated] = await tx
        .update(addresses)
        .set({ isDefault: true })
        .where(and(eq(addresses.id, id), eq(addresses.userId, userId)))
        .returning();

      return updated ?? null;
    });
  },
};
