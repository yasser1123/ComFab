"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  DollarSign,
  ShoppingCart,
  Users,
  Package,
  Clock,
  Star,
  Eye,
  Stethoscope,
} from "lucide-react";
import { Button } from "@/components/atoms/Button";
import { Heading } from "@/components/atoms/Heading";
import { StatCard } from "@/components/molecules/StatCard";
import { DataTable, StatusCell, AvatarCell } from "@/components/organisms/DataTable";
import { EmptyState } from "@/components/atoms/EmptyState";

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
  pendingDoctors: number;
  approvedDoctors: number;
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
      <div className="flex-1 flex items-center justify-center py-32">
        <div className="w-12 h-12 border-4 border-[var(--primary)] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const kpiCards = [
    {
      label: "Total Revenue",
      value: `${(stats?.totalRevenue || 0).toLocaleString("en-US")} EGP`,
      icon: DollarSign,
      trend: "+12.5%",
    },
    {
      label: "Total Orders",
      value: (stats?.totalOrders || 0).toLocaleString("en-US"),
      icon: ShoppingCart,
      trend: "+5.2%",
    },
    {
      label: "Pending Orders",
      value: (stats?.pendingOrders || 0).toLocaleString("en-US"),
      icon: Clock,
      href: "/admin/orders?status=pending",
    },
    {
      label: "Customers",
      value: (stats?.totalCustomers || 0).toLocaleString("en-US"),
      icon: Users,
      href: "/admin/customers",
    },
    {
      label: "Active Products",
      value: (stats?.activeProducts || 0).toLocaleString("en-US"),
      icon: Package,
    },
    {
      label: "Pending Reviews",
      value: (stats?.pendingReviews || 0).toLocaleString("en-US"),
      icon: Star,
      href: "/admin/reviews",
    },
    {
      label: "Pending Doctors",
      value: (stats?.pendingDoctors || 0).toLocaleString("en-US"),
      icon: Stethoscope,
      href: "/admin/doctors?status=pending",
    },
    {
      label: "Approved Doctors",
      value: (stats?.approvedDoctors || 0).toLocaleString("en-US"),
      icon: Stethoscope,
      href: "/admin/doctors",
    },
  ];

  // Map to DataTable format
  const columns = [
    { key: "order", header: "Order ID" },
    { key: "customer", header: "Customer" },
    { key: "status", header: "Status" },
    { key: "payment", header: "Payment" },
    { key: "total", header: "Total", align: "right" as const },
    { key: "date", header: "Date" },
    { key: "actions", header: "" },
  ];

  const rows = recentOrders.map((order) => ({
    id: order.id,
    cells: {
      order: <span className="font-mono text-sm font-bold text-[var(--on-surface)]">{order.orderNumber}</span>,
      customer: <AvatarCell name={order.customerName} subtitle={order.customerEmail} />,
      status: <StatusCell status={order.status.toUpperCase()} />,
      payment: (
        <span className={`text-xs font-bold ${order.paymentStatus === 'paid' ? 'text-[#32b0b0]' : order.paymentStatus === 'failed' ? 'text-[var(--error)]' : 'text-amber-500'}`}>
          {order.paymentStatus === "paid" ? "Paid" : order.paymentStatus === "failed" ? "Failed" : "Pending"}
        </span>
      ),
      total: `${parseFloat(order.total).toLocaleString("en-US")} EGP`,
      date: <span className="text-xs font-medium text-[var(--outline)]">{new Date(order.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</span>,
      actions: (
        <Button variant="ghost" size="icon" asChild>
           <Link href={`/admin/orders/${order.id}`}>
             <Eye className="h-4 w-4" />
           </Link>
        </Button>
      ),
    },
  }));

  return (
    <div className="space-y-10">
      <div>
        <Heading level={2} className="mb-2">Overview</Heading>
        <p className="text-[var(--outline)] text-sm uppercase tracking-widest font-bold">
          Store Performance Metrics
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {kpiCards.map((kpi, i) => {
          const card = (
            <StatCard
              key={i}
              label={kpi.label}
              value={kpi.value}
              icon={kpi.icon}
              trend={kpi.trend}
            />
          );
          if (kpi.href) {
            return (
              <Link href={kpi.href} key={i} className="block transition-transform hover:-translate-y-1">
                {card}
              </Link>
            );
          }
          return card;
        })}
      </div>

      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Heading level={4}>Recent Orders</Heading>
          <Button variant="outline" asChild>
            <Link href="/admin/orders">View All</Link>
          </Button>
        </div>

        {recentOrders.length === 0 ? (
          <EmptyState
            icon={Package}
            title="No recent orders"
            description="Your recent orders will appear here once customers start purchasing."
          />
        ) : (
          <DataTable columns={columns} rows={rows} />
        )}
      </div>
    </div>
  );
}
