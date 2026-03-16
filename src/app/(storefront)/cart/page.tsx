"use client";

import { useCartStore } from "@/lib/stores/cart.store";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import {
  ShoppingBag,
  Minus,
  Plus,
  Trash2,
  ArrowLeft,
  ShieldCheck,
  Truck,
  RotateCcw,
} from "lucide-react";

export default function CartPage() {
  const { items, updateQuantity, removeItem, clearCart, totalItems, subtotal } =
    useCartStore();

  const count = totalItems();
  const total = subtotal();
  const shippingCost = total >= 1000 ? 0 : 50;
  const grandTotal = total + shippingCost;

  if (items.length === 0) {
    return (
      <main className="min-h-screen">
        <div className="container mx-auto px-4 py-20">
          <div className="max-w-md mx-auto text-center">
            <div className="w-24 h-24 rounded-full gradient-section flex items-center justify-center mx-auto mb-8">
              <ShoppingBag className="h-12 w-12 text-[#32b0b0]/40" />
            </div>
            <h1 className="text-2xl font-extrabold mb-3">سلة التسوق فارغة</h1>
            <p className="text-slate-500 mb-8 leading-relaxed">
              لم تقم بإضافة أي منتجات إلى سلة التسوق بعد.
              <br />
              تصفح منتجاتنا واختر ما يناسبك!
            </p>
            <Button size="lg" asChild>
              <Link href="/products">تصفح المنتجات</Link>
            </Button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50/50">
      {/* Header */}
      <div className="gradient-hero text-white py-10">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-3 mb-2">
            <Link
              href="/products"
              className="text-white/60 hover:text-white transition-colors"
            >
              <ArrowLeft className="h-5 w-5 rotate-180 rtl:rotate-0" />
            </Link>
            <h1 className="text-2xl md:text-3xl font-extrabold">سلة التسوق</h1>
          </div>
          <p className="text-white/60 text-sm">{count} منتج في السلة</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {/* Clear all button */}
            <div className="flex items-center justify-between mb-2">
              <h2 className="font-bold text-lg">المنتجات ({count})</h2>
              <button
                onClick={clearCart}
                className="text-sm text-red-400 hover:text-red-500 font-medium transition-colors flex items-center gap-1"
              >
                <Trash2 className="h-3.5 w-3.5" />
                مسح الكل
              </button>
            </div>

            {items.map((item) => (
              <div
                key={item.sizeId}
                className="bg-white rounded-2xl border border-slate-100 p-5 flex gap-5 hover:shadow-md hover:shadow-[#32b0b0]/5 transition-all group"
              >
                {/* Image */}
                <div className="w-24 h-24 md:w-28 md:h-28 rounded-xl overflow-hidden bg-gradient-to-br from-slate-50 to-slate-100 border border-slate-100 shrink-0 flex items-center justify-center">
                  {item.productImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.productImage}
                      alt={item.productNameAr}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-4xl opacity-20">🏥</span>
                  )}
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <Link
                        href={`/products/${item.productSlug}`}
                        className="font-bold text-slate-800 hover:text-[#1e9090] transition-colors line-clamp-1"
                      >
                        {item.productNameAr || item.productName}
                      </Link>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs px-2.5 py-1 rounded-lg bg-[#32b0b0]/10 text-[#1e9090] font-semibold">
                          {item.sizeLabel}
                        </span>
                        <span className="text-xs text-slate-400">
                          {item.unitPrice.toLocaleString("ar-EG")} ج.م / قطعة
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={() => removeItem(item.sizeId)}
                      className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-300 hover:text-red-400 hover:bg-red-50 transition-all"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between mt-4">
                    {/* Quantity */}
                    <div className="flex items-center gap-1 bg-slate-50 rounded-xl border border-slate-200">
                      <button
                        className="w-9 h-9 flex items-center justify-center hover:text-[#32b0b0] transition-colors disabled:opacity-30"
                        onClick={() =>
                          updateQuantity(item.sizeId, item.quantity - 1)
                        }
                        disabled={item.quantity <= 1}
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-9 text-center font-bold text-sm">
                        {item.quantity}
                      </span>
                      <button
                        className="w-9 h-9 flex items-center justify-center hover:text-[#32b0b0] transition-colors disabled:opacity-30"
                        onClick={() =>
                          updateQuantity(item.sizeId, item.quantity + 1)
                        }
                        disabled={item.quantity >= item.stock}
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    {/* Line Total */}
                    <span className="font-extrabold gradient-text text-lg">
                      {(item.unitPrice * item.quantity).toLocaleString("ar-EG")}{" "}
                      ج.م
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Summary Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-5">
              {/* Order Summary Card */}
              <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
                <h3 className="font-bold text-lg mb-5">ملخص الطلب</h3>

                <div className="space-y-3 mb-5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-500">
                      المجموع الفرعي ({count} منتج)
                    </span>
                    <span className="font-semibold">
                      {total.toLocaleString("ar-EG")} ج.م
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-500">الشحن</span>
                    <span
                      className={`font-semibold ${
                        shippingCost === 0 ? "text-green-500" : ""
                      }`}
                    >
                      {shippingCost === 0
                        ? "مجاني 🎉"
                        : `${shippingCost.toLocaleString("ar-EG")} ج.م`}
                    </span>
                  </div>

                  <div className="h-px bg-slate-100" />

                  <div className="flex items-center justify-between">
                    <span className="font-bold">الإجمالي</span>
                    <span className="text-xl font-extrabold gradient-text">
                      {grandTotal.toLocaleString("ar-EG")} ج.م
                    </span>
                  </div>
                </div>

                {/* Free Shipping Progress */}
                {total < 1000 && (
                  <div className="mb-5 p-3 rounded-xl bg-[#32b0b0]/5 border border-[#32b0b0]/10">
                    <p className="text-xs text-[#1e9090] font-medium mb-2">
                      أضف{" "}
                      <span className="font-bold">
                        {(1000 - total).toLocaleString("ar-EG")} ج.م
                      </span>{" "}
                      للحصول على شحن مجاني 🚚
                    </p>
                    <div className="w-full bg-[#32b0b0]/10 rounded-full h-2">
                      <div
                        className="gradient-primary h-2 rounded-full transition-all duration-500"
                        style={{ width: `${Math.min((total / 1000) * 100, 100)}%` }}
                      />
                    </div>
                  </div>
                )}

                <Button size="lg" className="w-full gap-2" asChild>
                  <Link href="/checkout">إتمام الطلب</Link>
                </Button>

                <Button
                  variant="ghost"
                  className="w-full mt-2"
                  asChild
                >
                  <Link href="/products">متابعة التسوق</Link>
                </Button>
              </div>

              {/* Trust Badges */}
              <div className="grid grid-cols-3 gap-3">
                {[
                  {
                    icon: ShieldCheck,
                    label: "دفع آمن",
                  },
                  {
                    icon: Truck,
                    label: "شحن سريع",
                  },
                  {
                    icon: RotateCcw,
                    label: "إرجاع مجاني",
                  },
                ].map((badge) => (
                  <div
                    key={badge.label}
                    className="flex flex-col items-center gap-2 p-3 rounded-xl bg-white border border-slate-100 text-center"
                  >
                    <badge.icon className="h-5 w-5 text-[#32b0b0]" />
                    <span className="text-xs font-medium text-slate-500">
                      {badge.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
