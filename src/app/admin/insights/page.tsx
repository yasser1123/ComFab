import { db } from "@/lib/db";
import { analyticsEvents, orders } from "@/lib/db/schema";
import { count, countDistinct, eq, desc } from "drizzle-orm";
import { FunnelChart } from "./_components/FunnelChart";
import { Eye, Users, ShoppingCart, TrendingUp, Search } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function InsightsPage() {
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
  const conversionRate = uniqueVisitors > 0 ? ((totalPurchases / uniqueVisitors) * 100).toFixed(2) : "0.00";

  const eventsToTrack = [
    { type: "page_view", label: "Page Views" },
    { type: "add_to_cart", label: "Add to Cart" },
    { type: "checkout_start", label: "Checkout Start" },
    { type: "purchase", label: "Purchases" },
  ] as const;

  const funnelData = await Promise.all(
    eventsToTrack.map(async ({ type, label }) => {
      const [result] = await db
        .select({ count: count() })
        .from(analyticsEvents)
        .where(eq(analyticsEvents.eventType, type));
      return { stage: label, count: result.count };
    })
  );

  const recentSearches = await db
    .select()
    .from(analyticsEvents)
    .where(eq(analyticsEvents.eventType, "search"))
    .orderBy(desc(analyticsEvents.createdAt))
    .limit(10);

  const kpiCards = [
    { label: "Total Page Views", value: totalViews, icon: Eye, accent: "bg-[#6c3fc2]/10", iconColor: "text-[#6c3fc2]", change: null },
    { label: "Unique Visitors", value: uniqueVisitors, icon: Users, accent: "bg-[#006a6a]/10", iconColor: "text-[#006a6a]", change: null },
    { label: "Total Purchases", value: totalPurchases, icon: ShoppingCart, accent: "bg-[#6c3fc2]/10", iconColor: "text-[#6c3fc2]", change: null },
    { label: "Conversion Rate", value: `${conversionRate}%`, icon: TrendingUp, accent: "bg-[#006a6a]/10", iconColor: "text-[#006a6a]", change: null },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#191c1e]">Analytics & Insights</h1>
        <p className="text-[#7b7484] text-sm mt-1">Monitor store performance and user behavior.</p>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {kpiCards.map((card) => (
          <div key={card.label} className="bg-white p-6 rounded-3xl shadow-sm">
            <div className="flex justify-between items-start">
              <span className={`p-2 ${card.accent} rounded-xl`}>
                <card.icon className={`h-5 w-5 ${card.iconColor}`} />
              </span>
            </div>
            <p className="mt-4 text-[#7b7484] text-sm font-medium">{card.label}</p>
            <h4 className="text-2xl font-bold text-[#191c1e]">{card.value}</h4>
          </div>
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid gap-6 md:grid-cols-7">
        {/* Funnel Chart */}
        <div className="col-span-4 bg-white p-8 rounded-3xl shadow-sm">
          <h3 className="text-lg font-bold text-[#191c1e] mb-6">Sales Funnel</h3>
          <FunnelChart data={funnelData} />
        </div>

        {/* Recent Searches */}
        <div className="col-span-3 bg-white p-8 rounded-3xl shadow-sm">
          <h3 className="text-lg font-bold text-[#191c1e] mb-6">Recent Searches</h3>
          {recentSearches.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="w-16 h-16 rounded-full bg-[#f2f3f6] flex items-center justify-center mb-4">
                <Search className="h-6 w-6 text-[#7b7484]" />
              </div>
              <p className="text-sm text-[#7b7484]">No search data available yet.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {recentSearches.map((search) => {
                const data = search.eventData as Record<string, string>;
                return (
                  <div key={search.id} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-[#f2f3f6] flex items-center justify-center">
                        <Search className="h-4 w-4 text-[#7b7484]" />
                      </div>
                      <span className="text-sm font-medium text-[#191c1e]">{data?.term || "Unknown"}</span>
                    </div>
                    <span className="text-xs text-[#7b7484]">
                      {new Date(search.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
