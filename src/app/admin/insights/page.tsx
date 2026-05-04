"use client";

import { useState, useEffect } from "react";
import {
  Eye,
  Users,
  ShoppingCart,
  TrendingUp,
  Search,
  DollarSign,
  Package,
  Loader2,
  BarChart3,
} from "lucide-react";
import { FunnelChart } from "./_components/FunnelChart";
import { RevenueTrendChart } from "./_components/RevenueTrendChart";
import { TopProductsChart } from "./_components/TopProductsChart";
import { CategoryPerformanceChart } from "./_components/CategoryPerformanceChart";

interface InsightsData {
  kpis: {
    totalViews: number;
    uniqueVisitors: number;
    totalOrders: number;
    totalRevenue: number;
    avgOrderValue: number;
    conversionRate: number;
  };
  funnelData: { stage: string; count: number }[];
  topProducts: {
    name: string;
    totalQuantity: number;
    orderCount: number;
    totalRevenue: number;
  }[];
  revenueTrend: { date: string; revenue: number; orderCount: number }[];
  categoryPerformance: {
    name: string;
    nameAr: string;
    orderCount: number;
    totalRevenue: number;
  }[];
  recentSearches: { id: string; term: string; createdAt: string }[];
}

function formatCurrency(value: number) {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(1)}K`;
  return value.toFixed(0);
}

export default function InsightsPage() {
  const [data, setData] = useState<InsightsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/admin/insights/expanded")
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch insights");
        return res.json();
      })
      .then(setData)
      .catch((err) => setError(err.message))
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-32">
        <div className="text-center space-y-3">
          <Loader2 className="h-8 w-8 animate-spin text-[#32b0b0] mx-auto" />
          <p className="text-sm text-slate-400">Loading insights...</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex items-center justify-center py-32">
        <p className="text-sm text-red-500">
          {error || "Failed to load insights"}
        </p>
      </div>
    );
  }

  const { kpis } = data;

  const kpiCards = [
    {
      label: "Total Page Views",
      value: kpis.totalViews.toLocaleString(),
      icon: Eye,
      accent: "bg-[#6c3fc2]/10",
      iconColor: "text-[#6c3fc2]",
      iconBg: "bg-[#6c3fc2]",
    },
    {
      label: "Unique Visitors",
      value: kpis.uniqueVisitors.toLocaleString(),
      icon: Users,
      accent: "bg-[#32b0b0]/10",
      iconColor: "text-[#32b0b0]",
      iconBg: "bg-[#32b0b0]",
    },
    {
      label: "Total Revenue",
      value: `${formatCurrency(kpis.totalRevenue)} EGP`,
      icon: DollarSign,
      accent: "bg-green-500/10",
      iconColor: "text-green-600",
      iconBg: "bg-green-500",
    },
    {
      label: "Total Orders",
      value: kpis.totalOrders.toLocaleString(),
      icon: ShoppingCart,
      accent: "bg-[#6c3fc2]/10",
      iconColor: "text-[#6c3fc2]",
      iconBg: "bg-[#6c3fc2]",
    },
    {
      label: "Avg Order Value",
      value: `${formatCurrency(kpis.avgOrderValue)} EGP`,
      icon: Package,
      accent: "bg-orange-500/10",
      iconColor: "text-orange-500",
      iconBg: "bg-orange-500",
    },
    {
      label: "Conversion Rate",
      value: `${kpis.conversionRate}%`,
      icon: TrendingUp,
      accent: "bg-[#32b0b0]/10",
      iconColor: "text-[#32b0b0]",
      iconBg: "bg-[#32b0b0]",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-800 flex items-center gap-2">
            <BarChart3 className="h-6 w-6 text-[#32b0b0]" />
            Analytics & Insights
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Monitor store performance and user behavior.{" "}
            <span className="text-xs text-slate-400">
              (Storefront traffic only — admin views excluded)
            </span>
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-6">
        {kpiCards.map((card) => (
          <div
            key={card.label}
            className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center gap-2 mb-3">
              <div
                className={`w-8 h-8 rounded-lg ${card.iconBg} flex items-center justify-center`}
              >
                <card.icon className="h-4 w-4 text-white" />
              </div>
            </div>
            <p className="text-xs text-slate-400 font-medium">{card.label}</p>
            <h4 className="text-xl font-bold text-slate-800 mt-0.5">
              {card.value}
            </h4>
          </div>
        ))}
      </div>

      {/* Row 1: Revenue Trend + Sales Funnel */}
      <div className="grid gap-6 md:grid-cols-7">
        <div className="col-span-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-slate-800">
              Revenue Trend
            </h3>
            <span className="text-xs text-slate-400 bg-slate-50 px-2.5 py-1 rounded-full">
              Last 30 days
            </span>
          </div>
          <RevenueTrendChart data={data.revenueTrend} />
        </div>

        <div className="col-span-3 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-base font-bold text-slate-800 mb-4">
            Sales Funnel
          </h3>
          <FunnelChart data={data.funnelData} />
        </div>
      </div>

      {/* Row 2: Top Products + Category Performance */}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-slate-800">
              Top Products
            </h3>
            <span className="text-xs text-slate-400 bg-slate-50 px-2.5 py-1 rounded-full">
              By order count
            </span>
          </div>
          <TopProductsChart data={data.topProducts} />
          {/* Mini table below chart */}
          {data.topProducts.length > 0 && (
            <div className="mt-4 space-y-2 border-t border-slate-50 pt-4">
              {data.topProducts.map((p, i) => (
                <div
                  key={p.name}
                  className="flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-md bg-[#6c3fc2]/10 text-[#6c3fc2] flex items-center justify-center font-bold text-[10px]">
                      {i + 1}
                    </span>
                    <span className="text-slate-600 font-medium truncate max-w-[200px]">
                      {p.name}
                    </span>
                  </div>
                  <span className="text-slate-400">
                    {p.totalRevenue.toLocaleString()} EGP
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-base font-bold text-slate-800 mb-4">
            Category Performance
          </h3>
          <CategoryPerformanceChart data={data.categoryPerformance} />
          {/* Mini table */}
          {data.categoryPerformance.length > 0 && (
            <div className="mt-4 space-y-2 border-t border-slate-50 pt-4">
              {data.categoryPerformance.map((c) => (
                <div
                  key={c.name}
                  className="flex items-center justify-between text-xs"
                >
                  <span className="text-slate-600 font-medium">
                    {c.name}{" "}
                    <span className="text-slate-400">({c.nameAr})</span>
                  </span>
                  <div className="flex items-center gap-3">
                    <span className="text-slate-400">
                      {c.orderCount} orders
                    </span>
                    <span className="text-slate-600 font-semibold">
                      {c.totalRevenue.toLocaleString()} EGP
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Row 3: Recent Searches */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <h3 className="text-base font-bold text-slate-800 mb-4">
          Recent Searches
        </h3>
        {data.recentSearches.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <div className="w-14 h-14 rounded-full bg-slate-50 flex items-center justify-center mb-3">
              <Search className="h-5 w-5 text-slate-300" />
            </div>
            <p className="text-sm text-slate-400">
              No search data available yet.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            {data.recentSearches.map((s) => (
              <div
                key={s.id}
                className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-50 border border-slate-100"
              >
                <Search className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                <span className="text-sm text-slate-700 font-medium truncate">
                  {s.term}
                </span>
                <span className="text-[10px] text-slate-400 ml-auto shrink-0">
                  {new Date(s.createdAt).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                  })}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
