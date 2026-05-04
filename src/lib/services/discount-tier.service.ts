import { db } from "@/lib/db";
import { doctorDiscountTiers, doctorProfiles } from "@/lib/db/schema";
import { eq, count } from "drizzle-orm";

export const discountTierService = {
  /**
   * List all discount tiers.
   */
  async list() {
    return db
      .select()
      .from(doctorDiscountTiers)
      .orderBy(doctorDiscountTiers.name);
  },

  /**
   * Create a new discount tier.
   */
  async create(data: {
    name: string;
    description?: string;
    tiers: { minQuantity: number; maxQuantity: number | null; discountPercent: number }[];
    isDefault?: boolean;
    isActive?: boolean;
  }) {
    // If this is set as default, unset others
    if (data.isDefault) {
      await db
        .update(doctorDiscountTiers)
        .set({ isDefault: false })
        .where(eq(doctorDiscountTiers.isDefault, true));
    }

    const [tier] = await db
      .insert(doctorDiscountTiers)
      .values({
        name: data.name,
        description: data.description || null,
        tiers: data.tiers,
        isDefault: data.isDefault ?? false,
        isActive: data.isActive ?? true,
      })
      .returning();

    return tier;
  },

  /**
   * Update an existing discount tier.
   */
  async update(
    id: string,
    data: {
      name?: string;
      description?: string;
      tiers?: { minQuantity: number; maxQuantity: number | null; discountPercent: number }[];
      isDefault?: boolean;
      isActive?: boolean;
    }
  ) {
    // If setting as default, unset others
    if (data.isDefault) {
      await db
        .update(doctorDiscountTiers)
        .set({ isDefault: false })
        .where(eq(doctorDiscountTiers.isDefault, true));
    }

    const updateData: Record<string, unknown> = {};
    if (data.name !== undefined) updateData.name = data.name;
    if (data.description !== undefined) updateData.description = data.description;
    if (data.tiers !== undefined) updateData.tiers = data.tiers;
    if (data.isDefault !== undefined) updateData.isDefault = data.isDefault;
    if (data.isActive !== undefined) updateData.isActive = data.isActive;

    const [updated] = await db
      .update(doctorDiscountTiers)
      .set(updateData)
      .where(eq(doctorDiscountTiers.id, id))
      .returning();

    return updated;
  },

  /**
   * Delete a discount tier (only if not assigned to any doctor).
   */
  async delete(id: string) {
    // Check if any doctors are using this tier
    const [usage] = await db
      .select({ count: count() })
      .from(doctorProfiles)
      .where(eq(doctorProfiles.discountTierId, id));

    if (usage.count > 0) {
      throw new Error(
        `Cannot delete tier: ${usage.count} doctor(s) are currently assigned to it`
      );
    }

    await db
      .delete(doctorDiscountTiers)
      .where(eq(doctorDiscountTiers.id, id));
  },

  /**
   * Get the default discount tier.
   */
  async getDefault() {
    const [tier] = await db
      .select()
      .from(doctorDiscountTiers)
      .where(eq(doctorDiscountTiers.isDefault, true))
      .limit(1);

    return tier || null;
  },
};
