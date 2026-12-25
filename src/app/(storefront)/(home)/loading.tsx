export default function StorefrontLoading() {
  return (
    <main className="min-h-screen bg-[#f8f9fc]">
      {/* Hero skeleton */}
      <div className="relative min-h-[60vh] flex items-center">
        <div className="container mx-auto px-4 md:px-8 lg:px-24">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-20 items-center">
            {/* Text skeleton */}
            <div className="space-y-6 order-2 md:order-1">
              <div className="h-4 w-32 shimmer rounded-full" />
              <div className="space-y-3">
                <div className="h-10 w-full shimmer rounded-lg" />
                <div className="h-10 w-3/4 shimmer rounded-lg" />
              </div>
              <div className="h-5 w-full max-w-md shimmer rounded-lg" />
              <div className="h-5 w-3/4 max-w-md shimmer rounded-lg" />
              <div className="flex gap-4 pt-2">
                <div className="h-12 w-40 shimmer rounded-full" />
                <div className="h-12 w-32 shimmer rounded-full" />
              </div>
            </div>

            {/* Image skeleton */}
            <div className="order-1 md:order-2">
              <div className="rounded-[2.5rem] shimmer aspect-[4/5] max-h-[500px]" />
            </div>
          </div>
        </div>
      </div>

      {/* Trust signals skeleton */}
      <div className="py-14 bg-white">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex flex-col items-center gap-3 p-6">
                <div className="w-14 h-14 shimmer rounded-2xl" />
                <div className="h-4 w-24 shimmer rounded-lg" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Categories skeleton */}
      <div className="py-16 bg-[#f2f3f6]">
        <div className="container mx-auto px-4 md:px-8">
          <div className="mb-12 space-y-3">
            <div className="h-3 w-20 shimmer rounded-full" />
            <div className="h-8 w-72 shimmer rounded-lg" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="bg-white rounded-3xl p-8 space-y-4">
                <div className="w-14 h-14 shimmer rounded-2xl" />
                <div className="h-5 w-40 shimmer rounded-lg" />
                <div className="h-4 w-24 shimmer rounded-lg" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
