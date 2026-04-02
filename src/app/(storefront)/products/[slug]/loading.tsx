export default function ProductDetailLoading() {
  return (
    <main className="min-h-screen">
      {/* Breadcrumb skeleton */}
      <div className="container mx-auto px-4 py-5">
        <div className="flex items-center gap-2">
          <div className="h-3 w-16 shimmer rounded-lg" />
          <div className="h-3 w-3 shimmer rounded" />
          <div className="h-3 w-16 shimmer rounded-lg" />
          <div className="h-3 w-3 shimmer rounded" />
          <div className="h-3 w-32 shimmer rounded-lg" />
        </div>
      </div>

      <div className="container mx-auto px-4 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
          {/* Image skeleton */}
          <div>
            <div className="aspect-square rounded-3xl shimmer" />
            <div className="flex gap-3 mt-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="w-20 h-20 rounded-xl shimmer" />
              ))}
            </div>
          </div>

          {/* Details skeleton */}
          <div className="py-4 space-y-6">
            <div className="space-y-3">
              <div className="h-8 w-3/4 shimmer rounded-lg" />
              <div className="h-10 w-40 shimmer rounded-lg" />
            </div>

            <div className="space-y-2">
              <div className="h-4 w-full shimmer rounded-lg" />
              <div className="h-4 w-5/6 shimmer rounded-lg" />
            </div>

            {/* Size selector skeleton */}
            <div className="space-y-3">
              <div className="h-4 w-24 shimmer rounded-lg" />
              <div className="flex gap-2">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="h-12 w-14 shimmer rounded-xl" />
                ))}
              </div>
            </div>

            <div className="h-14 w-full shimmer rounded-xl" />

            {/* Custom measurements skeleton */}
            <div className="h-20 w-full shimmer rounded-2xl" />
          </div>
        </div>
      </div>
    </main>
  );
}
