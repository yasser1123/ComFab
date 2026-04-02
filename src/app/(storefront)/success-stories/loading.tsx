export default function SuccessStoriesLoading() {
  return (
    <main className="min-h-screen">
      {/* Hero skeleton */}
      <div className="gradient-hero text-white py-20">
        <div className="container mx-auto px-4 text-center">
          <div className="h-6 w-36 shimmer rounded-full mx-auto mb-6 opacity-30" />
          <div className="h-10 w-72 shimmer rounded-lg mx-auto mb-4 opacity-30" />
          <div className="h-4 w-96 shimmer rounded-lg mx-auto opacity-20" />
        </div>
      </div>

      <div className="container mx-auto px-4 py-14">
        {/* Stats skeleton */}
        <div className="grid grid-cols-3 gap-6 max-w-lg mx-auto mb-14">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="p-5 rounded-2xl bg-white border border-slate-100">
              <div className="h-7 w-16 shimmer rounded-lg mx-auto mb-2" />
              <div className="h-3 w-20 shimmer rounded-lg mx-auto" />
            </div>
          ))}
        </div>

        {/* Stories grid skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="bg-white rounded-2xl border border-slate-100 overflow-hidden"
            >
              <div className="h-1 gradient-primary" />
              <div className="h-24 shimmer" />
              <div className="p-6 space-y-3">
                <div className="h-5 w-20 shimmer rounded-full" />
                <div className="h-5 w-3/4 shimmer rounded-lg" />
                <div className="h-4 w-full shimmer rounded-lg" />
                <div className="h-4 w-5/6 shimmer rounded-lg" />
                <div className="flex items-center justify-between pt-2">
                  <div className="h-4 w-24 shimmer rounded-lg" />
                  <div className="h-3 w-16 shimmer rounded-lg" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
