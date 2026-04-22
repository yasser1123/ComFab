import * as React from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/atoms/Button";

/**
 * CartSummary — Organism
 *
 * Sticky glass panel with order totals and checkout CTA.
 * Matches Shopping_Cart.html Stitch design.
 */

export interface CartSummaryProps {
  subtotal: number;
  shipping?: number | "free";
  tax?: number;
  total: number;
  onCheckout?: () => void;
  className?: string;
}

export function CartSummary({
  subtotal,
  shipping = "free",
  tax = 0,
  total,
  onCheckout,
  className,
}: CartSummaryProps) {
  return (
    <div className={cn("sticky top-32", className)}>
      <div className="glass-panel rounded-xl p-8 border border-white/30 shadow-[0_40px_80px_-20px_rgba(148,105,236,0.12)] relative overflow-hidden">
        {/* Gradient glow */}
        <div className="absolute -top-12 -right-12 w-48 h-48 bg-[var(--primary)]/5 blur-[60px] rounded-full" />
        <div className="absolute -bottom-12 -left-12 w-48 h-48 bg-[var(--secondary)]/5 blur-[60px] rounded-full" />

        <h2 className="font-headline font-extrabold text-2xl text-[var(--on-surface)] mb-8 relative z-10">
          ملخص الطلب
        </h2>

        <div className="space-y-4 mb-8 relative z-10">
          <div className="flex justify-between items-center">
            <span className="text-[var(--outline)] font-medium">المجموع الفرعي</span>
            <span className="font-headline font-bold text-[var(--on-surface)]">
              {subtotal.toLocaleString("ar-EG")} ج.م
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-[var(--outline)] font-medium">الشحن</span>
            {shipping === "free" ? (
              <span className="text-[var(--secondary)] font-bold text-xs uppercase tracking-wider">
                مجاني
              </span>
            ) : (
              <span className="font-headline font-bold text-[var(--on-surface)]">
                {shipping.toLocaleString("ar-EG")} ج.م
              </span>
            )}
          </div>
          {tax > 0 && (
            <div className="flex justify-between items-center">
              <span className="text-[var(--outline)] font-medium">الضريبة</span>
              <span className="font-headline font-bold text-[var(--on-surface)]">
                {tax.toLocaleString("ar-EG")} ج.م
              </span>
            </div>
          )}
        </div>

        <div className="border-t border-[var(--outline-variant)]/20 pt-6 mb-8 relative z-10">
          <div className="flex justify-between items-end">
            <span className="font-headline font-bold text-xl text-[var(--on-surface)]">الإجمالي</span>
            <div className="text-end">
              <p className="text-[10px] text-[var(--outline)] uppercase tracking-widest leading-none mb-1">
                معاملة آمنة
              </p>
              <span className="font-headline font-black text-3xl text-[var(--primary)]">
                {total.toLocaleString("ar-EG")} ج.م
              </span>
            </div>
          </div>
        </div>

        <div className="space-y-4 relative z-10">
          <Button size="xl" className="w-full gap-2 text-lg" onClick={onCheckout}>
            إتمام الشراء →
          </Button>
          <p className="text-center text-[10px] text-[var(--outline)] uppercase tracking-widest px-4">
            بالمتابعة أنت توافق على شروط الخدمة
          </p>
        </div>
      </div>
    </div>
  );
}
