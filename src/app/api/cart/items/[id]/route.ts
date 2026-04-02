import { NextRequest, NextResponse } from "next/server";
import { cartService } from "@/lib/services/cart.service";
import { updateCartItemSchema } from "@/lib/validators";

type Params = { params: Promise<{ id: string }> };

/**
 * PATCH /api/cart/items/[id] — Update item quantity.
 */
export async function PATCH(req: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    const body = await req.json();
    const parsed = updateCartItemSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid quantity", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const result = await cartService.updateItem(id, parsed.data.quantity);
    return NextResponse.json({ item: result });
  } catch (error) {
    console.error("PATCH /api/cart/items/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to update item" },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/cart/items/[id] — Remove a specific item.
 */
export async function DELETE(_req: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    await cartService.removeItem(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/cart/items/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to remove item" },
      { status: 500 }
    );
  }
}
