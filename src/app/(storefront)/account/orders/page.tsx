"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Loader2,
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
    color: "bg-amber-50 text-amber-600 border-amber-200",
    icon: Clock,
  },
  confirmed: {
    label: "مؤكد",
    color: "bg-blue-50 text-blue-600 border-blue-200",
    icon: CheckCircle,
  },
  processing: {
    label: "قيد التحضير",
    color: "bg-purple-50 text-purple-600 border-purple-200",
    icon: Package,
  },
  shipped: {
    label: "تم الشحن",
    color: "bg-cyan-50 text-cyan-600 border-cyan-200",
    icon: Truck,
  },
  delivered: {
    label: "تم التوصيل",
    color: "bg-green-50 text-green-600 border-green-200",
    icon: CheckCircle,
  },
  cancelled: {
    label: "ملغي",
    color: "bg-red-50 text-red-600 border-red-200",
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
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-[#32b0b0]" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold">طلباتي</h2>
        <p className="text-sm text-slate-400 mt-1">
          تتبع حالة طلباتك السابقة والحالية
        </p>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-100 p-12 text-center shadow-sm">
          <div className="w-16 h-16 rounded-full bg-slate-50 flex items-center justify-center mx-auto mb-4">
            <ShoppingBag className="h-8 w-8 text-slate-300" />
          </div>
          <h3 className="font-bold text-lg mb-2">لا توجد طلبات بعد</h3>
          <p className="text-sm text-slate-400 mb-6">
            استكشف منتجاتنا وابدأ التسوق
          </p>
          <Button asChild>
            <Link href="/products">تصفح المنتجات</Link>
          </Button>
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
                className="block bg-white rounded-2xl border border-slate-100 p-5 shadow-sm hover:shadow-md hover:border-[#32b0b0]/20 transition-all group"
              >
                {/* Header */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl gradient-section flex items-center justify-center">
                      <Package className="h-5 w-5 text-[#32b0b0]" />
                    </div>
                    <div>
                      <p
                        className="font-bold text-sm"
                        dir="ltr"
                      >
                        {order.orderNumber}
                      </p>
                      <p className="text-xs text-slate-400">
                        {new Date(order.createdAt).toLocaleDateString("ar-EG", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${config.color}`}
                    >
                      <StatusIcon className="h-3.5 w-3.5" />
                      {config.label}
                    </span>
                    <ChevronLeft className="h-4 w-4 text-slate-300 group-hover:text-[#32b0b0] transition-colors rotate-180 rtl:rotate-0" />
                  </div>
                </div>

                {/* Items Preview */}
                <div className="flex items-center gap-3 mb-3">
                  <div className="flex items-center gap-1 text-xs text-slate-500">
                    <ShoppingBag className="h-3.5 w-3.5" />
                    {order.items.length} منتج
                    {order.items.length > 1 ? "ات" : ""}
                  </div>
                  <div className="text-xs text-slate-400">—</div>
                  <div className="flex-1 text-xs text-slate-500 truncate">
                    {order.items
                      .map((item) => item.productNameSnapshot)
                      .join("، ")}
                  </div>
                </div>

                {/* Total */}
                <div className="flex items-center justify-between pt-3 border-t border-slate-50">
                  <span className="text-xs text-slate-400">الإجمالي</span>
                  <span className="font-bold gradient-text">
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
