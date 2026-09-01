import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { adminService } from "@/lib/services/admin.service";
import { logger } from "@/lib/logger";

/**
 * GET /api/admin/reviews — List all reviews (admin).
 */
export async function GET() {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const reviews = await adminService.getAllReviews();
    return NextResponse.json({ reviews });
  } catch (error) {
    logger.error("GET /api/admin/reviews error:", error);
    return NextResponse.json(
      { error: "Failed to fetch reviews" },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/admin/reviews — Approve/reject a review.
 * Body: { reviewId, isApproved }
 */
export async function PUT(req: NextRequest) {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const { reviewId, isApproved } = await req.json();

    if (!reviewId || typeof isApproved !== "boolean") {
      return NextResponse.json(
        { error: "reviewId and isApproved are required" },
        { status: 400 }
      );
    }

    const updated = await adminService.updateReviewStatus(reviewId, isApproved);

    if (!updated) {
      return NextResponse.json(
        { error: "Review not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ review: updated });
  } catch (error) {
    logger.error("PUT /api/admin/reviews error:", error);
    return NextResponse.json(
      { error: "Failed to update review" },
      { status: 500 }
    );
  }
}
