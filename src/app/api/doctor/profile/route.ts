import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { doctorService } from "@/lib/services/doctor.service";
import { logger } from "@/lib/logger";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const profile = await doctorService.getProfile(session.user.id);
    if (!profile) {
      return NextResponse.json({ error: "No doctor profile found" }, { status: 404 });
    }

    // Get current monthly usage
    const now = new Date();
    const usage = await doctorService.getMonthlyUsage(
      profile.id,
      now.getMonth() + 1,
      now.getFullYear()
    );

    return NextResponse.json({
      profile,
      discountTier: profile.discountTier,
      monthlyUsage: usage,
    });
  } catch (error) {
    logger.error("Failed to fetch doctor profile:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
