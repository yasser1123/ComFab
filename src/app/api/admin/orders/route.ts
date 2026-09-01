import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { adminService } from "@/lib/services/admin.service";
import { orderService } from "@/lib/services/order.service";
import { adminOrderUpdateByIdSchema } from "@/lib/validators";
import { logger } from "@/lib/logger";

/**
 * GET /api/admin/orders — List all orders (admin).
 */
export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const status = req.nextUrl.searchParams.get("status") || undefined;
    const orders = await adminService.getAllOrders(status);
    return NextResponse.json({ orders });
  } catch (error) {
    logger.error("GET /api/admin/orders error:", error);
    return NextResponse.json(
      { error: "Failed to fetch orders" },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/admin/orders — Update order status.
 * Body: { orderId, status, trackingNumber? }
 */
export async function PUT(req: NextRequest) {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const parsed = adminOrderUpdateByIdSchema.safeParse(await req.json());

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { orderId, status, trackingNumber } = parsed.data;

    if (!status) {
      return NextResponse.json(
        { error: "status is required on this endpoint" },
        { status: 400 }
      );
    }

    const updated = await orderService.updateStatus(
      orderId,
      status,
      trackingNumber ?? undefined
    );

    if (!updated) {
      return NextResponse.json(
        { error: "Order not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ order: updated });
  } catch (error) {
    logger.error("PUT /api/admin/orders error:", error);
    return NextResponse.json(
      { error: "Failed to update order" },
      { status: 500 }
    );
  }
}
