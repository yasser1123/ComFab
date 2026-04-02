"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RefreshCw, ShoppingBag, AlertTriangle } from "lucide-react";

export default function ProductsError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Products error:", error);
  }, [error]);

  return (
    <main className="min-h-[60vh] flex items-center justify-center px-4">
      <div className="text-center max-w-md mx-auto">
        <div className="w-20 h-20 rounded-full bg-[#6c3fc2]/10 flex items-center justify-center mx-auto mb-6">
          <AlertTriangle className="h-9 w-9 text-[#6c3fc2]" />
        </div>

        <h2 className="font-headline text-2xl font-extrabold text-[#191c1e] mb-3">
          تعذر تحميل المنتجات
        </h2>
        <p className="text-[#4a4453] leading-relaxed mb-8">
          حدث خطأ أثناء تحميل المنتجات. يرجى المحاولة مرة أخرى.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            onClick={() => reset()}
            className="inline-flex items-center gap-2 bg-gradient-to-r from-[#6c3fc2] to-[#865add] text-white px-6 py-3 rounded-full font-bold text-sm shadow-xl shadow-[#6c3fc2]/20 hover:scale-[0.97] transition-transform"
          >
            <RefreshCw className="h-4 w-4" />
            إعادة المحاولة
          </button>
          <Link
            href="/products"
            className="inline-flex items-center gap-2 glass-card px-6 py-3 rounded-full font-bold text-sm text-[#6c3fc2] hover:bg-white/60 transition-colors"
          >
            <ShoppingBag className="h-4 w-4" />
            كل المنتجات
          </Link>
        </div>
      </div>
    </main>
  );
}
