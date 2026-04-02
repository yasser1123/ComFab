import { NextRequest, NextResponse } from "next/server";
import { successStoriesService } from "@/lib/services/stories.service";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const categoryId = searchParams.get("categoryId") ?? undefined;
    const status = (searchParams.get("status") ?? "published") as
      | "published"
      | "draft"
      | "archived";

    const stories = await successStoriesService.list({ categoryId, status });
    return NextResponse.json({ stories });
  } catch (error) {
    console.error("GET /api/success-stories error:", error);
    return NextResponse.json(
      { error: "Failed to fetch stories" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    if (!body.title || !body.titleAr) {
      return NextResponse.json(
        { error: "title and titleAr are required" },
        { status: 400 }
      );
    }

    const story = await successStoriesService.create(body);
    return NextResponse.json({ story }, { status: 201 });
  } catch (error) {
    console.error("POST /api/success-stories error:", error);
    return NextResponse.json(
      { error: "Failed to create story" },
      { status: 500 }
    );
  }
}
