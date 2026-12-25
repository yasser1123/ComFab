/**
 * Loading skeleton for /categories
 * Provides instant visual feedback during navigation (Issue #17).
 */
export default function CategoriesLoading() {
  return (
    <main className="min-h-screen">
      <div className="bg-[var(--surface-container-low)] border-b border-[var(--outline-variant)]/10 py-16">
        <div className="container mx-auto px-4 md:px-8">
          <div className="h-4 w-20 shimmer rounded-lg mb-4" />
          <div className="h-8 w-48 shimmer rounded-lg mb-4" />
          <div className="h-5 w-80 shimmer rounded-lg" />
        </div>
      </div>
      <div className="container mx-auto px-4 md:px-8 py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="glass-card rounded-3xl overflow-hidden border border-white/20">
              <div className="h-48 shimmer" />
              <div className="p-6 space-y-3">
                <div className="h-5 shimmer rounded-lg w-3/4" />
                <div className="h-3 shimmer rounded-lg w-full" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
