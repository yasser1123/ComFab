import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { doctorService } from "@/lib/services/doctor.service";
import { logger } from "@/lib/logger";

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (session?.user?.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const status = req.nextUrl.searchParams.get("status") || "all";
    const applications = await doctorService.listApplications(status);

    return NextResponse.json({ applications });
  } catch (error) {
    logger.error("Failed to list doctor applications:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
