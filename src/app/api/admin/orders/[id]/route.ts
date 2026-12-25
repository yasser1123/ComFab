import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { updateOrder } from "@/lib/admin-orders";
import { adminOrderUpdateSchema } from "@/lib/validators";
import { db } from "@/lib/db";
import { orders, orderItems, users, addresses } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { deliveryName, deliveryPhone } from "@/lib/services/admin.service";
import { logger } from "@/lib/logger";

/**
 * GET /api/admin/orders/[id] — Get single order with items and address.
 */
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;

  try {
    const [order] = await db
      .select({
        id: orders.id,
        orderNumber: orders.orderNumber,
        status: orders.status,
        subtotal: orders.subtotal,
        shippingCost: orders.shippingCost,
        tax: orders.tax,
        discountTotal: orders.discountTotal,
        total: orders.total,
        paymentMethod: orders.paymentMethod,
        paymentStatus: orders.paymentStatus,
        trackingNumber: orders.trackingNumber,
        createdAt: orders.createdAt,
        updatedAt: orders.updatedAt,
        // Who to call about this delivery: what was typed at checkout, and the
        // account only for orders from before that was stored.
        customerName: deliveryName,
        customerPhone: deliveryPhone,
        customerEmail: users.email,
        // Address
        addressLine1: addresses.line1,
        addressLine2: addresses.line2,
        addressCity: addresses.city,
        addressState: addresses.state,
        addressZip: addresses.zip,
        addressCountry: addresses.country,
      })
      .from(orders)
      .leftJoin(users, eq(orders.userId, users.id))
      .leftJoin(addresses, eq(orders.shippingAddressId, addresses.id))
      .where(eq(orders.id, id))
      .limit(1);

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    const items = await db
      .select()
      .from(orderItems)
      .where(eq(orderItems.orderId, id));

    return NextResponse.json({ order: { ...order, items } });
  } catch (error) {
    logger.error("GET /api/admin/orders/[id] error:", error);
    return NextResponse.json({ error: "Failed to fetch order" }, { status: 500 });
  }
}

/**
 * PATCH /api/admin/orders/[id] — Update status, paymentStatus, or trackingNumber.
 * Body: { status?, paymentStatus?, trackingNumber? }
 */
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const parsed = adminOrderUpdateSchema.safeParse(
    await req.json().catch(() => null)
  );

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  return updateOrder(id, parsed.data);
}
