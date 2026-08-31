import { NextRequest, NextResponse } from "next/server";
import { orderService, OutOfStockError } from "@/lib/services/order.service";
import { cartService } from "@/lib/services/cart.service";
import { auth } from "@/lib/auth";
import { requireUser, requireOwnership } from "@/lib/authz";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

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

    // Verify user is active (not blocked)
    const [dbUser] = await db
      .select({ isActive: users.isActive })
      .from(users)
      .where(eq(users.id, session.user.id))
      .limit(1);

    if (dbUser && !dbUser.isActive) {
      return NextResponse.json(
        { error: "هذا الحساب معطل. يرجى التواصل مع الدعم الفني." },
        { status: 403 }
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

    if (error instanceof OutOfStockError) {
      return NextResponse.json(
        {
          error: "بعض المنتجات لم تعد متاحة بالكمية المطلوبة",
          lines: error.lines,
        },
        { status: 409 }
      );
    }

    if (error instanceof Error && error.message === "Cart is empty") {
      return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
    }

    // Do not echo internal error messages back to the caller.
    return NextResponse.json(
      { error: "Failed to create order" },
      { status: 500 }
    );
  }
}

/**
 * GET /api/orders?orderNumber=CF-xxx — look up one order.
 *
 * Requires a session. A customer may only read their own orders; admins may
 * read any. An order belonging to someone else returns the same 404 as one
 * that does not exist, so the endpoint cannot be used to probe for valid
 * order numbers.
 */
export async function GET(req: NextRequest) {
  const gate = await requireUser();
  if (!gate.ok) return gate.response;

  try {
    const { searchParams } = new URL(req.url);
    const orderNumber = searchParams.get("orderNumber");

    if (!orderNumber) {
      return NextResponse.json(
        { error: "orderNumber query parameter is required" },
        { status: 400 }
      );
    }

    const order = await orderService.getByOrderNumber(orderNumber);

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    if (gate.user.role !== "admin") {
      const owned = requireOwnership(gate.user, order.userId, "Order not found");
      if (!owned.ok) return owned.response;
    }

    return NextResponse.json({ order });
  } catch (error) {
    console.error("GET /api/orders error:", error);
    return NextResponse.json(
      { error: "Failed to fetch order" },
      { status: 500 }
    );
  }
}
