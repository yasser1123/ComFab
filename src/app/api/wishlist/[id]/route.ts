import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { wishlistService } from "@/lib/services/wishlist.service";
import { logger } from "@/lib/logger";

/**
 * DELETE /api/wishlist/[id] — Remove a product from the wishlist by product ID.
 */
export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id: productId } = await params;
    const deleted = await wishlistService.remove(session.user.id, productId);

    if (!deleted) {
      return NextResponse.json(
        { error: "Item not in wishlist" },
        { status: 404 }
      );
    }

    return NextResponse.json({ message: "Removed from wishlist" });
  } catch (error) {
    logger.error("DELETE /api/wishlist/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to remove from wishlist" },
      { status: 500 }
    );
  }
}
