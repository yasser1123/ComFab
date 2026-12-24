import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { doctorProfiles, doctorDiscountTiers } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { logger } from "@/lib/logger";

/**
 * GET /api/doctor/discount?quantity=N
 * Returns the discount % for a given quantity based on the doctor's assigned tier.
 * Works for any authenticated doctor (approved status checked inside).
 */
export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ discountPercent: 0, tierName: null });
    }

    // Get doctor profile — don't restrict by role check since session may not
    // have refreshed yet; instead check profile directly
    const [profile] = await db
      .select()
      .from(doctorProfiles)
      .where(eq(doctorProfiles.userId, session.user.id))
      .limit(1);

    if (!profile || profile.verificationStatus !== "approved" || !profile.discountTierId) {
      return NextResponse.json({ discountPercent: 0, tierName: null, status: profile?.verificationStatus || null });
    }

    const quantity = parseInt(req.nextUrl.searchParams.get("quantity") || "1");
    if (isNaN(quantity) || quantity < 1) {
      return NextResponse.json({ discountPercent: 0, tierName: null });
    }

    // Get the tier
    const [tier] = await db
      .select()
      .from(doctorDiscountTiers)
      .where(eq(doctorDiscountTiers.id, profile.discountTierId))
      .limit(1);

    if (!tier || !tier.isActive) {
      return NextResponse.json({ discountPercent: 0, tierName: null });
    }

    // Find matching bracket
    const brackets = tier.tiers as {
      minQuantity: number;
      maxQuantity: number | null;
      discountPercent: number;
    }[];

    let discountPercent = 0;
    for (const bracket of brackets) {
      if (
        quantity >= bracket.minQuantity &&
        (bracket.maxQuantity === null || quantity <= bracket.maxQuantity)
      ) {
        discountPercent = bracket.discountPercent;
        break;
      }
    }

    return NextResponse.json({
      discountPercent,
      tierName: tier.name,
      allBrackets: brackets,
      currentQuantity: quantity,
    });
  } catch (error) {
    logger.error("Failed to calculate discount:", error);
    return NextResponse.json({ discountPercent: 0, tierName: null });
  }
}
