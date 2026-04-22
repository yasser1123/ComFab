"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
// import { Button } from "@/components/atoms/Button";
import { Heading } from "@/components/atoms/Heading";
import { EmptyState } from "@/components/atoms/EmptyState";
import {
  ShoppingBag,
  Package,
  Clock,
  CheckCircle,
  Truck,
  XCircle,
  ChevronLeft,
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
  total: string;
  createdAt: string;
  items: OrderItem[];
}

const statusConfig: Record<
  string,
  { label: string; color: string; icon: React.ElementType }
> = {
  pending: {
    label: "قيد الانتظار",
    color: "bg-amber-100/50 text-amber-700 border-amber-200",
    icon: Clock,
  },
  confirmed: {
    label: "مؤكد",
    color: "bg-blue-100/50 text-blue-700 border-blue-200",
    icon: CheckCircle,
  },
  processing: {
    label: "قيد التحضير",
    color: "bg-purple-100/50 text-purple-700 border-purple-200",
    icon: Package,
  },
  shipped: {
    label: "تم الشحن",
    color: "bg-[var(--secondary)]/10 text-[var(--secondary)] border-[var(--secondary)]/20",
    icon: Truck,
  },
  delivered: {
    label: "تم التوصيل",
    color: "bg-green-100/50 text-green-700 border-green-200",
    icon: CheckCircle,
  },
  cancelled: {
    label: "ملغي",
    color: "bg-[var(--error-container)]/30 text-[var(--error)] border-[var(--error)]/20",
    icon: XCircle,
  },
};

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch("/api/account/orders")
      .then((res) => res.json())
      .then((data) => setOrders(data.orders || []))
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading) {
    return (
      <div className="flex bg-white rounded-[2rem] border border-[var(--outline-variant)]/10 shadow-sm items-center justify-center p-20 min-h-[400px]">
        <div className="w-10 h-10 border-4 border-[var(--primary)] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <Heading level={2} className="mb-2">طلباتي</Heading>
        <p className="text-sm font-medium text-[var(--on-surface-variant)] uppercase tracking-widest">
          تتبع حالة طلباتك السابقة والحالية
        </p>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white rounded-[2rem] border border-[var(--outline-variant)]/10 py-16 shadow-sm">
           <EmptyState
             icon={ShoppingBag}
             title="لا توجد طلبات بعد"
             description="استكشف منتجاتنا وابدأ التسوق"
             actionLabel="تصفح المنتجات"
             actionHref="/products"
           />
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const config = statusConfig[order.status] || statusConfig.pending;
            const StatusIcon = config.icon;

            return (
              <Link
                key={order.id}
                href={`/account/orders/${order.id}`}
                className="block bg-white rounded-[2rem] border border-[var(--outline-variant)]/10 p-5 md:p-6 shadow-sm hover:shadow-md hover:border-[var(--primary)]/20 transition-all group"
              >
                {/* Header */}
                <div className="flex items-center justify-between mb-5">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-[var(--surface-container-low)] flex items-center justify-center group-hover:bg-[var(--primary)]/10 transition-colors">
                      <Package className="h-6 w-6 text-[var(--primary)]" />
                    </div>
                    <div>
                      <p
                        className="font-black font-headline text-[var(--on-surface)]"
                        dir="ltr"
                      >
                        {order.orderNumber}
                      </p>
                      <p className="text-xs font-semibold uppercase tracking-wider text-[var(--outline)]">
                        {new Date(order.createdAt).toLocaleDateString("ar-EG", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-[10px] font-black tracking-wider uppercase border ${config.color}`}
                    >
                      <StatusIcon className="h-3 w-3" />
                      {config.label}
                    </span>
                    <ChevronLeft className="h-5 w-5 text-[var(--outline-variant)] group-hover:text-[var(--primary)] transition-colors rotate-180 rtl:rotate-0" />
                  </div>
                </div>

                {/* Items Preview */}
                <div className="flex items-center gap-3 mb-4 bg-[var(--surface-container-lowest)] rounded-xl p-3 border border-[var(--outline-variant)]/5">
                  <div className="flex items-center gap-1 text-xs font-bold text-[var(--on-surface-variant)] shrink-0">
                    <ShoppingBag className="h-3.5 w-3.5 text-[var(--outline)]" />
                    {order.items.length} منتج
                    {order.items.length > 1 ? "ات" : ""}
                  </div>
                  <div className="w-1 h-1 rounded-full bg-[var(--outline-variant)] shrink-0" />
                  <div className="flex-1 text-xs font-medium text-[var(--outline)] truncate">
                    {order.items
                      .map((item) => item.productNameSnapshot)
                      .join("، ")}
                  </div>
                </div>

                {/* Total */}
                <div className="flex items-center justify-between pt-4 border-t border-[var(--outline-variant)]/10">
                  <span className="text-xs font-bold uppercase tracking-wider text-[var(--on-surface-variant)]">الإجمالي</span>
                  <span className="font-black text-lg text-[var(--primary)]">
                    {parseFloat(order.total).toLocaleString("ar-EG")} ج.م
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
