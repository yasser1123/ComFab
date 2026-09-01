import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { wishlistService } from "@/lib/services/wishlist.service";
import { logger } from "@/lib/logger";

/**
 * GET /api/wishlist — List user's wishlist.
 */
export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const items = await wishlistService.list(session.user.id);
    return NextResponse.json({ items });
  } catch (error) {
    logger.error("GET /api/wishlist error:", error);
    return NextResponse.json(
      { error: "Failed to fetch wishlist" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/wishlist — Toggle a product in the wishlist.
 * Body: { productId: string }
 */
export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { productId } = await req.json();

    if (!productId) {
      return NextResponse.json(
        { error: "productId is required" },
        { status: 400 }
      );
    }

    // Toggle: if already in wishlist, remove; otherwise add.
    const isInWishlist = await wishlistService.check(
      session.user.id,
      productId
    );

    if (isInWishlist) {
      await wishlistService.remove(session.user.id, productId);
      return NextResponse.json({ action: "removed", inWishlist: false });
    } else {
      await wishlistService.add(session.user.id, productId);
      return NextResponse.json(
        { action: "added", inWishlist: true },
        { status: 201 }
      );
    }
  } catch (error) {
    logger.error("POST /api/wishlist error:", error);
    return NextResponse.json(
      { error: "Failed to update wishlist" },
      { status: 500 }
    );
  }
}
