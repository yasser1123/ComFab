"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useCartStore } from "@/lib/stores/cart.store";
import { Button } from "@/components/atoms/Button";
import { Heading } from "@/components/atoms/Heading";
import { EmptyState } from "@/components/atoms/EmptyState";
import { CartItemRow } from "@/components/molecules/CartItemRow";
import { CartSummary } from "@/components/organisms/CartSummary";
import Link from "next/link";
import { ArrowLeft, Trash2, ShieldCheck, Truck, RotateCcw, ShoppingBag, Stethoscope } from "lucide-react";

export default function CartPage() {
  const { data: session } = useSession();
  const { items, updateQuantity, removeItem, clearCart, totalItems, subtotal } = useCartStore();

  const [discountPercent, setDiscountPercent] = useState(0);
  const [discountTierName, setDiscountTierName] = useState<string | null>(null);

  const count = totalItems();
  const total = subtotal();
  const discountAmount = discountPercent > 0 ? total * (discountPercent / 100) : 0;
  const totalAfterDiscount = total - discountAmount;
  const shippingCost = totalAfterDiscount >= 1000 ? 0 : 50;
  const grandTotal = totalAfterDiscount + shippingCost;

  // Fetch doctor discount
  useEffect(() => {
    if (!session?.user?.id || items.length === 0) return;
    const totalPieces = items.reduce((sum, item) => sum + item.quantity, 0);
    let cancelled = false;
    fetch(`/api/doctor/discount?quantity=${totalPieces}`)
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled) {
          setDiscountPercent(data.discountPercent || 0);
          setDiscountTierName(data.tierName || null);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setDiscountPercent(0);
          setDiscountTierName(null);
        }
      });
    return () => { cancelled = true; };
  }, [session?.user?.id, items]);

  if (items.length === 0) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-4">
        <EmptyState
          icon={ShoppingBag}
          title="سلة التسوق فارغة"
          description="لم تقم بإضافة أي منتجات إلى سلة التسوق بعد. تصفح منتجاتنا واختر ما يناسبك!"
          actionLabel="تصفح المنتجات"
          actionHref="/products"
        />
      </div>
    );
  }

  return (
    <div className="flex-1 bg-mesh">
      {/* Header */}
      <div className="bg-[var(--surface-container-low)]/80 backdrop-blur-xl border-b border-[var(--outline-variant)]/10 py-10 relative overflow-hidden">
        <div className="absolute top-[-50%] right-[-10%] w-[400px] h-[400px] bg-[var(--primary)]/10 rounded-full blur-[100px] pointer-events-none" />
        
        <div className="container mx-auto px-4 md:px-8 relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              href="/products"
              className="w-10 h-10 rounded-full flex items-center justify-center bg-[var(--surface-container-high)] text-[var(--on-surface-variant)] hover:bg-[var(--primary)] hover:text-white transition-colors"
            >
              <ArrowLeft className="h-5 w-5 rotate-180 rtl:rotate-0" />
            </Link>
            <div>
              <Heading level={2}>سلة التسوق</Heading>
              <p className="text-[var(--outline)] text-sm">{count} منتج في السلة</p>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 md:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          {/* Cart Items */}
          <div className="lg:col-span-8 space-y-6">
            <div className="flex items-center justify-between">
              <Heading level={4}>المنتجات ({count})</Heading>
              <button
                onClick={clearCart}
                className="text-sm font-bold text-[var(--error)] flex items-center gap-1 hover:text-[var(--error)]/80 transition-colors"
              >
                <Trash2 className="h-4 w-4" />
                مسح الكل
              </button>
            </div>

            <div className="space-y-4">
              {items.map((item) => (
                <CartItemRow
                  key={item.sizeId}
                  name={item.productNameAr || item.productName}
                  meta={item.sizeLabel}
                  price={item.unitPrice}
                  quantity={item.quantity}
                  image={item.productImage}
                  onQuantityChange={(q: number) => updateQuantity(item.sizeId, q)}
                  onRemove={() => removeItem(item.sizeId)}
                />
              ))}
            </div>
          </div>

          {/* Summary Sidebar */}
          <div className="lg:col-span-4 space-y-6">
            <CartSummary
              subtotal={total}
              shipping={shippingCost === 0 ? "free" : shippingCost}
              total={grandTotal}
              onCheckout={() => window.location.href = "/checkout"}
            />

            {/* Doctor Discount Banner */}
            {discountPercent > 0 && (
              <div className="glass-card rounded-2xl p-5 shadow-sm border border-emerald-200 bg-emerald-50/80">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-9 h-9 rounded-xl bg-emerald-100 flex items-center justify-center">
                    <Stethoscope className="h-4 w-4 text-emerald-700" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-emerald-800">خصم طبيب — {discountTierName}</p>
                    <p className="text-xs text-emerald-600">{discountPercent}% خصم على طلبك</p>
                  </div>
                </div>
                <div className="flex justify-between text-sm font-bold text-emerald-700 pt-2 border-t border-emerald-200">
                  <span>التوفير</span>
                  <span>-{discountAmount.toLocaleString("ar-EG")} ج.م</span>
                </div>
              </div>
            )}

            {/* Free Shipping Progress */}
            {total < 1000 && (
              <div className="glass-card rounded-2xl p-6 shadow-sm border border-[var(--outline-variant)]/10 text-center">
                <p className="text-sm font-medium text-[var(--on-surface-variant)] mb-3 flex items-center justify-center gap-2">
                  <span>أضف</span>
                  <span className="font-bold text-[var(--primary)] text-lg">
                    {(1000 - total).toLocaleString("ar-EG")} ج.م
                  </span>
                  <span>للحصول على شحن مجاني 🚚</span>
                </p>
                <div className="w-full bg-[var(--surface-container-highest)] rounded-full h-1.5 overflow-hidden">
                  <div
                    className="gradient-primary h-full rounded-full transition-all duration-1000 ease-out"
                    style={{ width: `${Math.min((total / 1000) * 100, 100)}%` }}
                  />
                </div>
              </div>
            )}

            <Button variant="outline" size="xl" className="w-full" asChild>
              <Link href="/products">متابعة التسوق</Link>
            </Button>

            {/* Trust Badges */}
            <div className="grid grid-cols-3 gap-4 pt-4">
              {[
                { icon: ShieldCheck, label: "دفع آمن" },
                { icon: Truck, label: "شحن سريع" },
                { icon: RotateCcw, label: "إرجاع مجاني" },
              ].map((badge) => (
                <div key={badge.label} className="flex flex-col items-center gap-2 text-center opacity-70">
                  <badge.icon className="h-5 w-5 text-[var(--outline)]" />
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--outline)]">
                    {badge.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
