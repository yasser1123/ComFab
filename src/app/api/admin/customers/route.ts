import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { adminService } from "@/lib/services/admin.service";
import { logger } from "@/lib/logger";

/**
 * GET /api/admin/customers — List all customers (admin).
 */
export async function GET() {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const customers = await adminService.getAllCustomers();
    return NextResponse.json({ customers });
  } catch (error) {
    logger.error("GET /api/admin/customers error:", error);
    return NextResponse.json(
      { error: "Failed to fetch customers" },
      { status: 500 }
    );
  }
}
