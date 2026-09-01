import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { adminService } from "@/lib/services/admin.service";
import { logger } from "@/lib/logger";

/**
 * GET /api/admin/stats — Dashboard KPIs.
 * Admin only.
 */
export async function GET() {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const stats = await adminService.getDashboardStats();
    const recentOrders = await adminService.getRecentOrders(8);

    return NextResponse.json({ stats, recentOrders });
  } catch (error) {
    logger.error("GET /api/admin/stats error:", error);
    return NextResponse.json(
      { error: "Failed to fetch stats" },
      { status: 500 }
    );
  }
}
