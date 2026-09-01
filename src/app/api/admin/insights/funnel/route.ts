import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { analyticsEvents } from "@/lib/db/schema";
import { auth } from "@/lib/auth";
import { count, eq } from "drizzle-orm";
import { logger } from "@/lib/logger";

export async function GET() {
  try {
    const session = await auth();
    if (session?.user?.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // A simple query for funnel stages based on event types
    const eventsToTrack: ("page_view" | "add_to_cart" | "checkout_start" | "purchase")[] = [
      "page_view",
      "add_to_cart",
      "checkout_start",
      "purchase"
    ];

    const funnelData = await Promise.all(
      eventsToTrack.map(async (eventType) => {
        const [result] = await db
          .select({ count: count() })
          .from(analyticsEvents)
          .where(eq(analyticsEvents.eventType, eventType));
          
        return {
          stage: eventType.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
          count: result.count
        };
      })
    );

    return NextResponse.json(funnelData);
  } catch (error) {
    logger.error("Failed to fetch funnel insights:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
