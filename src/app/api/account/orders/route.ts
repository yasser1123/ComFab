import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { orderService } from "@/lib/services/order.service";
import { logger } from "@/lib/logger";

/**
 * GET /api/account/orders — List authenticated user's orders.
 */
export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const orders = await orderService.listByUser(session.user.id);
    return NextResponse.json({ orders });
  } catch (error) {
    logger.error("GET /api/account/orders error:", error);
    return NextResponse.json(
      { error: "Failed to fetch orders" },
      { status: 500 }
    );
  }
}
