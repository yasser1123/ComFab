/**
 * Loading skeleton for /cart
 * Provides instant visual feedback during navigation (Issue #17).
 */
export default function CartLoading() {
  return (
    <div className="container mx-auto px-4 md:px-8 py-16 min-h-screen">
      <div className="h-8 w-32 shimmer rounded-lg mb-8" />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="flex gap-4 p-4 rounded-2xl bg-white/50 border border-white/20">
              <div className="w-24 h-24 shimmer rounded-xl shrink-0" />
              <div className="flex-1 space-y-3">
                <div className="h-4 shimmer rounded-lg w-3/4" />
                <div className="h-3 shimmer rounded-lg w-1/2" />
                <div className="h-5 shimmer rounded-lg w-24" />
              </div>
            </div>
          ))}
        </div>
        <div className="p-6 rounded-2xl bg-white/50 border border-white/20 space-y-4 h-fit">
          <div className="h-5 shimmer rounded-lg w-32" />
          <div className="h-4 shimmer rounded-lg" />
          <div className="h-4 shimmer rounded-lg" />
          <div className="h-12 shimmer rounded-full mt-4" />
        </div>
      </div>
    </div>
  );
}
