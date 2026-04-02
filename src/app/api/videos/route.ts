import { NextResponse } from "next/server";
import { videoService } from "@/lib/services/video.service";

/**
 * GET /api/videos - List all published videos
 */
export async function GET() {
  try {
    const videos = await videoService.getAllPublished();
    return NextResponse.json({ videos });
  } catch (error) {
    console.error("GET /api/videos error:", error);
    return NextResponse.json(
      { error: "Failed to fetch videos" },
      { status: 500 }
    );
  }
}
