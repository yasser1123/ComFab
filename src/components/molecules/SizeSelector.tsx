"use client";

import { cn } from "@/lib/utils";

/**
 * SizeSelector — Molecule
 *
 * Grid of pill buttons for size selection.
 * Matches Product_Catalog.html filter sidebar pattern.
 */

export interface SizeSelectorProps {
  sizes: { id: string; label: string; outOfStock?: boolean }[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  className?: string;
}

export function SizeSelector({
  sizes,
  selectedId,
  onSelect,
  className,
}: SizeSelectorProps) {
  return (
    <div className={cn("grid grid-cols-3 gap-2", className)}>
      {sizes.map((size) => {
        const isSelected = selectedId === size.id;
        return (
          <button
            key={size.id}
            type="button"
            disabled={size.outOfStock}
            onClick={() => onSelect(size.id)}
            className={cn(
              "py-2.5 text-xs font-bold rounded-lg transition-all duration-200",
              isSelected
                ? "border-2 border-[var(--primary)] bg-[var(--primary)]/5 text-[var(--primary)]"
                : size.outOfStock
                  ? "border border-[var(--outline-variant)]/30 text-[var(--outline-variant)] cursor-not-allowed line-through opacity-50"
                  : "border border-[var(--outline-variant)]/30 hover:border-[var(--primary)] hover:text-[var(--primary)]"
            )}
          >
            {size.label}
            {size.outOfStock && (
              <span className="block text-[10px] font-normal">نفذ</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
