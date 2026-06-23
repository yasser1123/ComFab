/**
 * Loading skeleton for /categories/[slug]
 * Provides instant visual feedback during navigation (Issue #16).
 */
export default function CategoryDetailLoading() {
  return (
    <main className="min-h-screen">
      {/* Header skeleton */}
      <div className="bg-[var(--surface-container-low)] border-b border-[var(--outline-variant)]/10 py-16">
        <div className="container mx-auto px-4 md:px-8">
          <div className="flex items-center gap-2 mb-4">
            <div className="h-3 w-16 shimmer rounded-lg" />
            <div className="h-3 w-3 shimmer rounded-lg" />
            <div className="h-3 w-24 shimmer rounded-lg" />
          </div>
          <div className="h-8 w-56 shimmer rounded-lg mb-4" />
          <div className="h-5 w-80 shimmer rounded-lg" />
        </div>
      </div>

      {/* Product grid skeleton */}
      <div className="container mx-auto px-4 md:px-8 py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-8">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="glass-card rounded-xl overflow-hidden border border-white/20">
              <div className="h-72 sm:h-80 shimmer" />
              <div className="p-6 space-y-3">
                <div className="h-3 shimmer rounded-lg w-1/3" />
                <div className="h-4 shimmer rounded-lg" />
                <div className="flex justify-between items-center mt-4">
                  <div className="h-5 shimmer rounded-lg w-20" />
                  <div className="h-4 shimmer rounded-lg w-10" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
