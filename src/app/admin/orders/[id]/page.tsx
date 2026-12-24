"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/atoms/Button";
import {
  ArrowLeft,
  Loader2,
  Package,
  Clock,
  CheckCircle,
  Truck,
  XCircle,
  CreditCard,
  MapPin,
  User,
  Hash,
  RefreshCw,
  AlertCircle,
} from "lucide-react";
import Link from "next/link";
import { ORDER_STATUSES, canChangeStatus, type OrderStatus } from "@/lib/order-status";

interface OrderItem {
  id: string;
  productNameSnapshot: string;
  sizeLabelSnapshot: string | null;
  unitPriceSnapshot: string;
  quantity: number;
}

interface OrderDetail {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  subtotal: string;
  shippingCost: string;
  tax: string;
  discountTotal: string;
  total: string;
  paymentMethod: string | null;
  paymentStatus: string;
  trackingNumber: string | null;
  createdAt: string;
  updatedAt: string;
  customerName: string | null;
  customerPhone: string | null;
  customerEmail: string | null;
  addressLine1: string | null;
  addressLine2: string | null;
  addressCity: string | null;
  addressState: string | null;
  addressZip: string | null;
  addressCountry: string | null;
  items: OrderItem[];
}

const statusConfig: Record<string, { label: string; color: string; icon: React.ElementType }> = {
  pending:    { label: "Pending",    color: "bg-amber-50 text-amber-700 border-amber-200",   icon: Clock },
  confirmed:  { label: "Confirmed",  color: "bg-blue-50 text-blue-700 border-blue-200",      icon: CheckCircle },
  processing: { label: "Processing", color: "bg-purple-50 text-purple-700 border-purple-200", icon: Package },
  shipped:    { label: "Shipped",    color: "bg-cyan-50 text-cyan-700 border-cyan-200",       icon: Truck },
  delivered:  { label: "Delivered",  color: "bg-green-50 text-green-700 border-green-200",   icon: CheckCircle },
  cancelled:  { label: "Cancelled",  color: "bg-red-50 text-red-700 border-red-200",         icon: XCircle },
};

const paymentStatusConfig: Record<string, { label: string; color: string }> = {
  pending:  { label: "Pending",  color: "bg-amber-50 text-amber-700 border-amber-200" },
  paid:     { label: "Paid",     color: "bg-green-50 text-green-700 border-green-200" },
  failed:   { label: "Failed",   color: "bg-red-50 text-red-700 border-red-200" },
  refunded: { label: "Refunded", color: "bg-slate-50 text-slate-700 border-slate-200" },
};

const PAYMENT_STATUSES = ["pending", "paid", "failed", "refunded"];

export default function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const router = useRouter();
  const [id, setId] = useState<string | null>(null);
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [updatingPayment, setUpdatingPayment] = useState(false);
  const [trackingInput, setTrackingInput] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  // Resolve params
  useEffect(() => {
    params.then(({ id: resolvedId }) => setId(resolvedId));
  }, [params]);

  const fetchOrder = async (orderId: string) => {
    setIsLoading(true);
    setErrorMsg("");
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`);
      if (res.status === 404) { setNotFound(true); return; }
      const data = await res.json();
      setOrder(data.order);
      setTrackingInput(data.order.trackingNumber ?? "");
    } catch {
      setErrorMsg("Failed to load order.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (id) fetchOrder(id);
  }, [id]);

  const showSuccess = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(""), 3000);
  };

  const handleStatusUpdate = async (newStatus: OrderStatus) => {
    if (!order || !id) return;
    if (
      newStatus === "cancelled" &&
      !window.confirm(
        "Cancel this order? Its items go back into stock, and it cannot be reopened."
      )
    ) {
      return;
    }
    setUpdatingStatus(true);
    setErrorMsg("");
    try {
      const body: Record<string, string> = { status: newStatus };
      if (trackingInput) body.trackingNumber = trackingInput;

      const res = await fetch(`/api/admin/orders/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        // Refused usually means someone else has moved the order on. Show where
        // it is now, next to the reason.
        await fetchOrder(id);
        setErrorMsg(data?.error ?? "Failed to update order status.");
        return;
      }
      await fetchOrder(id);
      showSuccess(`Order status updated to "${statusConfig[newStatus]?.label ?? newStatus}"`);
    } catch {
      setErrorMsg("Failed to update order status.");
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handlePaymentUpdate = async (newPaymentStatus: string) => {
    if (!order || !id) return;
    setUpdatingPayment(true);
    setErrorMsg("");
    try {
      const res = await fetch(`/api/admin/orders/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentStatus: newPaymentStatus }),
      });

      if (!res.ok) throw new Error("Update failed");
      await fetchOrder(id);
      showSuccess(`Payment status updated to "${paymentStatusConfig[newPaymentStatus]?.label ?? newPaymentStatus}"`);
    } catch {
      setErrorMsg("Failed to update payment status.");
    } finally {
      setUpdatingPayment(false);
    }
  };

  // ── Render states ────────────────────────────────────────────────────────────

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-32">
        <Loader2 className="h-8 w-8 animate-spin text-[#32b0b0]" />
      </div>
    );
  }

  if (notFound || !order) {
    return (
      <div className="flex flex-col items-center justify-center py-32 gap-4">
        <AlertCircle className="h-12 w-12 text-slate-300" />
        <p className="text-slate-500">Order not found.</p>
        <Button variant="outline" onClick={() => router.push("/admin/orders")}>
          Back to Orders
        </Button>
      </div>
    );
  }

  const statusCfg = statusConfig[order.status] ?? statusConfig.pending;
  const StatusIcon = statusCfg.icon;
  const paymentCfg = paymentStatusConfig[order.paymentStatus] ?? paymentStatusConfig.pending;

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-16">
      {/* Back + Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/admin/orders">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-slate-800 font-mono">
            {order.orderNumber}
          </h1>
          <p className="text-sm text-slate-500">
            {new Date(order.createdAt).toLocaleString("en-US", {
              dateStyle: "full",
              timeStyle: "short",
            })}
          </p>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border ${statusCfg.color}`}>
            <StatusIcon className="h-3.5 w-3.5" />
            {statusCfg.label}
          </span>
          <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border ${paymentCfg.color}`}>
            <CreditCard className="h-3.5 w-3.5" />
            {paymentCfg.label}
          </span>
        </div>
      </div>

      {/* Success / Error banners */}
      {successMsg && (
        <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-green-50 border border-green-200 text-green-700 text-sm font-medium">
          <CheckCircle className="h-4 w-4 shrink-0" />
          {successMsg}
        </div>
      )}
      {errorMsg && (
        <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-medium">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* LEFT: Order Items + Pricing */}
        <div className="lg:col-span-2 space-y-6">
          {/* Items */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-2">
              <Package className="h-4 w-4 text-slate-400" />
              <h2 className="font-semibold text-slate-700">Order Items</h2>
            </div>
            <div className="divide-y divide-slate-50">
              {order.items.map((item) => (
                <div key={item.id} className="px-6 py-4 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-700">{item.productNameSnapshot}</p>
                    {item.sizeLabelSnapshot && (
                      <p className="text-xs text-slate-400 mt-0.5">Size: {item.sizeLabelSnapshot}</p>
                    )}
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-slate-800">
                      {(parseFloat(item.unitPriceSnapshot) * item.quantity).toLocaleString("en-US")} EGP
                    </p>
                    <p className="text-xs text-slate-400">
                      {parseFloat(item.unitPriceSnapshot).toLocaleString("en-US")} × {item.quantity}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Pricing summary */}
            <div className="px-6 py-4 bg-slate-50/60 border-t border-slate-100 space-y-2">
              <div className="flex justify-between text-sm text-slate-500">
                <span>Subtotal</span>
                <span>{parseFloat(order.subtotal).toLocaleString("en-US")} EGP</span>
              </div>
              {parseFloat(order.discountTotal) > 0 && (
                <div className="flex justify-between text-sm text-emerald-600">
                  <span>Doctor discount</span>
                  <span>-{parseFloat(order.discountTotal).toLocaleString("en-US")} EGP</span>
                </div>
              )}
              <div className="flex justify-between text-sm text-slate-500">
                <span>Shipping</span>
                <span>{parseFloat(order.shippingCost).toLocaleString("en-US")} EGP</span>
              </div>
              {parseFloat(order.tax) > 0 && (
                <div className="flex justify-between text-sm text-slate-500">
                  <span>Tax</span>
                  <span>{parseFloat(order.tax).toLocaleString("en-US")} EGP</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-slate-800 pt-2 border-t border-slate-200">
                <span>Total</span>
                <span>{parseFloat(order.total).toLocaleString("en-US")} EGP</span>
              </div>
            </div>
          </div>

          {/* Order Status Update */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-2">
              <RefreshCw className="h-4 w-4 text-slate-400" />
              <h2 className="font-semibold text-slate-700">Update Order Status</h2>
            </div>
            <div className="px-6 py-5 space-y-4">
              <div className="flex flex-wrap gap-2">
                {ORDER_STATUSES.map((s) => {
                  const cfg = statusConfig[s];
                  const Icon = cfg.icon;
                  const isCurrent = order.status === s;
                  return (
                    <button
                      key={s}
                      disabled={updatingStatus || !canChangeStatus(order.status, s)}
                      onClick={() => handleStatusUpdate(s)}
                      className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-all ${
                        isCurrent
                          ? `${cfg.color} opacity-80 cursor-default`
                          : "bg-white text-slate-600 border-slate-200 hover:border-[#32b0b0] hover:text-[#32b0b0]"
                      } disabled:opacity-50`}
                    >
                      {updatingStatus && !isCurrent ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        <Icon className="h-3 w-3" />
                      )}
                      {cfg.label}
                      {isCurrent && " ✓"}
                    </button>
                  );
                })}
              </div>

              {/* Tracking number */}
              <div className="flex items-center gap-3">
                <Hash className="h-4 w-4 text-slate-400 shrink-0" />
                <input
                  type="text"
                  value={trackingInput}
                  onChange={(e) => setTrackingInput(e.target.value)}
                  placeholder="Tracking number (optional)"
                  className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-sm focus:border-[#32b0b0] focus:ring-2 focus:ring-[#32b0b0]/20 outline-none"
                />
                {trackingInput && trackingInput !== (order.trackingNumber ?? "") && (
                  <Button
                    size="sm"
                    disabled={updatingStatus}
                    onClick={() => handleStatusUpdate(order.status)}
                    className="text-xs"
                  >
                    {updatingStatus ? <Loader2 className="h-3 w-3 animate-spin" /> : "Save"}
                  </Button>
                )}
              </div>
            </div>
          </div>

          {/* Payment Status Update */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-slate-400" />
              <h2 className="font-semibold text-slate-700">Update Payment Status</h2>
            </div>
            <div className="px-6 py-5">
              <div className="flex flex-wrap gap-2">
                {PAYMENT_STATUSES.map((ps) => {
                  const cfg = paymentStatusConfig[ps];
                  const isCurrent = order.paymentStatus === ps;
                  return (
                    <button
                      key={ps}
                      disabled={isCurrent || updatingPayment}
                      onClick={() => handlePaymentUpdate(ps)}
                      className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-all ${
                        isCurrent
                          ? `${cfg.color} opacity-80 cursor-default`
                          : "bg-white text-slate-600 border-slate-200 hover:border-[#32b0b0] hover:text-[#32b0b0]"
                      } disabled:opacity-50`}
                    >
                      {updatingPayment && !isCurrent ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        <CreditCard className="h-3 w-3" />
                      )}
                      {cfg.label}
                      {isCurrent && " ✓"}
                    </button>
                  );
                })}
              </div>
              <p className="text-xs text-slate-400 mt-3">
                Payment method: <span className="font-medium text-slate-600">
                  {order.paymentMethod === "cash_on_delivery" ? "Cash on Delivery" : order.paymentMethod || "—"}
                </span>
              </p>
            </div>
          </div>
        </div>

        {/* RIGHT: Customer + Address */}
        <div className="space-y-6">
          {/* Customer */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-2">
              <User className="h-4 w-4 text-slate-400" />
              <h2 className="font-semibold text-slate-700">Customer</h2>
            </div>
            <div className="px-6 py-4 space-y-2">
              <p className="text-sm font-semibold text-slate-800">{order.customerName || "—"}</p>
              {order.customerPhone && (
                <a
                  href={`tel:${order.customerPhone}`}
                  className="block text-sm font-medium text-[#32b0b0] hover:underline"
                >
                  {order.customerPhone}
                </a>
              )}
              <p className="text-sm text-slate-500">{order.customerEmail || "—"}</p>
            </div>
          </div>

          {/* Shipping Address */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-2">
              <MapPin className="h-4 w-4 text-slate-400" />
              <h2 className="font-semibold text-slate-700">Shipping Address</h2>
            </div>
            <div className="px-6 py-4 text-sm text-slate-600 space-y-1 leading-relaxed">
              {order.addressLine1 ? (
                <>
                  <p>{order.addressLine1}</p>
                  {order.addressLine2 && <p>{order.addressLine2}</p>}
                  <p>{[order.addressCity, order.addressState, order.addressZip].filter(Boolean).join(", ")}</p>
                  {order.addressCountry && <p className="text-slate-400">{order.addressCountry}</p>}
                </>
              ) : (
                <p className="text-slate-400 italic">No address on file</p>
              )}
            </div>
          </div>

          {/* Tracking */}
          {order.trackingNumber && (
            <div className="bg-cyan-50 rounded-2xl border border-cyan-100 px-6 py-4">
              <div className="flex items-center gap-2 mb-1">
                <Truck className="h-4 w-4 text-cyan-600" />
                <span className="text-xs font-bold uppercase tracking-widest text-cyan-600">Tracking</span>
              </div>
              <p className="font-mono text-sm font-semibold text-cyan-800">{order.trackingNumber}</p>
            </div>
          )}

          {/* Meta */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm px-6 py-4 space-y-3 text-xs text-slate-400">
            <div className="flex justify-between">
              <span>Order ID</span>
              <span className="font-mono text-slate-600">{order.id.slice(0, 8)}…</span>
            </div>
            <div className="flex justify-between">
              <span>Created</span>
              <span>{new Date(order.createdAt).toLocaleDateString("en-US")}</span>
            </div>
            <div className="flex justify-between">
              <span>Updated</span>
              <span>{new Date(order.updatedAt).toLocaleDateString("en-US")}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
