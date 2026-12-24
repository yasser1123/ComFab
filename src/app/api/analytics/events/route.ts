import { NextRequest, NextResponse } from "next/server";
import { enforceRateLimit } from "@/lib/rate-limit";
import { z } from "zod";
import { db } from "@/lib/db";
import { analyticsEvents } from "@/lib/db/schema";
import { auth } from "@/lib/auth";
import { cookies } from "next/headers";
import crypto from "crypto";
import { logger } from "@/lib/logger";

/** Must stay in step with the analytics_event_type enum in schema.ts. */
const eventTypeSchema = z.enum([
  "page_view",
  "search",
  "add_to_cart",
  "remove_from_cart",
  "checkout_start",
  "purchase",
  "video_view",
]);

/** Anonymous callers can write here, so every field is bounded. */
const analyticsEventSchema = z.object({
  eventType: eventTypeSchema,
  eventData: z.record(z.string(), z.unknown()).optional(),
  pageUrl: z.string().max(2048).optional(),
});

/** Upper bound on the jsonb payload, in bytes of serialised JSON. */
const MAX_EVENT_DATA_BYTES = 4096;

export async function POST(req: NextRequest) {
  // Generous: this is a real analytics beacon fired on navigation. The point
  // is a ceiling on bulk insertion, not on ordinary browsing.
  const limited = enforceRateLimit(req, "analytics", 60, 60_000);
  if (limited) return limited;

  try {
    const body = await req.json();
    const parsed = analyticsEventSchema.safeParse(body);

    // Analytics is fire-and-forget from the client's point of view. A bad
    // payload is dropped with a 400 rather than retried, and never reaches
    // the enum column where it would raise a Postgres error.
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid event" }, { status: 400 });
    }

    const { eventType, eventData, pageUrl } = parsed.data;

    // Guard: never record analytics for admin pages.
    if (pageUrl && pageUrl.includes("/admin")) {
      return NextResponse.json({ success: true });
    }

    if (
      eventData &&
      Buffer.byteLength(JSON.stringify(eventData), "utf8") > MAX_EVENT_DATA_BYTES
    ) {
      return NextResponse.json(
        { error: "Event payload too large" },
        { status: 413 }
      );
    }

    const session = await auth();
    const userId =
      session?.error === "BlockedAccount" ? undefined : session?.user?.id;

    const cookieStore = await cookies();
    let sessionId = cookieStore.get("analytics_session")?.value;

    let isNewSession = false;
    if (!sessionId) {
      sessionId = crypto.randomUUID();
      isNewSession = true;
    }

    await db.insert(analyticsEvents).values({
      userId,
      sessionId,
      eventType,
      eventData: eventData ?? null,
      pageUrl,
      referrer: req.headers.get("referer")?.slice(0, 2048) || null,
      userAgent: req.headers.get("user-agent")?.slice(0, 1024) || null,
    });

    const response = NextResponse.json({ success: true });

    if (isNewSession) {
      response.cookies.set("analytics_session", sessionId, {
        path: "/",
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 60 * 60 * 24 * 180,
      });
    }

    return response;
  } catch (error) {
    logger.error("Failed to track analytics event:", error);
    return NextResponse.json({ error: "Failed to track event" }, { status: 500 });
  }
}
