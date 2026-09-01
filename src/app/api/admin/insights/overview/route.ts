import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { analyticsEvents, orders } from "@/lib/db/schema";
import { auth } from "@/lib/auth";
import { count, countDistinct, eq } from "drizzle-orm";
import { logger } from "@/lib/logger";

export async function GET() {
  try {
    const session = await auth();
    if (session?.user?.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const [viewsResult] = await db
      .select({ count: count() })
      .from(analyticsEvents)
      .where(eq(analyticsEvents.eventType, "page_view"));

    const [visitorsResult] = await db
      .select({ count: countDistinct(analyticsEvents.sessionId) })
      .from(analyticsEvents);

    const [ordersResult] = await db
      .select({ count: count() })
      .from(orders);

    const totalViews = viewsResult.count;
    const uniqueVisitors = visitorsResult.count;
    const totalPurchases = ordersResult.count;
    
    // Calculate naive conversion rate based on unique visitors vs total completed orders
    const conversionRate = uniqueVisitors > 0 ? ((totalPurchases / uniqueVisitors) * 100).toFixed(2) : "0.00";

    return NextResponse.json({
      totalViews,
      uniqueVisitors,
      totalPurchases,
      conversionRate: parseFloat(conversionRate),
    });
  } catch (error) {
    logger.error("Failed to fetch overview insights:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
