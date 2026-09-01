import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { doctorProfiles, users, doctorDiscountTiers } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { doctorService } from "@/lib/services/doctor.service";
import { doctorReviewSchema } from "@/lib/validators";
import { logger } from "@/lib/logger";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (session?.user?.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const [profile] = await db
      .select()
      .from(doctorProfiles)
      .where(eq(doctorProfiles.id, id))
      .limit(1);

    if (!profile) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }

    // Get user info
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.id, profile.userId))
      .limit(1);

    // Get discount tier
    let discountTier = null;
    if (profile.discountTierId) {
      const [tier] = await db
        .select()
        .from(doctorDiscountTiers)
        .where(eq(doctorDiscountTiers.id, profile.discountTierId))
        .limit(1);
      discountTier = tier || null;
    }

    // Get reviewer info
    let reviewer = null;
    if (profile.reviewedBy) {
      const [rev] = await db
        .select({
          id: users.id,
          name: users.firstName,
          email: users.email,
        })
        .from(users)
        .where(eq(users.id, profile.reviewedBy))
        .limit(1);
      reviewer = rev || null;
    }

    return NextResponse.json({
      profile,
      user,
      discountTier,
      reviewer,
    });
  } catch (error) {
    logger.error("Failed to fetch doctor application:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (session?.user?.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = await req.json();
    const parsed = doctorReviewSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const updated = await doctorService.reviewApplication(
      id,
      parsed.data,
      session.user.id
    );

    if (!updated) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, profile: updated });
  } catch (error) {
    logger.error("Failed to review doctor application:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
