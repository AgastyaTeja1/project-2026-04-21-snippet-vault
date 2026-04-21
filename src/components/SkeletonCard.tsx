export function SkeletonCard() {
  return (
    <div className="glass-card flex flex-col gap-3 p-5" aria-busy="true" aria-label="Loading...">
      <div className="flex items-center gap-2">
        <div className="skeleton h-2.5 w-2.5 rounded-full" />
        <div className="skeleton h-4 w-3/4 rounded" />
      </div>
      <div className="skeleton h-3 w-full rounded" />
      <div className="skeleton h-3 w-2/3 rounded" />
      <div className="skeleton h-20 w-full rounded-md" />
      <div className="flex gap-1">
        <div className="skeleton h-5 w-14 rounded-full" />
        <div className="skeleton h-5 w-10 rounded-full" />
      </div>
      <div className="flex justify-between">
        <div className="skeleton h-3 w-16 rounded" />
        <div className="skeleton h-3 w-14 rounded" />
      </div>
    </div>
  )
}

export function SkeletonGrid({ count = 6 }: { count?: number }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  )
}
