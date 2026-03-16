"use client";

import { useState } from "react";
import { ShoppingCart, Check, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/lib/stores/cart.store";

interface AddToCartButtonProps {
  sizes: {
    id: string;
    sizeLabel: string;
    priceModifier: string;
    stockQuantity: number;
  }[];
  product: {
    name: string;
    nameAr: string;
    slug: string;
    basePrice: string;
    images: string[];
  };
}

export function AddToCartButton({ sizes, product }: AddToCartButtonProps) {
  const [selectedSizeId, setSelectedSizeId] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [status, setStatus] = useState<"idle" | "loading" | "success">("idle");
  const { addItem, openDrawer } = useCartStore();

  const selectedSize = sizes.find((s) => s.id === selectedSizeId);

  const handleAddToCart = async () => {
    if (!selectedSizeId || !selectedSize) return;

    setStatus("loading");

    const unitPrice =
      parseFloat(product.basePrice) + parseFloat(selectedSize.priceModifier);

    // Optimistic local update
    addItem({
      sizeId: selectedSizeId,
      quantity,
      productName: product.name,
      productNameAr: product.nameAr,
      productSlug: product.slug,
      productImage: product.images?.[0] ?? "",
      sizeLabel: selectedSize.sizeLabel,
      unitPrice,
      stock: selectedSize.stockQuantity,
    });

    // Sync to server
    try {
      await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sizeId: selectedSizeId, quantity }),
      });
    } catch (err) {
      console.error("Failed to sync cart to server:", err);
    }

    setStatus("success");
    openDrawer();

    setTimeout(() => {
      setStatus("idle");
      setQuantity(1);
    }, 2000);
  };

  return (
    <div className="space-y-6">
      {/* Size Selector */}
      {sizes.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-3">
            <span className="font-semibold text-sm">اختر المقاس</span>
            {selectedSize && (
              <span className="text-xs text-[#32b0b0] font-medium">
                — {selectedSize.sizeLabel}
              </span>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {sizes.map((size) => {
              const isSelected = selectedSizeId === size.id;
              const outOfStock = size.stockQuantity <= 0;

              return (
                <button
                  key={size.id}
                  disabled={outOfStock}
                  onClick={() => setSelectedSizeId(size.id)}
                  className={`px-4 py-2.5 rounded-xl border-2 text-sm font-semibold transition-all duration-200 ${
                    isSelected
                      ? "border-[#32b0b0] bg-[#32b0b0]/8 text-[#1e9090] shadow-sm"
                      : outOfStock
                      ? "border-slate-100 text-slate-300 cursor-not-allowed line-through"
                      : "border-slate-200 hover:border-[#32b0b0] hover:text-[#1e9090]"
                  }`}
                >
                  {size.sizeLabel}
                  {outOfStock && (
                    <span className="block text-[10px] font-normal">نفذ</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Quantity */}
      {selectedSizeId && (
        <div>
          <span className="font-semibold text-sm mb-3 block">الكمية</span>
          <div className="flex items-center gap-1 bg-slate-50 rounded-xl border border-slate-200 w-fit">
            <button
              className="w-10 h-10 flex items-center justify-center text-slate-500 hover:text-[#32b0b0] transition-colors disabled:opacity-30"
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              disabled={quantity <= 1}
            >
              −
            </button>
            <span className="w-10 text-center font-bold">{quantity}</span>
            <button
              className="w-10 h-10 flex items-center justify-center text-slate-500 hover:text-[#32b0b0] transition-colors disabled:opacity-30"
              onClick={() =>
                setQuantity(
                  Math.min(selectedSize?.stockQuantity ?? 99, quantity + 1)
                )
              }
              disabled={quantity >= (selectedSize?.stockQuantity ?? 99)}
            >
              +
            </button>
          </div>
        </div>
      )}

      {/* Price Display */}
      {selectedSize && (
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-extrabold gradient-text">
            {(
              (parseFloat(product.basePrice) +
                parseFloat(selectedSize.priceModifier)) *
              quantity
            ).toLocaleString("ar-EG")}
          </span>
          <span className="text-slate-400">ج.م</span>
          {quantity > 1 && (
            <span className="text-xs text-slate-400">
              ({(parseFloat(product.basePrice) + parseFloat(selectedSize.priceModifier)).toLocaleString("ar-EG")} × {quantity})
            </span>
          )}
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-3">
        <Button
          size="lg"
          className="flex-1 gap-2"
          onClick={handleAddToCart}
          disabled={!selectedSizeId || status === "loading"}
        >
          {status === "loading" ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              جاري الإضافة...
            </>
          ) : status === "success" ? (
            <>
              <Check className="h-5 w-5" />
              تمت الإضافة ✓
            </>
          ) : (
            <>
              <ShoppingCart className="h-5 w-5" />
              أضف إلى السلة
            </>
          )}
        </Button>
      </div>

      {!selectedSizeId && sizes.length > 0 && (
        <p className="text-xs text-amber-500 font-medium">
          ⚠️ يرجى اختيار المقاس أولاً
        </p>
      )}
    </div>
  );
}
