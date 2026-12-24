import { NextRequest, NextResponse } from "next/server";
import {
  successStoriesService,
  ConsentRequiredError,
} from "@/lib/services/stories.service";
import { createStoryPayloadSchema, storyStatusSchema } from "@/lib/validators";
import { requireAdmin } from "@/lib/authz";
import { logger } from "@/lib/logger";

/**
 * GET /api/success-stories — list stories.
 *
 * Public callers only ever see published stories. Admins may filter by any
 * status; previously `?status=draft` returned unpublished patient content to
 * anyone who asked.
 */
export async function GET(req: NextRequest) {
  try {
    const gate = await requireAdmin();
    const isAdmin = gate.ok;

    const { searchParams } = new URL(req.url);
    const categoryId = searchParams.get("categoryId") ?? undefined;

    const requested = storyStatusSchema.safeParse(searchParams.get("status"));
    const status = isAdmin && requested.success ? requested.data : "published";

    const stories = await successStoriesService.list({ categoryId, status });
    return NextResponse.json({ stories });
  } catch (error) {
    logger.error("GET /api/success-stories error:", error);
    return NextResponse.json(
      { error: "Failed to fetch stories" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/success-stories — create a story. Admin only.
 */
export async function POST(req: NextRequest) {
  const gate = await requireAdmin();
  if (!gate.ok) return gate.response;

  try {
    const body = await req.json();
    const parsed = createStoryPayloadSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Validation failed",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { treatmentDate, ...rest } = parsed.data;

    const story = await successStoriesService.create({
      ...rest,
      treatmentDate: treatmentDate ? new Date(treatmentDate) : undefined,
    });

    return NextResponse.json({ story }, { status: 201 });
  } catch (error) {
    if (error instanceof ConsentRequiredError) {
      return NextResponse.json({ error: error.message }, { status: 422 });
    }

    logger.error("POST /api/success-stories error:", error);
    return NextResponse.json(
      { error: "Failed to create story" },
      { status: 500 }
    );
  }
}
