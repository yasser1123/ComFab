import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { videoService } from "@/lib/services/video.service";
import { z } from "zod";

const updateSchema = z.object({
  title: z.string().min(1).optional(),
  titleAr: z.string().min(1).optional(),
  description: z.string().optional().nullable(),
  descriptionAr: z.string().optional().nullable(),
  videoUrl: z.string().url().optional(),
  thumbnailUrl: z.string().url().optional().nullable(),
  categoryId: z.string().uuid().optional().nullable(),
  videoCategory: z.enum(["care", "usage", "medical", "general"]).optional(),
  sortOrder: z.number().int().optional(),
  isPublished: z.boolean().optional(),
});

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  try {
    const video = await videoService.getById(id);
    if (!video) {
      return NextResponse.json({ error: "Video not found" }, { status: 404 });
    }
    return NextResponse.json({ video });
  } catch (error) {
    console.error("GET /api/admin/videos/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to fetch video" },
      { status: 500 }
    );
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  try {
    const body = await req.json();
    const parsed = updateSchema.parse(body);

    const video = await videoService.update(id, parsed as any);
    if (!video) {
      return NextResponse.json({ error: "Video not found" }, { status: 404 });
    }

    return NextResponse.json({ video });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation error", errors: (error as any).errors },
        { status: 400 }
      );
    }
    console.error("PUT /api/admin/videos/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to update video" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  try {
    const video = await videoService.delete(id);
    if (!video) {
      return NextResponse.json({ error: "Video not found" }, { status: 404 });
    }

    return NextResponse.json({ video });
  } catch (error) {
    console.error("DELETE /api/admin/videos/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to delete video" },
      { status: 500 }
    );
  }
}
