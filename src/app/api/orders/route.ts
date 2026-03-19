import { NextRequest, NextResponse } from "next/server";
import { orderService } from "@/lib/services/order.service";
import { cartService } from "@/lib/services/cart.service";
import { auth } from "@/lib/auth";

/**
 * POST /api/orders — Create an order from the current cart.
 * Requires authentication.
 */
export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "يجب تسجيل الدخول لإتمام الطلب" },
        { status: 401 }
      );
    }

    const body = await req.json();
    const sessionId = req.cookies.get("cart-session")?.value;

    if (!sessionId) {
      return NextResponse.json(
        { error: "No active cart session" },
        { status: 400 }
      );
    }

    const {
      shippingAddressId,
      shippingAddress,
      paymentMethod = "cash_on_delivery",
      customerInfo,
    } = body;

    if (!customerInfo?.name || !customerInfo?.phone) {
      return NextResponse.json(
        { error: "Customer name and phone are required" },
        { status: 400 }
      );
    }

    // Find the cart
    const cartId = await cartService.getOrCreate(undefined, sessionId);
    const cartSummary = await cartService.getSummary(cartId);

    if (cartSummary.totalItems === 0) {
      return NextResponse.json(
        { error: "Cart is empty" },
        { status: 400 }
      );
    }

    // Create the order with authenticated user
    const order = await orderService.create({
      userId: session.user.id,
      cartId,
      shippingAddressId: shippingAddressId || shippingAddress?.id,
      paymentMethod,
    });

    return NextResponse.json({ order }, { status: 201 });
  } catch (error) {
    console.error("POST /api/orders error:", error);
    const message = error instanceof Error ? error.message : "Failed to create order";
    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}

/**
 * GET /api/orders?orderNumber=CF-xxx — Get order by order number.
 */
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const orderNumber = searchParams.get("orderNumber");

    if (orderNumber) {
      const order = await orderService.getByOrderNumber(orderNumber);
      if (!order) {
        return NextResponse.json(
          { error: "Order not found" },
          { status: 404 }
        );
      }
      return NextResponse.json({ order });
    }

    return NextResponse.json(
      { error: "orderNumber query parameter is required" },
      { status: 400 }
    );
  } catch (error) {
    console.error("GET /api/orders error:", error);
    return NextResponse.json(
      { error: "Failed to fetch order" },
      { status: 500 }
    );
  }
}
