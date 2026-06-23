/**
 * Loading skeleton for /account
 * Provides instant visual feedback during navigation (Issue #17).
 */
export default function AccountLoading() {
  return (
    <div className="container mx-auto px-4 md:px-8 py-16 min-h-screen">
      <div className="max-w-4xl mx-auto">
        {/* Profile header */}
        <div className="flex items-center gap-6 mb-12">
          <div className="w-20 h-20 shimmer rounded-full" />
          <div className="space-y-3 flex-1">
            <div className="h-6 shimmer rounded-lg w-48" />
            <div className="h-4 shimmer rounded-lg w-64" />
          </div>
        </div>
        {/* Content cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="p-6 rounded-2xl bg-white/50 border border-white/20 space-y-4">
              <div className="h-5 shimmer rounded-lg w-32" />
              <div className="h-4 shimmer rounded-lg" />
              <div className="h-4 shimmer rounded-lg w-3/4" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
