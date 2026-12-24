import { NextResponse } from "next/server";
import { orderService, type OrderChanges } from "@/lib/services/order.service";
import { StatusChangeError } from "@/lib/services/order-errors";
import { logger } from "@/lib/logger";

/**
 * Apply an admin's change to an order and answer the request.
 *
 * The orders list and the order page have an endpoint each. They used to update
 * the row in two different ways, so a rule added to one was missing from the
 * other. Both come through here.
 */
export async function updateOrder(id: string, changes: OrderChanges) {
  try {
    const order = await orderService.update(id, changes);

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    return NextResponse.json({ order });
  } catch (error) {
    if (error instanceof StatusChangeError) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }

    logger.error("[admin] failed to update order", error, { orderId: id });
    return NextResponse.json(
      { error: "Failed to update order" },
      { status: 500 }
    );
  }
}
