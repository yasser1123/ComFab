import { ProductCardSkeleton } from "@/components/storefront/ProductCard";

export default function ProductsLoading() {
  return (
    <main className="min-h-screen">
      {/* Header skeleton */}
      <div className="gradient-section border-b border-[#006a6a]/10 py-12">
        <div className="container mx-auto px-4">
          <div className="h-8 w-48 shimmer rounded-lg mb-3" />
          <div className="h-4 w-80 shimmer rounded-lg" />
        </div>
      </div>

      <div className="container mx-auto px-4 py-10">
        {/* Filters skeleton */}
        <div className="flex items-center gap-3 mb-8 p-4 bg-white rounded-2xl border border-slate-100 shadow-sm">
          <div className="h-4 w-4 shimmer rounded" />
          <div className="h-4 w-12 shimmer rounded-lg" />
          <div className="flex flex-wrap gap-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-8 w-16 shimmer rounded-lg" />
            ))}
          </div>
        </div>

        {/* Grid skeleton */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {Array.from({ length: 8 }).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      </div>
    </main>
  );
}
