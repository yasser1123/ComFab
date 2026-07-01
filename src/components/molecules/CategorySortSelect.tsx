"use client";

import { useRouter } from "next/navigation";

/**
 * CategorySortSelect — tiny client component
 * Allows sorting within a category page without making the whole page a client component.
 */
export function CategorySortSelect({
  slug,
  currentSort,
}: {
  slug: string;
  currentSort: string;
}) {
  const router = useRouter();

  return (
    <select
      value={currentSort}
      onChange={(e) => {
        const params = new URLSearchParams();
        if (e.target.value !== "newest") params.set("sortBy", e.target.value);
        const qs = params.toString();
        router.push(`/categories/${slug}${qs ? `?${qs}` : ""}`, { scroll: false });
      }}
      className="w-full px-3 py-2.5 rounded-xl bg-[var(--surface-container-high)] text-sm text-[var(--on-surface)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/20 appearance-none cursor-pointer"
    >
      <option value="newest">الأحدث</option>
      <option value="price_asc">السعر: من الأقل</option>
      <option value="price_desc">السعر: من الأعلى</option>
    </select>
  );
}
