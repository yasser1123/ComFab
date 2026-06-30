import Link from "next/link";
import { ChevronRight, ChevronLeft } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Pagination — Atom
 *
 * URL-based pagination matching the stitch Product_Catalog.html pattern.
 * Renders numbered pages with prev/next arrows and ellipsis for large sets.
 */

export interface PaginationProps {
  page: number;
  pages: number;
  total: number;
  basePath: string;
  extraParams?: Record<string, string>;
  className?: string;
}

function buildHref(
  basePath: string,
  page: number,
  extra: Record<string, string>
): string {
  const params = new URLSearchParams({ ...extra, page: String(page) });
  // Remove page=1 (default)
  if (page === 1) params.delete("page");
  const qs = params.toString();
  return qs ? `${basePath}?${qs}` : basePath;
}

function getPageNumbers(current: number, total: number): (number | "...")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);

  const pages: (number | "...")[] = [];

  if (current <= 4) {
    pages.push(1, 2, 3, 4, 5, "...", total);
  } else if (current >= total - 3) {
    pages.push(1, "...", total - 4, total - 3, total - 2, total - 1, total);
  } else {
    pages.push(1, "...", current - 1, current, current + 1, "...", total);
  }

  return pages;
}

export function Pagination({
  page,
  pages,
  total,
  basePath,
  extraParams = {},
  className,
}: PaginationProps) {
  if (pages <= 1) return null;

  const pageNumbers = getPageNumbers(page, pages);
  const hasPrev = page > 1;
  const hasNext = page < pages;

  return (
    <nav
      aria-label="التنقل بين الصفحات"
      className={cn("flex justify-center items-center gap-2 mt-14", className)}
    >
      {/* Prev */}
      {hasPrev ? (
        <Link
          href={buildHref(basePath, page - 1, extraParams)}
          className="w-10 h-10 flex items-center justify-center rounded-full border border-[var(--outline-variant)]/30 text-[var(--on-surface)] hover:bg-[var(--primary)] hover:text-white hover:border-[var(--primary)] transition-all"
          aria-label="الصفحة السابقة"
        >
          <ChevronRight className="h-4 w-4 rtl:rotate-0 ltr:rotate-180" />
        </Link>
      ) : (
        <span className="w-10 h-10 flex items-center justify-center rounded-full border border-[var(--outline-variant)]/20 text-[var(--outline)] opacity-40 cursor-not-allowed">
          <ChevronRight className="h-4 w-4 rtl:rotate-0 ltr:rotate-180" />
        </span>
      )}

      {/* Pages */}
      {pageNumbers.map((p, i) =>
        p === "..." ? (
          <span key={`ellipsis-${i}`} className="w-10 h-10 flex items-center justify-center text-[var(--outline)] text-sm">
            ···
          </span>
        ) : (
          <Link
            key={p}
            href={buildHref(basePath, p as number, extraParams)}
            className={cn(
              "w-10 h-10 flex items-center justify-center rounded-full text-sm font-bold transition-all",
              p === page
                ? "bg-[var(--primary)] text-white shadow-md shadow-[var(--primary)]/20"
                : "border border-[var(--outline-variant)]/30 text-[var(--on-surface)] hover:bg-[var(--primary)]/10 hover:text-[var(--primary)]"
            )}
            aria-current={p === page ? "page" : undefined}
          >
            {p}
          </Link>
        )
      )}

      {/* Next */}
      {hasNext ? (
        <Link
          href={buildHref(basePath, page + 1, extraParams)}
          className="w-10 h-10 flex items-center justify-center rounded-full border border-[var(--outline-variant)]/30 text-[var(--on-surface)] hover:bg-[var(--primary)] hover:text-white hover:border-[var(--primary)] transition-all"
          aria-label="الصفحة التالية"
        >
          <ChevronLeft className="h-4 w-4 rtl:rotate-0 ltr:rotate-180" />
        </Link>
      ) : (
        <span className="w-10 h-10 flex items-center justify-center rounded-full border border-[var(--outline-variant)]/20 text-[var(--outline)] opacity-40 cursor-not-allowed">
          <ChevronLeft className="h-4 w-4 rtl:rotate-0 ltr:rotate-180" />
        </span>
      )}
    </nav>
  );
}
