export default function AdminLoading() {
  return (
    <div className="space-y-8 animate-pulse">
      {/* Page header skeleton */}
      <div className="space-y-2">
        <div className="h-7 w-48 bg-[#e7e8eb] rounded-lg" />
        <div className="h-4 w-72 bg-[#e7e8eb] rounded-lg" />
      </div>

      {/* KPI Cards skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="bg-white rounded-2xl p-6 shadow-sm space-y-3"
          >
            <div className="flex items-center justify-between">
              <div className="h-10 w-10 bg-[#e7e8eb] rounded-xl" />
              <div className="h-3 w-16 bg-[#e7e8eb] rounded-lg" />
            </div>
            <div className="h-8 w-20 bg-[#e7e8eb] rounded-lg" />
            <div className="h-3 w-24 bg-[#e7e8eb] rounded-lg" />
          </div>
        ))}
      </div>

      {/* Chart skeleton */}
      <div className="bg-white rounded-2xl p-6 shadow-sm">
        <div className="h-5 w-36 bg-[#e7e8eb] rounded-lg mb-6" />
        <div className="h-64 bg-[#e7e8eb] rounded-xl" />
      </div>

      {/* Table skeleton */}
      <div className="bg-white rounded-2xl p-6 shadow-sm space-y-4">
        <div className="h-5 w-40 bg-[#e7e8eb] rounded-lg" />
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex items-center gap-4 py-3 border-b border-[#f2f3f6] last:border-0">
            <div className="h-10 w-10 bg-[#e7e8eb] rounded-xl shrink-0" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-3/4 bg-[#e7e8eb] rounded-lg" />
              <div className="h-3 w-1/2 bg-[#e7e8eb] rounded-lg" />
            </div>
            <div className="h-6 w-16 bg-[#e7e8eb] rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
}
