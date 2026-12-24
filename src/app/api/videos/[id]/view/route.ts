import { NextRequest, NextResponse } from "next/server";
import { enforceRateLimit } from "@/lib/rate-limit";
import { videoService } from "@/lib/services/video.service";
import { logger } from "@/lib/logger";

/**
 * POST /api/videos/[id]/view
 * Increment the view count for a video.
 */
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const limited = enforceRateLimit(req, "video:view", 30, 60_000);
  if (limited) return limited;

  const { id } = await params;
  try {
    const video = await videoService.incrementViewCount(id);
    if (!video) {
        return NextResponse.json({ error: "Video not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, viewCount: video.viewCount });
  } catch (error) {
    logger.error("POST /api/videos/[id]/view error:", error);
    return NextResponse.json(
      { error: "Failed to increment view count" },
      { status: 500 }
    );
  }
}
