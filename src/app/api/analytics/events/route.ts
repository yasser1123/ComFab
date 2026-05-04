import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { analyticsEvents } from "@/lib/db/schema";
import { auth } from "@/lib/auth";
import { cookies } from "next/headers";
import crypto from "crypto";

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    const userId = session?.user?.id;

    const cookieStore = await cookies();
    let sessionId = cookieStore.get("analytics_session")?.value;

    let isNewSession = false;
    if (!sessionId) {
      sessionId = crypto.randomUUID();
      isNewSession = true;
    }

    const body = await req.json();
    const { eventType, eventData, pageUrl } = body;

    // Guard: never record analytics for admin pages
    if (pageUrl && typeof pageUrl === "string" && pageUrl.includes("/admin")) {
      return NextResponse.json({ success: true }); // silently skip
    }

    const userAgent = req.headers.get("user-agent") || null;
    const referrer = req.headers.get("referer") || null;

    await db.insert(analyticsEvents).values({
      userId,
      sessionId,
      eventType,
      eventData: eventData ? eventData : null,
      pageUrl,
      referrer,
      userAgent,
    });

    const response = NextResponse.json({ success: true });

    if (isNewSession) {
      response.cookies.set("analytics_session", sessionId, {
        path: "/",
        httpOnly: true,
        sameSite: "lax",
      });
    }

    return response;
  } catch (error) {
    console.error("Failed to track analytics event:", error);
    return NextResponse.json({ error: "Failed to track event" }, { status: 500 });
  }
}
