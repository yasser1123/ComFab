import { db, type Executor } from "@/lib/db";
import {
  doctorProfiles,
  doctorDiscountTiers,
  doctorMonthlyUsage,
  users,
} from "@/lib/db/schema";
import { eq, desc, and, sql } from "drizzle-orm";

export const doctorService = {
  /**
   * Submit a doctor application. Creates profile and upgrades user role.
   */
  async submitApplication(
    userId: string,
    data: {
      medicalLicenseNumber: string;
      specialization: string;
      hospitalOrClinic?: string;
      yearsOfExperience?: number;
      medicalIdUrl: string;
      licenseDocumentUrl?: string;
      additionalDocumentUrl?: string;
    }
  ) {
    // Check if user already has a doctor profile
    const [existing] = await db
      .select()
      .from(doctorProfiles)
      .where(eq(doctorProfiles.userId, userId))
      .limit(1);

    if (existing) {
      throw new Error("Doctor application already submitted");
    }

    // Get default discount tier
    const [defaultTier] = await db
      .select()
      .from(doctorDiscountTiers)
      .where(eq(doctorDiscountTiers.isDefault, true))
      .limit(1);

    // Normalise before storing so the unique index cannot be sidestepped by
    // casing or surrounding whitespace.
    const licenseNumber = data.medicalLicenseNumber.trim().toUpperCase();

    const [licenseTaken] = await db
      .select({ id: doctorProfiles.id })
      .from(doctorProfiles)
      .where(eq(doctorProfiles.medicalLicenseNumber, licenseNumber))
      .limit(1);

    if (licenseTaken) {
      throw new Error("License number already registered");
    }

    return db.transaction(async (tx) => {
      // Create doctor profile
      const [profile] = await tx
        .insert(doctorProfiles)
        .values({
          userId,
          medicalLicenseNumber: licenseNumber,
          specialization: data.specialization,
          hospitalOrClinic: data.hospitalOrClinic || null,
          yearsOfExperience: data.yearsOfExperience ?? null,
          medicalIdUrl: data.medicalIdUrl,
          licenseDocumentUrl: data.licenseDocumentUrl || null,
          additionalDocumentUrl: data.additionalDocumentUrl || null,
          verificationStatus: "pending",
          discountTierId: defaultTier?.id ?? null,
        })
        .returning();

      // Upgrade user role to "doctor"
      await tx
        .update(users)
        .set({ role: "doctor" })
        .where(eq(users.id, userId));

      return profile;
    });
  },

  /**
   * Get a doctor's profile by user ID.
   */
  async getProfile(userId: string) {
    const [profile] = await db
      .select()
      .from(doctorProfiles)
      .where(eq(doctorProfiles.userId, userId))
      .limit(1);

    if (!profile) return null;

    // Get discount tier if assigned
    let discountTier = null;
    if (profile.discountTierId) {
      const [tier] = await db
        .select()
        .from(doctorDiscountTiers)
        .where(eq(doctorDiscountTiers.id, profile.discountTierId))
        .limit(1);
      discountTier = tier || null;
    }

    // Get user info
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    return { ...profile, user, discountTier };
  },

  /**
   * List all doctor applications with optional status filter.
   */
  async listApplications(status?: string) {
    let query = db
      .select({
        profile: doctorProfiles,
        userName: sql<string>`CONCAT(${users.firstName}, ' ', ${users.lastName})`,
        userEmail: users.email,
        userImage: users.image,
      })
      .from(doctorProfiles)
      .innerJoin(users, eq(doctorProfiles.userId, users.id))
      .orderBy(desc(doctorProfiles.createdAt));

    if (status && status !== "all") {
      query = query.where(
        eq(
          doctorProfiles.verificationStatus,
          status as "pending" | "under_review" | "approved" | "rejected"
        )
      ) as typeof query;
    }

    return query;
  },

  /**
   * Review a doctor application (approve/reject).
   */
  async reviewApplication(
    profileId: string,
    data: {
      verificationStatus: "approved" | "rejected" | "under_review";
      verificationNotes?: string;
      discountTierId?: string | null;
      monthlyQuota?: number;
    },
    reviewerId: string
  ) {
    const updateData: Record<string, unknown> = {
      verificationStatus: data.verificationStatus,
      verificationNotes: data.verificationNotes || null,
      reviewedBy: reviewerId,
      reviewedAt: new Date(),
    };

    if (data.discountTierId !== undefined) {
      updateData.discountTierId = data.discountTierId;
    }
    if (data.monthlyQuota !== undefined) {
      updateData.monthlyQuota = data.monthlyQuota;
    }

    const [updated] = await db
      .update(doctorProfiles)
      .set(updateData)
      .where(eq(doctorProfiles.id, profileId))
      .returning();

    return updated;
  },

  /**
   * The wholesale discount a customer gets on an order of this many pieces.
   *
   * Zero unless an admin approved their application. The cart, the checkout page
   * and the order all ask here, so what is shown is what is applied.
   */
  async getDiscountForUser(
    userId: string,
    quantity: number,
    executor: Executor = db
  ): Promise<{
    discountPercent: number;
    tierName: string | null;
    doctorProfileId: string | null;
  }> {
    const none = { discountPercent: 0, tierName: null, doctorProfileId: null };

    const [profile] = await executor
      .select()
      .from(doctorProfiles)
      .where(eq(doctorProfiles.userId, userId))
      .limit(1);

    if (!profile || profile.verificationStatus !== "approved") return none;
    if (!profile.discountTierId) {
      return { ...none, doctorProfileId: profile.id };
    }

    const [tier] = await executor
      .select()
      .from(doctorDiscountTiers)
      .where(eq(doctorDiscountTiers.id, profile.discountTierId))
      .limit(1);

    if (!tier || !tier.isActive) {
      return { ...none, doctorProfileId: profile.id };
    }

    // Find the matching bracket
    const brackets = tier.tiers as {
      minQuantity: number;
      maxQuantity: number | null;
      discountPercent: number;
    }[];

    // Take the best matching bracket rather than the first.
    //
    // Brackets live in a jsonb blob, so historically nothing stopped an admin
    // saving overlapping ranges, and `break` on first match made the discount
    // depend on array order — the same doctor could get a different rate after
    // an unrelated edit reordered the array. Tiers saved through
    // discountTierSchema can no longer overlap, but tiers already in the
    // database predate that, so resolve deterministically here too.
    const discountPercent = brackets
      .filter(
        (bracket) =>
          quantity >= bracket.minQuantity &&
          (bracket.maxQuantity === null || quantity <= bracket.maxQuantity)
      )
      .reduce((best, bracket) => Math.max(best, bracket.discountPercent), 0);

    return {
      discountPercent,
      tierName: tier.name,
      doctorProfileId: profile.id,
    };
  },

  /**
   * Get monthly usage for a doctor profile.
   */
  async getMonthlyUsage(doctorProfileId: string, month: number, year: number) {
    const [usage] = await db
      .select()
      .from(doctorMonthlyUsage)
      .where(
        and(
          eq(doctorMonthlyUsage.doctorProfileId, doctorProfileId),
          eq(doctorMonthlyUsage.month, month),
          eq(doctorMonthlyUsage.year, year)
        )
      )
      .limit(1);

    return usage || { piecesOrdered: 0, discountTotal: "0" };
  },

  /**
   * Increment monthly usage after an order.
   */
  async incrementUsage(
    doctorProfileId: string,
    pieces: number,
    discountAmount: number,
    executor: Executor = db
  ) {
    const now = new Date();
    const month = now.getMonth() + 1;
    const year = now.getFullYear();

    // Single atomic upsert.
    //
    // This was a read followed by a write. Two orders from the same doctor in
    // the same month could both read the same row and both write back
    // `existing + theirs`, losing one increment — or both find no row and race
    // on the insert, where one violates the unique index and throws. The
    // uniqueIndex on (doctorProfileId, month, year) exists precisely to make
    // this safe; it just was not being used.
    //
    // The increments are expressed in SQL so the current value is read and
    // written inside the same statement, which is what makes concurrent
    // orders additive rather than last-write-wins.
    await executor
      .insert(doctorMonthlyUsage)
      .values({
        doctorProfileId,
        month,
        year,
        piecesOrdered: pieces,
        discountTotal: String(discountAmount),
      })
      .onConflictDoUpdate({
        target: [
          doctorMonthlyUsage.doctorProfileId,
          doctorMonthlyUsage.month,
          doctorMonthlyUsage.year,
        ],
        set: {
          piecesOrdered: sql`${doctorMonthlyUsage.piecesOrdered} + ${pieces}`,
          discountTotal: sql`COALESCE(${doctorMonthlyUsage.discountTotal}, 0) + ${String(discountAmount)}::numeric`,
        },
      });
  },

  /**
   * Take a cancelled order back out of the month it was counted in.
   *
   * Never below zero: a month that was corrected by hand must not go negative
   * because an old order in it is cancelled later.
   */
  async decrementUsage(
    doctorProfileId: string,
    pieces: number,
    discountTotal: string,
    orderedAt: Date,
    executor: Executor = db
  ) {
    await executor
      .update(doctorMonthlyUsage)
      .set({
        piecesOrdered: sql`GREATEST(${doctorMonthlyUsage.piecesOrdered} - ${pieces}, 0)`,
        discountTotal: sql`GREATEST(COALESCE(${doctorMonthlyUsage.discountTotal}, 0) - ${discountTotal}::numeric, 0)`,
      })
      .where(
        and(
          eq(doctorMonthlyUsage.doctorProfileId, doctorProfileId),
          eq(doctorMonthlyUsage.month, orderedAt.getMonth() + 1),
          eq(doctorMonthlyUsage.year, orderedAt.getFullYear())
        )
      );
  },
};
