"use client";

import { useState, useEffect, use } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Loader2,
  ArrowRight,
  Package,
  Clock,
  CheckCircle,
  Truck,
  XCircle,
  MapPin,
  CreditCard,
  ShoppingBag,
} from "lucide-react";

interface OrderItem {
  id: string;
  productNameSnapshot: string;
  sizeLabelSnapshot: string | null;
  unitPriceSnapshot: string;
  quantity: number;
}

interface Order {
  id: string;
  orderNumber: string;
  status: string;
  subtotal: string;
  shippingCost: string;
  tax: string;
  total: string;
  paymentMethod: string | null;
  paymentStatus: string;
  trackingNumber: string | null;
  createdAt: string;
  updatedAt: string;
  items: OrderItem[];
}

const TIMELINE_STEPS = [
  {
    key: "pending",
    label: "تم استلام الطلب",
    icon: Clock,
    color: "amber",
  },
  {
    key: "confirmed",
    label: "تأكيد الطلب",
    icon: CheckCircle,
    color: "blue",
  },
  {
    key: "processing",
    label: "قيد التحضير",
    icon: Package,
    color: "purple",
  },
  {
    key: "shipped",
    label: "تم الشحن",
    icon: Truck,
    color: "cyan",
  },
  {
    key: "delivered",
    label: "تم التوصيل",
    icon: CheckCircle,
    color: "green",
  },
];

const statusOrder = ["pending", "confirmed", "processing", "shipped", "delivered"];

export default function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/account/orders/${id}`)
      .then((res) => res.json())
      .then((data) => setOrder(data.order || null))
      .finally(() => setIsLoading(false));
  }, [id]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-[#32b0b0]" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="text-center py-20">
        <h2 className="text-xl font-bold mb-2">الطلب غير موجود</h2>
        <p className="text-sm text-slate-400 mb-6">
          لم يتم العثور على هذا الطلب
        </p>
        <Button asChild>
          <Link href="/account/orders">العودة للطلبات</Link>
        </Button>
      </div>
    );
  }

  const isCancelled = order.status === "cancelled";
  const currentStepIndex = statusOrder.indexOf(order.status);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/account/orders">
            <ArrowRight className="h-5 w-5 rotate-180 rtl:rotate-0" />
          </Link>
        </Button>
        <div>
          <h2 className="text-xl font-bold">تفاصيل الطلب</h2>
          <p className="text-sm text-slate-400" dir="ltr">
            {order.orderNumber}
          </p>
        </div>
      </div>

      {/* Status Timeline */}
      <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
        <h3 className="font-bold mb-6">حالة الطلب</h3>

        {isCancelled ? (
          <div className="flex items-center gap-3 p-4 rounded-xl bg-red-50 border border-red-200">
            <XCircle className="h-6 w-6 text-red-500" />
            <div>
              <p className="font-semibold text-red-600">تم إلغاء الطلب</p>
              <p className="text-xs text-red-400">
                {new Date(order.updatedAt).toLocaleDateString("ar-EG", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </p>
            </div>
          </div>
        ) : (
          <div className="relative">
            {/* Timeline Line */}
            <div className="absolute start-[18px] top-5 bottom-5 w-0.5 bg-slate-100" />
            <div
              className="absolute start-[18px] top-5 w-0.5 bg-gradient-to-b from-[#32b0b0] to-[#2a9090] transition-all duration-500"
              style={{
                height: `${(currentStepIndex / (TIMELINE_STEPS.length - 1)) * 100}%`,
                maxHeight: "calc(100% - 40px)",
              }}
            />

            {/* Steps */}
            <div className="space-y-8 relative">
              {TIMELINE_STEPS.map((step, index) => {
                const isCompleted = index <= currentStepIndex;
                const isCurrent = index === currentStepIndex;
                const StepIcon = step.icon;

                return (
                  <div key={step.key} className="flex items-start gap-4">
                    <div
                      className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-all border-2 ${
                        isCurrent
                          ? "border-[#32b0b0] bg-[#32b0b0] text-white shadow-lg shadow-[#32b0b0]/30"
                          : isCompleted
                          ? "border-[#32b0b0] bg-[#32b0b0]/10 text-[#32b0b0]"
                          : "border-slate-200 bg-white text-slate-300"
                      }`}
                    >
                      <StepIcon className="h-4 w-4" />
                    </div>
                    <div className="pt-1.5">
                      <p
                        className={`font-semibold text-sm ${
                          isCompleted ? "text-slate-900" : "text-slate-400"
                        }`}
                      >
                        {step.label}
                      </p>
                      {isCurrent && (
                        <p className="text-xs text-[#32b0b0] font-medium mt-0.5">
                          الحالة الحالية
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Tracking Number */}
        {order.trackingNumber && (
          <div className="mt-6 p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center gap-3">
            <Truck className="h-4 w-4 text-[#32b0b0]" />
            <div className="text-sm">
              <span className="text-slate-500">رقم التتبع: </span>
              <span className="font-semibold" dir="ltr">
                {order.trackingNumber}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Order Items */}
      <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <ShoppingBag className="h-4 w-4 text-[#32b0b0]" />
          <h3 className="font-bold">المنتجات ({order.items.length})</h3>
        </div>

        <div className="divide-y divide-slate-50">
          {order.items.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between py-3"
            >
              <div>
                <p className="font-medium text-sm">
                  {item.productNameSnapshot}
                </p>
                <p className="text-xs text-slate-400 mt-0.5">
                  {item.sizeLabelSnapshot && `المقاس: ${item.sizeLabelSnapshot}`}
                  {item.sizeLabelSnapshot && " · "}
                  الكمية: {item.quantity}
                </p>
              </div>
              <p className="font-semibold text-sm">
                {(
                  parseFloat(item.unitPriceSnapshot) * item.quantity
                ).toLocaleString("ar-EG")}{" "}
                ج.م
              </p>
            </div>
          ))}
        </div>

        {/* Totals */}
        <div className="mt-4 pt-4 border-t border-slate-100 space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-slate-500">المجموع الفرعي</span>
            <span>
              {parseFloat(order.subtotal).toLocaleString("ar-EG")} ج.م
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">الشحن</span>
            <span
              className={
                parseFloat(order.shippingCost) === 0
                  ? "text-green-500 font-medium"
                  : ""
              }
            >
              {parseFloat(order.shippingCost) === 0
                ? "مجاني"
                : `${parseFloat(order.shippingCost).toLocaleString("ar-EG")} ج.م`}
            </span>
          </div>
          <div className="h-px bg-slate-100" />
          <div className="flex justify-between font-bold text-base">
            <span>الإجمالي</span>
            <span className="gradient-text">
              {parseFloat(order.total).toLocaleString("ar-EG")} ج.م
            </span>
          </div>
        </div>
      </div>

      {/* Payment Info */}
      <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-3">
          <CreditCard className="h-4 w-4 text-[#32b0b0]" />
          <h3 className="font-bold">معلومات الدفع</h3>
        </div>
        <div className="text-sm space-y-1 text-slate-600">
          <p>
            طريقة الدفع:{" "}
            {order.paymentMethod === "cash_on_delivery"
              ? "💵 الدفع عند الاستلام"
              : order.paymentMethod}
          </p>
          <p>
            حالة الدفع:{" "}
            <span
              className={`font-semibold ${
                order.paymentStatus === "paid"
                  ? "text-green-600"
                  : order.paymentStatus === "failed"
                  ? "text-red-600"
                  : "text-amber-600"
              }`}
            >
              {order.paymentStatus === "pending"
                ? "قيد الانتظار"
                : order.paymentStatus === "paid"
                ? "تم الدفع"
                : order.paymentStatus === "failed"
                ? "فشل الدفع"
                : "مسترجع"}
            </span>
          </p>
        </div>
      </div>

      {/* Order Date */}
      <div className="text-xs text-slate-400 text-center">
        تم الطلب في{" "}
        {new Date(order.createdAt).toLocaleDateString("ar-EG", {
          year: "numeric",
          month: "long",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        })}
      </div>
    </div>
  );
}
