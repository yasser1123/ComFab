import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import {
  analyticsEvents,
  orders,
  orderItems,
  products,
  categories,
  productSizes,
} from "@/lib/db/schema";
import { auth } from "@/lib/auth";
import {
  count,
  countDistinct,
  eq,
  sum,
  desc,
  gte,
  sql,
  and,
  not,
  like,
} from "drizzle-orm";
import { notCancelled } from "@/lib/services/admin.service";
import { logger } from "@/lib/logger";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await auth();
    if (session?.user?.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    // ── 1. Basic KPIs (excluding admin page views) ─────────────────────
    const adminUrlFilter = not(like(analyticsEvents.pageUrl, "%/admin%"));

    const [viewsResult] = await db
      .select({ count: count() })
      .from(analyticsEvents)
      .where(and(eq(analyticsEvents.eventType, "page_view"), adminUrlFilter));

    const [visitorsResult] = await db
      .select({ count: countDistinct(analyticsEvents.sessionId) })
      .from(analyticsEvents)
      .where(adminUrlFilter);

    const [ordersResult] = await db
      .select({ count: count() })
      .from(orders)
      .where(notCancelled);

    const [revenueResult] = await db
      .select({ total: sum(orders.total) })
      .from(orders)
      .where(notCancelled);

    const totalViews = viewsResult.count;
    const uniqueVisitors = visitorsResult.count;
    const totalOrders = ordersResult.count;
    const totalRevenue = parseFloat(revenueResult?.total || "0");
    const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;
    const conversionRate =
      uniqueVisitors > 0
        ? ((totalOrders / uniqueVisitors) * 100).toFixed(2)
        : "0.00";

    // ── 2. Sales Funnel (excluding admin pages) ──────────────────────
    const funnelTypes = [
      "page_view",
      "add_to_cart",
      "checkout_start",
      "purchase",
    ] as const;

    const funnelData = await Promise.all(
      funnelTypes.map(async (eventType) => {
        const [result] = await db
          .select({ count: count() })
          .from(analyticsEvents)
          .where(
            and(
              eq(analyticsEvents.eventType, eventType),
              adminUrlFilter
            )
          );
        return {
          stage: eventType
            .replace(/_/g, " ")
            .replace(/\b\w/g, (l) => l.toUpperCase()),
          count: result.count,
        };
      })
    );

    // ── 3. Top 5 products by order count ──────────────────────────────
    const topProducts = await db
      .select({
        name: orderItems.productNameSnapshot,
        totalQuantity: sum(orderItems.quantity),
        orderCount: count(),
        totalRevenue: sum(
          sql`(${orderItems.unitPriceSnapshot}::numeric * ${orderItems.quantity})`
        ),
      })
      .from(orderItems)
      .innerJoin(orders, eq(orderItems.orderId, orders.id))
      .where(notCancelled)
      .groupBy(orderItems.productNameSnapshot)
      .orderBy(desc(count()))
      .limit(5);

    // ── 4. Revenue trend (last 30 days, grouped by day) ──────────────
    const revenueTrend = await db
      .select({
        date: sql<string>`TO_CHAR(${orders.createdAt}, 'YYYY-MM-DD')`,
        revenue: sum(orders.total),
        orderCount: count(),
      })
      .from(orders)
      .where(and(gte(orders.createdAt, thirtyDaysAgo), notCancelled))
      .groupBy(sql`TO_CHAR(${orders.createdAt}, 'YYYY-MM-DD')`)
      .orderBy(sql`TO_CHAR(${orders.createdAt}, 'YYYY-MM-DD')`);

    // ── 5. Category performance (revenue per category) ───────────────
    const categoryPerformance = await db
      .select({
        categoryName: categories.name,
        categoryNameAr: categories.nameAr,
        orderCount: count(),
        totalRevenue: sum(
          sql`(${orderItems.unitPriceSnapshot}::numeric * ${orderItems.quantity})`
        ),
      })
      .from(orderItems)
      .innerJoin(orders, eq(orderItems.orderId, orders.id))
      .innerJoin(productSizes, eq(orderItems.sizeId, productSizes.id))
      .innerJoin(products, eq(productSizes.productId, products.id))
      .innerJoin(categories, eq(products.categoryId, categories.id))
      .where(notCancelled)
      .groupBy(categories.id, categories.name, categories.nameAr)
      .orderBy(
        desc(
          sum(
            sql`(${orderItems.unitPriceSnapshot}::numeric * ${orderItems.quantity})`
          )
        )
      );

    // ── 6. Recent searches ───────────────────────────────────────────
    const recentSearches = await db
      .select()
      .from(analyticsEvents)
      .where(
        and(
          eq(analyticsEvents.eventType, "search"),
          adminUrlFilter
        )
      )
      .orderBy(desc(analyticsEvents.createdAt))
      .limit(10);

    return NextResponse.json({
      kpis: {
        totalViews,
        uniqueVisitors,
        totalOrders,
        totalRevenue,
        avgOrderValue,
        conversionRate: parseFloat(conversionRate),
      },
      funnelData,
      topProducts: topProducts.map((p) => ({
        name: p.name,
        totalQuantity: parseInt(String(p.totalQuantity || "0")),
        orderCount: p.orderCount,
        totalRevenue: parseFloat(String(p.totalRevenue || "0")),
      })),
      revenueTrend: revenueTrend.map((d) => ({
        date: d.date,
        revenue: parseFloat(String(d.revenue || "0")),
        orderCount: d.orderCount,
      })),
      categoryPerformance: categoryPerformance.map((c) => ({
        name: c.categoryName,
        nameAr: c.categoryNameAr,
        orderCount: c.orderCount,
        totalRevenue: parseFloat(String(c.totalRevenue || "0")),
      })),
      recentSearches: recentSearches.map((s) => ({
        id: s.id,
        term: (s.eventData as Record<string, string>)?.term || "Unknown",
        createdAt: s.createdAt,
      })),
    });
  } catch (error) {
    logger.error("Failed to fetch expanded insights:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
