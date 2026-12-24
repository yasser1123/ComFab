import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { analyticsService } from "@/lib/services/analytics.service";
import { env } from "@/lib/env";
import { logger } from "@/lib/logger";

/**
 * GET /api/cron/prune-analytics — delete analytics events past the retention
 * window.
 *
 * Intended for a scheduled invocation (see vercel.json). Not admin-gated,
 * because a scheduler has no session; it is gated on a shared secret instead.
 * If CRON_SECRET is unset the route refuses to run rather than defaulting to
 * open — an unauthenticated endpoint that deletes rows is not something to
 * leave to configuration.
 */
export async function GET(req: NextRequest) {
  const secret = env.CRON_SECRET;

  if (!secret) {
    logger.error("[cron/prune-analytics] CRON_SECRET is not set");
    return NextResponse.json({ error: "Not configured" }, { status: 503 });
  }

  const provided = req.headers.get("authorization")?.replace(/^Bearer /i, "") ?? "";

  const given = Buffer.from(provided);
  const want = Buffer.from(secret);

  if (given.length !== want.length || !crypto.timingSafeEqual(given, want)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const result = await analyticsService.pruneOlderThan();
    logger.info("[cron/prune-analytics] pruned", result);
    return NextResponse.json({ success: true, ...result });
  } catch (error) {
    logger.error("[cron/prune-analytics] failed", error);
    return NextResponse.json({ error: "Prune failed" }, { status: 500 });
  }
}
