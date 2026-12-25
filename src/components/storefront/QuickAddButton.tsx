"use client";

import { useState, useRef, useEffect } from "react";
import { ShoppingCart, Check, Loader2, X } from "lucide-react";
import { useAnalytics } from "@/hooks/use-analytics";
import { useCartStore } from "@/lib/stores/cart.store";

interface Size {
  id: string;
  sizeLabel: string;
  priceModifier: string;
  stockQuantity: number;
}

interface QuickAddButtonProps {
  slug: string;
  productName: string;
  productNameAr: string;
  basePrice: string;
  productImage: string;
}

/**
 * QuickAddButton — Molecule
 *
 * Inline quick-add to cart without navigating to the product page.
 * Flow:
 *   1st click  → fetches sizes from /api/products/[slug]/sizes, shows pill picker
 *   Size click  → selects it, button becomes "أضف للسلة"
 *   Cart click  → adds to cart store + opens drawer
 */
export function QuickAddButton({
  slug,
  productName,
  productNameAr,
  basePrice,
  productImage,
}: QuickAddButtonProps) {
  const [phase, setPhase] = useState<"idle" | "loading" | "picking" | "adding" | "done">("idle");
  const [sizes, setSizes] = useState<Size[]>([]);
  const [fetchedBase, setFetchedBase] = useState(basePrice);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [error, setError] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const { addItem, openDrawer } = useCartStore();
  const { trackEvent } = useAnalytics();

  // Close picker on outside click
  useEffect(() => {
    if (phase !== "picking") return;
    function handleClick(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setPhase("idle");
        setSelectedId(null);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [phase]);

  const handleInitialClick = async () => {
    // If already picking, confirm add
    if (phase === "picking" && selectedId) {
      handleConfirmAdd();
      return;
    }
    if (phase === "picking") return; // waiting for size selection

    setPhase("loading");
    setError(false);
    try {
      const res = await fetch(`/api/products/${slug}/sizes`);
      if (!res.ok) throw new Error();
      const data = await res.json();
      setSizes(data.sizes ?? []);
      setFetchedBase(data.basePrice ?? basePrice);
      // If only one size available and in stock → auto-select and add immediately
      const available = (data.sizes as Size[]).filter((s) => s.stockQuantity > 0);
      if (available.length === 1) {
        setSelectedId(available[0].id);
        setSizes(data.sizes);
        setFetchedBase(data.basePrice);
        handleConfirmAddWith(available[0], data.basePrice);
        return;
      }
      setPhase("picking");
    } catch {
      setError(true);
      setPhase("idle");
    }
  };

  const handleConfirmAddWith = (size: Size, base: string) => {
    setPhase("adding");
    const unitPrice = parseFloat(base) + parseFloat(size.priceModifier);
    addItem({
      sizeId: size.id,
      quantity: 1,
      productName,
      productNameAr,
      productSlug: slug,
      productImage,
      sizeLabel: size.sizeLabel,
      unitPrice,
      stock: size.stockQuantity,
    });
    // addItem() syncs to the server itself; see src/lib/stores/cart.store.ts
    void trackEvent("add_to_cart", { slug, quantity: 1 });
    setPhase("done");
    openDrawer();
    setTimeout(() => {
      setPhase("idle");
      setSelectedId(null);
    }, 2200);
  };

  const handleConfirmAdd = () => {
    const size = sizes.find((s) => s.id === selectedId);
    if (!size) return;
    handleConfirmAddWith(size, fetchedBase);
  };

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div ref={containerRef} className="space-y-2">
      {/* Size picker — shown between idle and confirm */}
      {phase === "picking" && sizes.length > 0 && (
        <div className="flex flex-wrap gap-1.5 animate-in fade-in slide-in-from-bottom-2 duration-200">
          {sizes.map((size) => {
            const outOfStock = size.stockQuantity <= 0;
            const isSelected = selectedId === size.id;
            return (
              <button
                key={size.id}
                disabled={outOfStock}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setSelectedId(size.id);
                }}
                className={`px-3 py-1 rounded-full text-xs font-bold border-2 transition-all duration-150 ${
                  outOfStock
                    ? "border-[var(--outline-variant)]/30 text-[var(--outline)] opacity-40 cursor-not-allowed line-through"
                    : isSelected
                    ? "border-[var(--primary)] bg-[var(--primary)] text-white shadow-sm"
                    : "border-[var(--outline-variant)]/50 text-[var(--on-surface-variant)] hover:border-[var(--primary)] hover:text-[var(--primary)]"
                }`}
              >
                {size.sizeLabel}
              </button>
            );
          })}
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setPhase("idle");
              setSelectedId(null);
            }}
            className="px-2 py-1 rounded-full text-xs text-[var(--outline)] hover:text-[var(--error)] transition-colors"
          >
            <X className="h-3 w-3" />
          </button>
        </div>
      )}

      {/* Main CTA button */}
      <button
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          handleInitialClick();
        }}
        disabled={phase === "loading" || phase === "adding" || phase === "done"}
        className={`flex items-center justify-center gap-2 w-full py-2.5 rounded-full text-sm font-bold transition-all duration-200 ${
          phase === "done"
            ? "bg-[var(--secondary)] text-white"
            : phase === "picking" && selectedId
            ? "bg-[var(--primary)] text-white shadow-[0_8px_20px_-4px_rgba(0,106,106,0.4)]"
            : phase === "picking"
            ? "bg-[var(--surface-container-high)] text-[var(--on-surface-variant)] cursor-default"
            : "bg-[var(--primary)] text-white hover:opacity-90 shadow-[0_8px_20px_-4px_rgba(0,106,106,0.3)]"
        }`}
      >
        {phase === "loading" || phase === "adding" ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>جاري الإضافة...</span>
          </>
        ) : phase === "done" ? (
          <>
            <Check className="h-4 w-4" />
            <span>تمت الإضافة ✓</span>
          </>
        ) : phase === "picking" && selectedId ? (
          <>
            <ShoppingCart className="h-4 w-4" />
            <span>أضف للسلة</span>
          </>
        ) : phase === "picking" ? (
          <span>اختر المقاس</span>
        ) : (
          <>
            <ShoppingCart className="h-4 w-4" />
            <span>{error ? "حاول مجدداً" : "أضف للسلة"}</span>
          </>
        )}
      </button>
    </div>
  );
}
