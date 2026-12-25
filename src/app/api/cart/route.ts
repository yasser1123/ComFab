import { NextRequest, NextResponse } from "next/server";
import { cartService } from "@/lib/services/cart.service";
import { addToCartSchema } from "@/lib/validators";
import { applyCartCookie, getCartContext, signOldCart } from "@/lib/cart-context";
import { enforceRateLimit } from "@/lib/rate-limit";
import { logger } from "@/lib/logger";

const EMPTY_CART = { items: [], subtotal: 0, totalItems: 0 };

/**
 * GET /api/cart — the current cart.
 *
 * Never creates a cart: a read must not have a side effect, and creating one
 * per anonymous visit is what makes the carts table grow without bound. The one
 * thing it may change is the id of a cart that still has an old, unsigned cookie.
 */
export async function GET(req: NextRequest) {
  try {
    const context = await getCartContext(req);
    if (!context.cartId) return NextResponse.json(EMPTY_CART);

    const summary = await cartService.getSummary(context.cartId);
    return applyCartCookie(NextResponse.json(summary), await signOldCart(context));
  } catch (error) {
    logger.error("GET /api/cart error:", error);
    return NextResponse.json({ error: "Failed to fetch cart" }, { status: 500 });
  }
}

/**
 * POST /api/cart — add an item.
 */
export async function POST(req: NextRequest) {
  const limited = enforceRateLimit(req, "cart:add", 60, 60_000);
  if (limited) return limited;

  try {
    const body = await req.json();
    const parsed = addToCartSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid input", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const context = await getCartContext(req, { create: true });
    const cartId = context.cartId!;

    const item = await cartService.addItem(cartId, parsed.data);
    const summary = await cartService.getSummary(cartId);

    return applyCartCookie(
      NextResponse.json({ item, ...summary }, { status: 201 }),
      context
    );
  } catch (error) {
    logger.error("POST /api/cart error:", error);
    return NextResponse.json(
      { error: "Failed to add item to cart" },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/cart — empty the cart.
 */
export async function DELETE(req: NextRequest) {
  try {
    const { cartId } = await getCartContext(req);
    if (cartId) await cartService.clear(cartId);

    return NextResponse.json(EMPTY_CART);
  } catch (error) {
    logger.error("DELETE /api/cart error:", error);
    return NextResponse.json({ error: "Failed to clear cart" }, { status: 500 });
  }
}
