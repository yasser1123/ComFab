"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";
import { SizeSelector } from "@/components/molecules/SizeSelector";
import { Button } from "@/components/atoms/Button";
import { Heading } from "@/components/atoms/Heading";
import { Search, X } from "lucide-react";

/**
 * FilterSidebar — Organism (Interactive)
 *
 * Sticky sidebar with search, category checkboxes, size selector, and price range.
 * All filter state is synced to URL search params for shareability and SSR.
 * Fixes GitHub Issues #12 (Filter not working) and #13 (Search not working).
 */

export interface FilterCategory {
  id: string;
  label: string;
  slug: string;
}

export interface FilterSidebarProps {
  categories: FilterCategory[];
  sizes?: { id: string; label: string; outOfStock?: boolean }[];
  className?: string;
}

export function FilterSidebar({
  categories,
  sizes,
  className,
}: FilterSidebarProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Derive current filter state from URL
  const currentSearch = searchParams.get("search") || "";
  const currentCategory = searchParams.get("category") || "";
  const currentSortBy = searchParams.get("sortBy") || "newest";

  const [searchTerm, setSearchTerm] = React.useState(currentSearch);

  // Sync search term when URL changes externally
  React.useEffect(() => {
    setSearchTerm(searchParams.get("search") || "");
  }, [searchParams]);

  // Helper to update URL params
  const updateParams = React.useCallback(
    (updates: Record<string, string | null>) => {
      const params = new URLSearchParams(searchParams.toString());

      for (const [key, value] of Object.entries(updates)) {
        if (value === null || value === "" || value === "all") {
          params.delete(key);
        } else {
          params.set(key, value);
        }
      }

      // Reset to page 1 on filter change
      params.delete("page");

      router.push(`/products?${params.toString()}`, { scroll: false });
    },
    [router, searchParams]
  );

  // Debounced search
  React.useEffect(() => {
    const timer = setTimeout(() => {
      if (searchTerm !== currentSearch) {
        updateParams({ search: searchTerm || null });
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [searchTerm, currentSearch, updateParams]);

  const handleCategoryChange = (slug: string) => {
    updateParams({ category: slug === currentCategory ? null : slug });
  };

  const handleClearAll = () => {
    setSearchTerm("");
    router.push("/products", { scroll: false });
  };

  const hasActiveFilters = currentSearch || currentCategory || currentSortBy !== "newest";

  return (
    <aside className={cn("w-full lg:w-72 flex-shrink-0", className)}>
      <div className="sticky top-32 space-y-10">
        {/* Search */}
        <div>
          <Heading level={5} className="mb-4 flex items-center gap-2">
            <Search className="h-4 w-4 text-[var(--primary)]" /> البحث
          </Heading>
          <div className="relative">
            <Search className="absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--outline)]" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="ابحث عن منتج..."
              className="w-full ps-10 pe-9 py-2.5 rounded-xl bg-[var(--surface-container-high)] text-sm text-[var(--on-surface)] placeholder:text-[var(--outline)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/20 transition-all"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm("")}
                className="absolute end-3 top-1/2 -translate-y-1/2 text-[var(--outline)] hover:text-[var(--primary)] transition-colors"
                aria-label="مسح البحث"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Category */}
        <div>
          <Heading level={5} className="mb-6 flex items-center gap-2">
            <span className="text-[var(--primary)]">📂</span> التصنيف
          </Heading>
          <div className="space-y-3">
            {categories.map((cat) => {
              const isChecked = currentCategory === cat.slug;
              return (
                <label key={cat.id} className="flex items-center group cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => handleCategoryChange(cat.slug)}
                    className="rounded border-[var(--outline-variant)] text-[var(--primary)] focus:ring-[var(--primary)]/20 me-3"
                  />
                  <span
                    className={cn(
                      "transition-colors",
                      isChecked
                        ? "text-[var(--primary)] font-medium"
                        : "text-[var(--on-surface-variant)] group-hover:text-[var(--primary)]"
                    )}
                  >
                    {cat.label}
                  </span>
                </label>
              );
            })}
          </div>
        </div>

        {/* Size */}
        {sizes && sizes.length > 0 && (
          <div>
            <Heading level={5} className="mb-6 flex items-center gap-2">
              <span className="text-[var(--primary)]">📏</span> المقاس
            </Heading>
            <SizeSelector
              sizes={sizes}
              selectedId={null}
              onSelect={() => {
                /* TODO: size filter */
              }}
            />
          </div>
        )}

        {/* Sort */}
        <div>
          <Heading level={5} className="mb-4 flex items-center gap-2">
            <span className="text-[var(--primary)]">🔃</span> الترتيب
          </Heading>
          <select
            value={currentSortBy}
            onChange={(e) => updateParams({ sortBy: e.target.value })}
            className="w-full px-3 py-2.5 rounded-xl bg-[var(--surface-container-high)] text-sm text-[var(--on-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/20 transition-all appearance-none cursor-pointer"
          >
            <option value="newest">الأحدث</option>
            <option value="price_asc">السعر: من الأقل</option>
            <option value="price_desc">السعر: من الأعلى</option>
          </select>
        </div>

        {/* Clear All */}
        {hasActiveFilters && (
          <Button
            variant="ghost"
            className="w-full text-[var(--error)]"
            onClick={handleClearAll}
          >
            <X className="h-4 w-4" /> مسح جميع الفلاتر
          </Button>
        )}
      </div>
    </aside>
  );
}
