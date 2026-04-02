import { NextRequest, NextResponse } from "next/server";
import { cartService } from "@/lib/services/cart.service";
import { addToCartSchema } from "@/lib/validators";

/**
 * GET /api/cart — Get the current cart items.
 * Uses sessionId from cookies or userId from auth.
 */
export async function GET(req: NextRequest) {
  try {
    const sessionId = req.cookies.get("cart-session")?.value;

    if (!sessionId) {
      return NextResponse.json({ items: [], subtotal: 0, totalItems: 0 });
    }

    const cartId = await cartService.getOrCreate(undefined, sessionId);
    const summary = await cartService.getSummary(cartId);

    return NextResponse.json(summary);
  } catch (error) {
    console.error("GET /api/cart error:", error);
    return NextResponse.json(
      { error: "Failed to fetch cart" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/cart — Add an item to the cart.
 * Body: { sizeId: string, quantity: number }
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = addToCartSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid input", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    // Get or create session
    let sessionId = req.cookies.get("cart-session")?.value;
    if (!sessionId) {
      sessionId = `sess_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
    }

    const cartId = await cartService.getOrCreate(undefined, sessionId);
    const item = await cartService.addItem(cartId, parsed.data);

    // Get updated summary
    const summary = await cartService.getSummary(cartId);

    const response = NextResponse.json(
      { item, ...summary },
      { status: 201 }
    );

    // Set session cookie if new
    if (!req.cookies.get("cart-session")) {
      response.cookies.set("cart-session", sessionId, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 60 * 60 * 24 * 30, // 30 days
        path: "/",
      });
    }

    return response;
  } catch (error) {
    console.error("POST /api/cart error:", error);
    return NextResponse.json(
      { error: "Failed to add item to cart" },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/cart — Clear the entire cart.
 */
export async function DELETE(req: NextRequest) {
  try {
    const sessionId = req.cookies.get("cart-session")?.value;

    if (!sessionId) {
      return NextResponse.json({ success: true });
    }

    const cartId = await cartService.getOrCreate(undefined, sessionId);
    await cartService.clear(cartId);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/cart error:", error);
    return NextResponse.json(
      { error: "Failed to clear cart" },
      { status: 500 }
    );
  }
}
