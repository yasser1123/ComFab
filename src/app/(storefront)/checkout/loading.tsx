/**
 * Loading skeleton for /checkout
 * Provides instant visual feedback during navigation (Issue #17).
 */
export default function CheckoutLoading() {
  return (
    <div className="container mx-auto px-4 md:px-8 py-16 min-h-screen">
      <div className="h-8 w-40 shimmer rounded-lg mb-8" />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div className="space-y-6">
          {/* Step indicator */}
          <div className="flex gap-4 mb-8">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-10 shimmer rounded-full flex-1" />
            ))}
          </div>
          {/* Form fields */}
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="space-y-2">
              <div className="h-3 shimmer rounded-lg w-24" />
              <div className="h-12 shimmer rounded-xl" />
            </div>
          ))}
        </div>
        <div className="p-6 rounded-2xl bg-white/50 border border-white/20 space-y-4 h-fit">
          <div className="h-5 shimmer rounded-lg w-32" />
          {Array.from({ length: 2 }).map((_, i) => (
            <div key={i} className="flex gap-3 items-center">
              <div className="w-16 h-16 shimmer rounded-lg shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="h-3 shimmer rounded-lg w-3/4" />
                <div className="h-3 shimmer rounded-lg w-1/2" />
              </div>
            </div>
          ))}
          <div className="h-12 shimmer rounded-full mt-4" />
        </div>
      </div>
    </div>
  );
}
