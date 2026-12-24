"use client";

import React, { useState, useEffect } from "react";
import { Button } from "@/components/atoms/Button";
import {
  Loader2,
  Package,
  Clock,
  CheckCircle,
  Truck,
  XCircle,
  Search,
  ChevronDown,
  Eye,
} from "lucide-react";
import Link from "next/link";
import { nextStatuses, type OrderStatus } from "@/lib/order-status";

interface AdminOrder {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  total: string;
  subtotal: string;
  shippingCost: string;
  paymentMethod: string | null;
  paymentStatus: string;
  trackingNumber: string | null;
  createdAt: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string | null;
}

const statusConfig: Record<string, { label: string; color: string; icon: React.ElementType }> = {
  pending: { label: "Pending", color: "bg-amber-50 text-amber-600 border-amber-200", icon: Clock },
  confirmed: { label: "Confirmed", color: "bg-blue-50 text-blue-600 border-blue-200", icon: CheckCircle },
  processing: { label: "Processing", color: "bg-purple-50 text-purple-600 border-purple-200", icon: Package },
  shipped: { label: "Shipped", color: "bg-cyan-50 text-cyan-600 border-cyan-200", icon: Truck },
  delivered: { label: "Delivered", color: "bg-green-50 text-green-600 border-green-200", icon: CheckCircle },
  cancelled: { label: "Cancelled", color: "bg-red-50 text-red-600 border-red-200", icon: XCircle },
};

const statusOptions = [
  { value: "all", label: "All Orders" },
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "processing", label: "Processing" },
  { value: "shipped", label: "Shipped" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("all");
  const [search, setSearch] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [trackingInput, setTrackingInput] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const fetchOrders = async (status?: string) => {
    setIsLoading(true);
    try {
      const url = status && status !== "all"
        ? `/api/admin/orders?status=${status}`
        : "/api/admin/orders";
      const res = await fetch(url);
      const data = await res.json();
      setOrders(data.orders || []);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders(filterStatus);
  }, [filterStatus]);

  const handleStatusUpdate = async (orderId: string, newStatus: OrderStatus) => {
    if (
      newStatus === "cancelled" &&
      !window.confirm(
        "Cancel this order? Its items go back into stock, and it cannot be reopened."
      )
    ) {
      return;
    }
    setUpdatingId(orderId);
    setErrorMsg("");
    try {
      const body: Record<string, string> = { orderId, status: newStatus };
      if (newStatus === "shipped" && trackingInput) {
        body.trackingNumber = trackingInput;
      }

      const res = await fetch("/api/admin/orders", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (res.ok) {
        await fetchOrders(filterStatus);
        setExpandedId(null);
        setTrackingInput("");
      } else {
        const data = await res.json().catch(() => null);
        await fetchOrders(filterStatus);
        setErrorMsg(data?.error ?? "Failed to update order status.");
      }
    } finally {
      setUpdatingId(null);
    }
  };

  const filtered = search
    ? orders.filter(
        (o) =>
          o.orderNumber.toLowerCase().includes(search.toLowerCase()) ||
          o.customerName.toLowerCase().includes(search.toLowerCase()) ||
          o.customerEmail.toLowerCase().includes(search.toLowerCase())
      )
    : orders;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Order Management</h1>
          <p className="text-sm text-slate-500 mt-1">
            {orders.length} orders total
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 flex-wrap">
        {/* Status Tabs */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl overflow-x-auto">
          {statusOptions.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setFilterStatus(opt.value)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                filterStatus === opt.value
                  ? "bg-white text-slate-800 shadow-sm"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search orders..."
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-sm focus:border-[#32b0b0] focus:ring-2 focus:ring-[#32b0b0]/20 outline-none"
          />
        </div>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-medium"
        >
          {errorMsg}
        </div>
      )}

      {/* Orders Table */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-[#32b0b0]" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-100 p-12 text-center">
          <Package className="h-12 w-12 text-slate-200 mx-auto mb-3" />
          <p className="text-slate-500">No orders found</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-100">
                  <th className="text-left px-6 py-4">Order</th>
                  <th className="text-left px-6 py-4">Customer</th>
                  <th className="text-left px-6 py-4">Status</th>
                  <th className="text-left px-6 py-4">Payment</th>
                  <th className="text-right px-6 py-4">Total</th>
                  <th className="text-left px-6 py-4">Date</th>
                  <th className="px-6 py-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.map((order) => {
                  const config = statusConfig[order.status] || statusConfig.pending;
                  const StatusIcon = config.icon;
                  const isExpanded = expandedId === order.id;

                  return (
                    <React.Fragment key={order.id}>
                      <tr
                        key={order.id}
                        className="hover:bg-slate-50/50 transition-colors"
                      >
                        <td className="px-6 py-4">
                          <span className="font-mono text-sm font-semibold text-slate-700">
                            {order.orderNumber}
                          </span>
                          {order.trackingNumber && (
                            <p className="text-[10px] text-slate-400 mt-0.5 font-mono">
                              🚚 {order.trackingNumber}
                            </p>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <p className="text-sm font-medium text-slate-700">
                            {order.customerName}
                          </p>
                          <p className="text-xs text-slate-400">
                            {order.customerEmail}
                          </p>
                          {order.customerPhone && (
                            <p className="text-xs text-slate-400">
                              📞 {order.customerPhone}
                            </p>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border ${config.color}`}
                          >
                            <StatusIcon className="h-3 w-3" />
                            {config.label}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-xs">
                            <p
                              className={`font-semibold ${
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
                            </p>
                            <p className="text-slate-400 mt-0.5">
                              {order.paymentMethod === "cash_on_delivery"
                                ? "COD"
                                : order.paymentMethod || "—"}
                            </p>
                          </div>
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
                                year: "numeric",
                              }
                            )}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="gap-1 text-xs text-[#32b0b0] hover:text-[#32b0b0] hover:bg-[#32b0b0]/10"
                              asChild
                            >
                              <Link href={`/admin/orders/${order.id}`}>
                                <Eye className="h-3.5 w-3.5" />
                                Inspect
                              </Link>
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="gap-1 text-xs"
                              onClick={() =>
                                setExpandedId(isExpanded ? null : order.id)
                              }
                            >
                              Update
                              <ChevronDown
                                className={`h-3 w-3 transition-transform ${
                                  isExpanded ? "rotate-180" : ""
                                }`}
                              />
                            </Button>
                          </div>
                        </td>
                      </tr>

                      {/* Expanded Status Update Row */}
                      {isExpanded && (
                        <tr key={`${order.id}-expand`}>
                          <td colSpan={7} className="px-6 py-4 bg-slate-50/50">
                            <div className="flex items-center gap-3 flex-wrap">
                              <span className="text-xs text-slate-500 font-medium">
                                Update status:
                              </span>
                              {nextStatuses(order.status).length === 0 && (
                                <span className="text-xs text-slate-400">
                                  This order is closed.
                                </span>
                              )}
                              {nextStatuses(order.status).map((s) => (
                                <Button
                                  key={s}
                                  variant="outline"
                                  size="sm"
                                  className="text-xs h-7"
                                  disabled={updatingId === order.id}
                                  onClick={() =>
                                    handleStatusUpdate(order.id, s)
                                  }
                                >
                                  {updatingId === order.id ? (
                                    <Loader2 className="h-3 w-3 animate-spin" />
                                  ) : (
                                    statusConfig[s]?.label || s
                                  )}
                                </Button>
                              ))}

                              {/* Tracking input (shown when shipping) */}
                              {order.status !== "shipped" &&
                                order.status !== "delivered" && (
                                  <div className="flex items-center gap-2 ml-auto">
                                    <input
                                      type="text"
                                      value={trackingInput}
                                      onChange={(e) =>
                                        setTrackingInput(e.target.value)
                                      }
                                      placeholder="Tracking #"
                                      className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs w-40 focus:border-[#32b0b0] outline-none"
                                    />
                                  </div>
                                )}
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
