import { NextRequest, NextResponse } from "next/server";
import { orderService } from "@/lib/services/order.service";
import {
  AddressNotFoundError,
  EmptyCartError,
  IdempotencyKeyTakenError,
  OutOfStockError,
  TotalChangedError,
} from "@/lib/services/order-errors";
import { getCartContext } from "@/lib/cart-context";
import { createOrderSchema } from "@/lib/validators";
import { requireUser, requireOwnership } from "@/lib/authz";
import { enforceRateLimit } from "@/lib/rate-limit";
import { db } from "@/lib/db";
import { isLockTimeout } from "@/lib/db/errors";
import { users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { fromMinor } from "@/lib/money";
import { logger } from "@/lib/logger";

/**
 * Turn a refused order into an answer the checkout page can act on.
 *
 * `error` is shown to the shopper as it is, so it is in Arabic. `code` is for
 * the page. Returns null for anything unexpected.
 */
function refusal(error: unknown): NextResponse | null {
  if (error instanceof OutOfStockError) {
    return NextResponse.json(
      {
        code: "OUT_OF_STOCK",
        error: "بعض المنتجات لم تعد متاحة بالكمية المطلوبة",
        lines: error.lines,
      },
      { status: 409 }
    );
  }

  if (error instanceof TotalChangedError) {
    return NextResponse.json(
      {
        code: "TOTAL_CHANGED",
        error: "تغيّر إجمالي الطلب. راجع السلة والإجمالي ثم أكّد مرة أخرى",
        total: fromMinor(error.totalMinor),
      },
      { status: 409 }
    );
  }

  if (error instanceof EmptyCartError) {
    return NextResponse.json(
      { code: "EMPTY_CART", error: "سلة التسوق فارغة" },
      { status: 400 }
    );
  }

  if (error instanceof AddressNotFoundError) {
    return NextResponse.json(
      { code: "ADDRESS_NOT_FOUND", error: "عنوان الشحن غير موجود" },
      { status: 404 }
    );
  }

  if (error instanceof IdempotencyKeyTakenError) {
    return NextResponse.json(
      {
        code: "KEY_TAKEN",
        error: "تعذر تأكيد الطلب. أعد تحميل الصفحة وحاول مرة أخرى",
      },
      { status: 409 }
    );
  }

  if (isLockTimeout(error)) {
    return NextResponse.json(
      {
        code: "BUSY",
        error: "الطلبات كثيرة الآن. لم يُسجّل طلبك بعد، حاول مرة أخرى",
      },
      { status: 503, headers: { "Retry-After": "2" } }
    );
  }

  return null;
}

/**
 * POST /api/orders — Create an order from the current cart.
 *
 * Requires authentication. Persists the delivery address and the contact
 * details captured at checkout: this is a cash-on-delivery shop, so an order
 * without an address and a phone number is undeliverable.
 *
 * Answers 201 for a new order, and 200 with the same order when this checkout
 * attempt (its Idempotency-Key) has already produced one.
 */
export async function POST(req: NextRequest) {
  // Order creation reserves stock and writes several rows; the idempotency key
  // stops honest double-submits, this stops deliberate flooding.
  const limited = enforceRateLimit(
    req,
    "orders:create",
    10,
    60_000,
    "محاولات كثيرة. انتظر دقيقة ثم حاول مرة أخرى"
  );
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

    const parsed = createOrderSchema.safeParse(await req.json());

    if (!parsed.success) {
      return NextResponse.json(
        {
          code: "INVALID",
          error: "بعض البيانات غير صحيحة. راجع الاسم ورقم الهاتف والعنوان",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { customerInfo, ...checkout } = parsed.data;

    // Same ownership rules as the cart routes: the buyer's own cart, resolved
    // by user id now that they are authenticated. This also folds in a guest
    // cart if they added items before signing in.
    const { cartId } = await getCartContext(req);

    const { replayed, ...order } = await orderService.create({
      ...checkout,
      userId: gate.user.id,
      cartId,
      customerName: customerInfo.name,
      customerPhone: customerInfo.phone,
      // One key per checkout attempt, supplied by the client. A repeated submit
      // returns the original order instead of creating a second one.
      idempotencyKey:
        req.headers.get("Idempotency-Key")?.slice(0, 100) || undefined,
    });

    return NextResponse.json({ order }, { status: replayed ? 200 : 201 });
  } catch (error) {
    const refused = refusal(error);
    if (refused) return refused;

    logger.error("POST /api/orders error:", error);

    // Do not echo internal error messages back to the caller. Trying again is
    // always safe: the page keeps its idempotency key until an order succeeds.
    return NextResponse.json(
      { error: "تعذر تأكيد الطلب الآن. حاول مرة أخرى، ولن يتكرر الطلب" },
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
