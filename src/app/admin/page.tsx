"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  DollarSign,
  ShoppingCart,
  Users,
  Package,
  Clock,
  Loader2,
  TrendingUp,
  Star,
  ArrowUpRight,
  Eye,
  CheckCircle,
  Truck,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface Stats {
  totalRevenue: number;
  totalOrders: number;
  pendingOrders: number;
  totalCustomers: number;
  activeProducts: number;
  activeCategories: number;
  pendingReviews: number;
  recentOrders: number;
  recentRevenue: number;
}

interface RecentOrder {
  id: string;
  orderNumber: string;
  status: string;
  total: string;
  paymentStatus: string;
  createdAt: string;
  customerName: string;
  customerEmail: string;
}

const statusConfig: Record<string, { label: string; color: string; icon: React.ElementType }> = {
  pending: { label: "Pending", color: "bg-amber-50 text-amber-600", icon: Clock },
  confirmed: { label: "Confirmed", color: "bg-blue-50 text-blue-600", icon: CheckCircle },
  processing: { label: "Processing", color: "bg-purple-50 text-purple-600", icon: Package },
  shipped: { label: "Shipped", color: "bg-cyan-50 text-cyan-600", icon: Truck },
  delivered: { label: "Delivered", color: "bg-green-50 text-green-600", icon: CheckCircle },
  cancelled: { label: "Cancelled", color: "bg-red-50 text-red-600", icon: XCircle },
};

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [recentOrders, setRecentOrders] = useState<RecentOrder[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/stats")
      .then((res) => res.json())
      .then((data) => {
        setStats(data.stats);
        setRecentOrders(data.recentOrders || []);
      })
      .catch(console.error)
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-32">
        <Loader2 className="h-8 w-8 animate-spin text-[#32b0b0]" />
      </div>
    );
  }

  const kpiCards = [
    {
      label: "Total Revenue",
      value: `${(stats?.totalRevenue || 0).toLocaleString("en-US")} EGP`,
      icon: DollarSign,
      gradient: "from-emerald-500 to-teal-500",
      sub: `${(stats?.recentRevenue || 0).toLocaleString("en-US")} EGP last 30d`,
    },
    {
      label: "Total Orders",
      value: stats?.totalOrders || 0,
      icon: ShoppingCart,
      gradient: "from-blue-500 to-indigo-500",
      sub: `${stats?.recentOrders || 0} last 30 days`,
    },
    {
      label: "Pending Orders",
      value: stats?.pendingOrders || 0,
      icon: Clock,
      gradient: "from-amber-500 to-orange-500",
      sub: "Awaiting action",
      link: "/admin/orders?status=pending",
    },
    {
      label: "Customers",
      value: stats?.totalCustomers || 0,
      icon: Users,
      gradient: "from-violet-500 to-purple-500",
      sub: "Registered users",
      link: "/admin/customers",
    },
    {
      label: "Active Products",
      value: stats?.activeProducts || 0,
      icon: Package,
      gradient: "from-cyan-500 to-blue-500",
      sub: `${stats?.activeCategories || 0} categories`,
    },
    {
      label: "Pending Reviews",
      value: stats?.pendingReviews || 0,
      icon: Star,
      gradient: "from-pink-500 to-rose-500",
      sub: "Awaiting moderation",
      link: "/admin/reviews",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Dashboard</h1>
        <p className="text-sm text-slate-500 mt-1">
          Overview of your store performance
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {kpiCards.map((kpi, i) => {
          const Icon = kpi.icon;
          return (
            <div
              key={i}
              className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm hover:shadow-md transition-shadow group"
            >
              <div className="flex items-start justify-between mb-4">
                <div
                  className={`w-11 h-11 rounded-xl bg-gradient-to-br ${kpi.gradient} flex items-center justify-center shadow-lg`}
                >
                  <Icon className="h-5 w-5 text-white" />
                </div>
                {kpi.link && (
                  <Link
                    href={kpi.link}
                    className="text-slate-400 hover:text-[#32b0b0] transition-colors"
                  >
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                )}
              </div>
              <p className="text-2xl font-bold text-slate-800">{kpi.value}</p>
              <p className="text-sm font-medium text-slate-500 mt-1">
                {kpi.label}
              </p>
              <p className="text-xs text-slate-400 mt-1">{kpi.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Recent Orders */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm">
        <div className="p-6 flex items-center justify-between border-b border-slate-50">
          <div className="flex items-center gap-3">
            <div className="w-2 h-6 rounded-full bg-gradient-to-b from-[#32b0b0] to-[#2a9090]" />
            <h2 className="text-lg font-bold text-slate-800">Recent Orders</h2>
          </div>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/admin/orders" className="text-[#32b0b0]">
              View All →
            </Link>
          </Button>
        </div>

        {recentOrders.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <ShoppingCart className="h-10 w-10 mx-auto mb-3 opacity-30" />
            <p>No orders yet</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  <th className="text-left px-6 py-3">Order</th>
                  <th className="text-left px-6 py-3">Customer</th>
                  <th className="text-left px-6 py-3">Status</th>
                  <th className="text-left px-6 py-3">Payment</th>
                  <th className="text-right px-6 py-3">Total</th>
                  <th className="text-left px-6 py-3">Date</th>
                  <th className="px-6 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {recentOrders.map((order) => {
                  const config = statusConfig[order.status] || statusConfig.pending;
                  const StatusIcon = config.icon;

                  return (
                    <tr
                      key={order.id}
                      className="hover:bg-slate-50/50 transition-colors"
                    >
                      <td className="px-6 py-4">
                        <span className="font-mono text-sm font-semibold text-slate-700">
                          {order.orderNumber}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div>
                          <p className="text-sm font-medium text-slate-700">
                            {order.customerName}
                          </p>
                          <p className="text-xs text-slate-400">
                            {order.customerEmail}
                          </p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${config.color}`}
                        >
                          <StatusIcon className="h-3 w-3" />
                          {config.label}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`text-xs font-semibold ${
                            order.paymentStatus === "paid"
                              ? "text-green-600"
                              : order.paymentStatus === "failed"
                              ? "text-red-600"
                              : "text-amber-600"
                          }`}
                        >
                          {order.paymentStatus === "paid"
                            ? "✅ Paid"
                            : order.paymentStatus === "failed"
                            ? "❌ Failed"
                            : "⏳ Pending"}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <span className="font-semibold text-sm">
                          {parseFloat(order.total).toLocaleString("en-US")} EGP
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-xs text-slate-400">
                          {new Date(order.createdAt).toLocaleDateString(
                            "en-US",
                            {
                              month: "short",
                              day: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            }
                          )}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          asChild
                        >
                          <Link href={`/admin/orders`}>
                            <Eye className="h-4 w-4 text-slate-400" />
                          </Link>
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
