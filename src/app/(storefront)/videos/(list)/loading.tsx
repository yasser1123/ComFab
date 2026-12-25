export default function VideosLoading() {
  return (
    <div className="bg-slate-50 min-h-screen pt-24 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header skeleton */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="h-10 w-64 shimmer rounded-lg mx-auto mb-6" />
          <div className="h-5 w-96 shimmer rounded-lg mx-auto" />
        </div>

        {/* Category + videos skeleton */}
        <div className="space-y-16">
          {Array.from({ length: 2 }).map((_, catIdx) => (
            <div key={catIdx}>
              <div className="flex items-center gap-4 mb-8">
                <div className="h-7 w-32 shimmer rounded-lg" />
                <div className="h-6 w-20 shimmer rounded-full" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div
                    key={i}
                    className="bg-white rounded-3xl border border-slate-100 overflow-hidden"
                  >
                    <div className="aspect-video shimmer" />
                    <div className="p-6 space-y-3">
                      <div className="h-5 w-3/4 shimmer rounded-lg" />
                      <div className="h-4 w-full shimmer rounded-lg" />
                      <div className="h-4 w-5/6 shimmer rounded-lg" />
                      <div className="flex items-center justify-between pt-4 border-t border-slate-50">
                        <div className="h-3 w-16 shimmer rounded-lg" />
                        <div className="h-3 w-20 shimmer rounded-lg" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
