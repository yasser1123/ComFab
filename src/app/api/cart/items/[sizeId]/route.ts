import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { cartService } from "@/lib/services/cart.service";
import { updateCartItemSchema } from "@/lib/validators";
import { getCartContext } from "@/lib/cart-context";
import { logger } from "@/lib/logger";

type Params = { params: Promise<{ sizeId: string }> };

const sizeIdSchema = z.uuid();

/**
 * Resolve the caller's own cart.
 *
 * Every mutation below is scoped to the cart this returns, which is what makes
 * the routes safe: a line is addressed by (this cart, sizeId), never by a
 * globally unique cart_items id that another shopper could guess. Ownership is
 * decided in getCartContext — user id when signed in, signed cookie otherwise.
 */
async function resolveCart(req: NextRequest): Promise<string | null> {
  const context = await getCartContext(req);
  return context.cartId;
}

/**
 * PATCH /api/cart/items/[sizeId] — set the quantity of one line.
 */
export async function PATCH(req: NextRequest, { params }: Params) {
  try {
    const { sizeId } = await params;
    if (!sizeIdSchema.safeParse(sizeId).success) {
      return NextResponse.json({ error: "Item not found" }, { status: 404 });
    }

    const body = await req.json();
    const parsed = updateCartItemSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid quantity", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const cartId = await resolveCart(req);
    if (!cartId) {
      return NextResponse.json({ error: "Item not found" }, { status: 404 });
    }

    const item = await cartService.setItemQuantity(
      cartId,
      sizeId,
      parsed.data.quantity
    );

    if (!item) {
      return NextResponse.json({ error: "Item not found" }, { status: 404 });
    }

    const summary = await cartService.getSummary(cartId);
    return NextResponse.json({ item, ...summary });
  } catch (error) {
    logger.error("PATCH /api/cart/items/[sizeId] error:", error);
    return NextResponse.json(
      { error: "Failed to update item" },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/cart/items/[sizeId] — remove one line.
 */
export async function DELETE(req: NextRequest, { params }: Params) {
  try {
    const { sizeId } = await params;
    if (!sizeIdSchema.safeParse(sizeId).success) {
      return NextResponse.json({ error: "Item not found" }, { status: 404 });
    }

    const cartId = await resolveCart(req);
    if (!cartId) {
      // Nothing to remove and nothing to leak: report success.
      return NextResponse.json({ items: [], subtotal: 0, totalItems: 0 });
    }

    await cartService.removeItemBySize(cartId, sizeId);

    const summary = await cartService.getSummary(cartId);
    return NextResponse.json(summary);
  } catch (error) {
    logger.error("DELETE /api/cart/items/[sizeId] error:", error);
    return NextResponse.json(
      { error: "Failed to remove item" },
      { status: 500 }
    );
  }
}
