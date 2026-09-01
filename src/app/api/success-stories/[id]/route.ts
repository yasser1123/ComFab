import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  successStoriesService,
  ConsentRequiredError,
} from "@/lib/services/stories.service";
import { updateStoryPayloadSchema } from "@/lib/validators";
import { requireAdmin } from "@/lib/authz";
import { logger } from "@/lib/logger";

type Params = { params: Promise<{ id: string }> };

const idSchema = z.uuid();

/**
 * GET /api/success-stories/[id] — read one story.
 *
 * Public callers can only read published stories. Drafts and archived stories
 * are admin-only; a non-admin asking for one gets the same 404 as for a story
 * that does not exist.
 */
export async function GET(_req: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    if (!idSchema.safeParse(id).success) {
      return NextResponse.json({ error: "Story not found" }, { status: 404 });
    }

    const gate = await requireAdmin();
    const story = await successStoriesService.getById(id);

    if (!story || (!gate.ok && story.status !== "published")) {
      return NextResponse.json({ error: "Story not found" }, { status: 404 });
    }

    return NextResponse.json({ story });
  } catch (error) {
    logger.error("GET /api/success-stories/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to fetch story" },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/success-stories/[id] — update a story. Admin only.
 */
export async function PATCH(req: NextRequest, { params }: Params) {
  const gate = await requireAdmin();
  if (!gate.ok) return gate.response;

  try {
    const { id } = await params;
    if (!idSchema.safeParse(id).success) {
      return NextResponse.json({ error: "Story not found" }, { status: 404 });
    }

    const body = await req.json();
    const parsed = updateStoryPayloadSchema.safeParse(body);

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

    const story = await successStoriesService.update(id, {
      ...rest,
      ...(treatmentDate !== undefined
        ? { treatmentDate: new Date(treatmentDate) }
        : {}),
    });

    if (!story) {
      return NextResponse.json({ error: "Story not found" }, { status: 404 });
    }

    return NextResponse.json({ story });
  } catch (error) {
    if (error instanceof ConsentRequiredError) {
      return NextResponse.json({ error: error.message }, { status: 422 });
    }

    logger.error("PATCH /api/success-stories/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to update story" },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/success-stories/[id] — delete a story. Admin only.
 */
export async function DELETE(_req: NextRequest, { params }: Params) {
  const gate = await requireAdmin();
  if (!gate.ok) return gate.response;

  try {
    const { id } = await params;
    if (!idSchema.safeParse(id).success) {
      return NextResponse.json({ error: "Story not found" }, { status: 404 });
    }

    await successStoriesService.delete(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    logger.error("DELETE /api/success-stories/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to delete story" },
      { status: 500 }
    );
  }
}
