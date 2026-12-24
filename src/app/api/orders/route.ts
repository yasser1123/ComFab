import { NextRequest, NextResponse } from "next/server";
import { orderService, OutOfStockError } from "@/lib/services/order.service";
import { cartService } from "@/lib/services/cart.service";
import { addressService } from "@/lib/services/address.service";
import { getCartContext } from "@/lib/cart-context";
import { createOrderSchema } from "@/lib/validators";
import { requireUser, requireOwnership } from "@/lib/authz";
import { enforceRateLimit } from "@/lib/rate-limit";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { logger } from "@/lib/logger";

/**
 * POST /api/orders — Create an order from the current cart.
 *
 * Requires authentication. Persists the delivery address and the contact
 * details captured at checkout: this is a cash-on-delivery shop, so an order
 * without an address and a phone number is undeliverable.
 */
export async function POST(req: NextRequest) {
  // Order creation reserves stock and writes several rows; the idempotency key
  // stops honest double-submits, this stops deliberate flooding.
  const limited = enforceRateLimit(req, "orders:create", 10, 60_000);
  if (limited) return limited;

  const gate = await requireUser();
  if (!gate.ok) return gate.response;

  try {
    // Blocked accounts keep a valid JWT for up to 5 minutes (see the jwt
    // callback in src/lib/auth.ts), so re-check against the database here.
    const [dbUser] = await db
      .select({ isActive: users.isActive })
      .from(users)
      .where(eq(users.id, gate.user.id))
      .limit(1);

    if (dbUser && !dbUser.isActive) {
      return NextResponse.json(
        { error: "هذا الحساب معطل. يرجى التواصل مع الدعم الفني." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const parsed = createOrderSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Validation failed",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { customerInfo, shippingAddress, paymentMethod } = parsed.data;

    // Resolve the delivery address to a row that exists and belongs to this
    // user. A newly typed address is persisted here; it was previously read as
    // `shippingAddress?.id`, which is always undefined for a new address, so
    // the order was saved with no address at all.
    let shippingAddressId: string;

    if (shippingAddress) {
      const created = await addressService.create(gate.user.id, shippingAddress);
      shippingAddressId = created.id;
    } else {
      const owned = await addressService.getOwned(
        parsed.data.shippingAddressId!,
        gate.user.id
      );

      if (!owned) {
        return NextResponse.json(
          { error: "Shipping address not found" },
          { status: 404 }
        );
      }

      shippingAddressId = owned.id;
    }

    // Same ownership rules as the cart routes: the buyer's own cart, resolved
    // by user id now that they are authenticated. This also folds in a guest
    // cart if they added items before signing in.
    const { cartId } = await getCartContext(req);

    if (!cartId) {
      return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
    }

    const cartSummary = await cartService.getSummary(cartId);

    if (cartSummary.totalItems === 0) {
      return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
    }

    // One key per checkout attempt, supplied by the client. A repeated submit
    // returns the original order instead of creating a second one.
    const idempotencyKey =
      req.headers.get("Idempotency-Key")?.slice(0, 100) || undefined;

    const order = await orderService.create({
      userId: gate.user.id,
      cartId,
      shippingAddressId,
      paymentMethod,
      customerName: customerInfo.name,
      customerPhone: customerInfo.phone,
      idempotencyKey,
    });

    return NextResponse.json({ order }, { status: 201 });
  } catch (error) {
    logger.error("POST /api/orders error:", error);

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
  // Order numbers embed a base36 timestamp and only four random characters,
  // so lookups are the enumeration surface even now that auth is required.
  const limited = enforceRateLimit(req, "orders:lookup", 30, 60_000);
  if (limited) return limited;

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
    logger.error("GET /api/orders error:", error);
    return NextResponse.json(
      { error: "Failed to fetch order" },
      { status: 500 }
    );
  }
}
