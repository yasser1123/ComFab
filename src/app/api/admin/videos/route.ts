import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { videoService } from "@/lib/services/video.service";
import { z } from "zod";

const videoSchema = z.object({
  title: z.string().min(1, "Title is required"),
  titleAr: z.string().min(1, "Arabic title is required"),
  description: z.string().optional().nullable(),
  descriptionAr: z.string().optional().nullable(),
  videoUrl: z.string().url("Must be a valid URL"),
  thumbnailUrl: z.string().url("Must be a valid URL").optional().nullable(),
  categoryId: z.string().uuid().optional().nullable(),
  videoCategory: z.enum(["care", "usage", "medical", "general"]),
  sortOrder: z.number().int().optional(),
  isPublished: z.boolean().optional(),
});

export async function GET() {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const videos = await videoService.getAllAdmin();
    return NextResponse.json({ videos });
  } catch (error) {
    console.error("GET /api/admin/videos error:", error);
    return NextResponse.json(
      { error: "Failed to fetch videos" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const parsed = videoSchema.parse(body);

    const video = await videoService.create(parsed as any);

    return NextResponse.json({ video }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation error", errors: (error as any).errors },
        { status: 400 }
      );
    }
    console.error("POST /api/admin/videos error:", error);
    return NextResponse.json(
      { error: "Failed to create video" },
      { status: 500 }
    );
  }
}
