"use client";

import { useCartStore } from "@/lib/stores/cart.store";
import { X, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useEffect, useRef } from "react";

export function CartDrawer() {
  const {
    items,
    isOpen,
    closeDrawer,
    updateQuantity,
    removeItem,
    totalItems,
    subtotal,
  } = useCartStore();

  const drawerRef = useRef<HTMLDivElement>(null);

  // Close on escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeDrawer();
    };
    if (isOpen) {
      document.addEventListener("keydown", handleEscape);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [isOpen, closeDrawer]);

  if (!isOpen) return null;

  const count = totalItems();
  const total = subtotal();

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[60] transition-opacity"
        onClick={closeDrawer}
      />

      {/* Drawer */}
      <div
        ref={drawerRef}
        className="fixed top-0 end-0 h-full w-full max-w-md bg-white shadow-2xl z-[70] flex flex-col animate-slide-in-right"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
              <ShoppingBag className="h-5 w-5 text-white" />
            </div>
            <div>
              <h2 className="font-bold text-lg">سلة التسوق</h2>
              <p className="text-xs text-slate-400">{count} منتج</p>
            </div>
          </div>
          <button
            onClick={closeDrawer}
            className="w-10 h-10 rounded-xl border border-slate-200 flex items-center justify-center hover:bg-slate-50 transition-colors"
          >
            <X className="h-5 w-5 text-slate-400" />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center py-20">
              <div className="w-20 h-20 rounded-full gradient-section flex items-center justify-center mb-6">
                <ShoppingBag className="h-10 w-10 text-[#32b0b0]/40" />
              </div>
              <h3 className="font-bold text-lg mb-2">سلة التسوق فارغة</h3>
              <p className="text-sm text-slate-400 mb-6 max-w-xs">
                ابدأ بإضافة المنتجات التي تحتاجها إلى سلة التسوق
              </p>
              <Button variant="outline" onClick={closeDrawer} asChild>
                <Link href="/products">تصفح المنتجات</Link>
              </Button>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.sizeId}
                className="flex gap-4 p-4 rounded-2xl bg-slate-50/70 border border-slate-100 hover:border-[#32b0b0]/20 transition-all group"
              >
                {/* Image */}
                <div className="w-20 h-20 rounded-xl overflow-hidden bg-white border border-slate-100 shrink-0 flex items-center justify-center">
                  {item.productImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.productImage}
                      alt={item.productNameAr}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-3xl opacity-20">🏥</span>
                  )}
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0">
                  <h4 className="font-semibold text-sm text-slate-800 line-clamp-1 mb-1">
                    {item.productNameAr || item.productName}
                  </h4>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs px-2 py-0.5 rounded-md bg-[#32b0b0]/10 text-[#1e9090] font-medium">
                      {item.sizeLabel}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    {/* Quantity Controls */}
                    <div className="flex items-center gap-1 bg-white rounded-lg border border-slate-200">
                      <button
                        className="w-8 h-8 flex items-center justify-center hover:text-[#32b0b0] transition-colors disabled:opacity-30"
                        onClick={() =>
                          updateQuantity(item.sizeId, item.quantity - 1)
                        }
                        disabled={item.quantity <= 1}
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-8 text-center text-sm font-semibold">
                        {item.quantity}
                      </span>
                      <button
                        className="w-8 h-8 flex items-center justify-center hover:text-[#32b0b0] transition-colors disabled:opacity-30"
                        onClick={() =>
                          updateQuantity(item.sizeId, item.quantity + 1)
                        }
                        disabled={item.quantity >= item.stock}
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    {/* Price */}
                    <span className="font-bold text-sm gradient-text">
                      {(item.unitPrice * item.quantity).toLocaleString("ar-EG")}{" "}
                      ج.م
                    </span>
                  </div>
                </div>

                {/* Remove */}
                <button
                  className="self-start w-8 h-8 rounded-lg flex items-center justify-center text-slate-300 hover:text-red-400 hover:bg-red-50 transition-all opacity-0 group-hover:opacity-100"
                  onClick={() => removeItem(item.sizeId)}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-slate-100 px-6 py-5 space-y-4 bg-white">
            {/* Subtotal */}
            <div className="flex items-center justify-between">
              <span className="text-slate-500 text-sm">المجموع الفرعي</span>
              <span className="font-bold text-lg">
                {total.toLocaleString("ar-EG")} ج.م
              </span>
            </div>

            {/* Free shipping hint */}
            {total < 1000 && (
              <div className="text-xs text-center px-4 py-2 rounded-lg bg-[#32b0b0]/5 text-[#1e9090]">
                أضف{" "}
                <span className="font-bold">
                  {(1000 - total).toLocaleString("ar-EG")} ج.م
                </span>{" "}
                للحصول على شحن مجاني! 🚚
              </div>
            )}

            {/* Actions */}
            <div className="space-y-2">
              <Button
                size="lg"
                className="w-full gap-2"
                asChild
                onClick={closeDrawer}
              >
                <Link href="/checkout">
                  إتمام الطلب
                  <span className="text-xs opacity-80">
                    ({total.toLocaleString("ar-EG")} ج.م)
                  </span>
                </Link>
              </Button>
              <Button
                variant="ghost"
                className="w-full"
                onClick={closeDrawer}
                asChild
              >
                <Link href="/cart">عرض السلة كاملة</Link>
              </Button>
            </div>
          </div>
        )}
      </div>

      <style jsx global>{`
        @keyframes slideInRight {
          from {
            transform: translateX(100%);
          }
          to {
            transform: translateX(0);
          }
        }
        [dir="rtl"] @keyframes slideInRight {
          from {
            transform: translateX(-100%);
          }
          to {
            transform: translateX(0);
          }
        }
        .animate-slide-in-right {
          animation: slideInRight 0.3s ease-out;
        }
      `}</style>
    </>
  );
}
