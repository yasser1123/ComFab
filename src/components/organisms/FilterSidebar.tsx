"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { SizeSelector } from "@/components/molecules/SizeSelector";
import { Button } from "@/components/atoms/Button";
import { Heading } from "@/components/atoms/Heading";

/**
 * FilterSidebar — Organism
 *
 * Sticky sidebar with category checkboxes, size selector, and price range.
 * Matches Product_Catalog.html Stitch sidebar.
 */

export interface FilterCategory {
  id: string;
  label: string;
  checked?: boolean;
}

export interface FilterSidebarProps {
  categories: FilterCategory[];
  onCategoryChange?: (id: string, checked: boolean) => void;
  sizes?: { id: string; label: string; outOfStock?: boolean }[];
  selectedSizeId?: string | null;
  onSizeSelect?: (id: string) => void;
  onApply?: () => void;
  className?: string;
}

export function FilterSidebar({
  categories,
  onCategoryChange,
  sizes,
  selectedSizeId,
  onSizeSelect,
  onApply,
  className,
}: FilterSidebarProps) {
  return (
    <aside className={cn("w-full lg:w-72 flex-shrink-0", className)}>
      <div className="sticky top-32 space-y-10">
        {/* Category */}
        <div>
          <Heading level={5} className="mb-6 flex items-center gap-2">
            <span className="text-[var(--primary)]">📂</span> التصنيف
          </Heading>
          <div className="space-y-3">
            {categories.map((cat) => (
              <label key={cat.id} className="flex items-center group cursor-pointer">
                <input
                  type="checkbox"
                  checked={cat.checked}
                  onChange={(e) => onCategoryChange?.(cat.id, e.target.checked)}
                  className="rounded border-[var(--outline-variant)] text-[var(--primary)] focus:ring-[var(--primary)]/20 me-3"
                />
                <span className={cn(
                  "transition-colors",
                  cat.checked ? "text-[var(--primary)] font-medium" : "text-[var(--on-surface-variant)] group-hover:text-[var(--primary)]"
                )}>
                  {cat.label}
                </span>
              </label>
            ))}
          </div>
        </div>

        {/* Size */}
        {sizes && onSizeSelect && (
          <div>
            <Heading level={5} className="mb-6 flex items-center gap-2">
              <span className="text-[var(--primary)]">📏</span> المقاس
            </Heading>
            <SizeSelector
              sizes={sizes}
              selectedId={selectedSizeId ?? null}
              onSelect={onSizeSelect}
            />
          </div>
        )}

        {/* Price Range */}
        <div>
          <Heading level={5} className="mb-6 flex items-center gap-2">
            <span className="text-[var(--primary)]">💰</span> نطاق السعر
          </Heading>
          <input
            type="range"
            className="w-full accent-[var(--primary)] h-1.5 bg-[var(--surface-container-high)] rounded-full appearance-none mb-4"
          />
          <div className="flex justify-between text-xs font-bold text-[var(--outline)] uppercase tracking-wider">
            <span>50 ج.م</span>
            <span>5000+ ج.م</span>
          </div>
        </div>

        {/* Apply */}
        <Button className="w-full" size="lg" onClick={onApply}>
          تطبيق الفلاتر
        </Button>
      </div>
    </aside>
  );
}
