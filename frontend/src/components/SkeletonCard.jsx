export function SkeletonCard({ compact = false }) {
  return (
    <div className="glass rounded-2xl overflow-hidden p-5 space-y-3">
      <div className="flex items-start gap-3">
        <div className={`skeleton rounded-xl flex-shrink-0 ${compact ? 'w-10 h-10' : 'w-12 h-12'}`} />
        <div className="flex-1 space-y-2">
          <div className="skeleton h-4 w-3/4 rounded" />
          <div className="skeleton h-3 w-1/3 rounded" />
        </div>
      </div>
      {!compact && <div className="skeleton h-3 w-full rounded" />}
      {!compact && <div className="skeleton h-3 w-2/3 rounded" />}
      <div className="flex gap-3">
        <div className="skeleton h-3 w-20 rounded" />
        <div className="skeleton h-3 w-16 rounded" />
      </div>
    </div>
  )
}

export function SkeletonRecommendation() {
  return (
    <div className="glass rounded-2xl overflow-hidden p-5 space-y-4">
      <div className="skeleton h-0.5 w-full rounded" />
      <div className="flex gap-4">
        <div className="skeleton w-12 h-12 rounded-xl flex-shrink-0" />
        <div className="flex-1 space-y-2">
          <div className="skeleton h-5 w-4/5 rounded" />
          <div className="skeleton h-3 w-1/4 rounded" />
        </div>
      </div>
      <div className="skeleton h-3 w-full rounded" />
      <div className="skeleton h-3 w-3/4 rounded" />
      <div className="flex gap-4">
        <div className="skeleton h-3 w-12 rounded" />
        <div className="skeleton h-3 w-12 rounded" />
        <div className="skeleton h-3 w-16 rounded" />
      </div>
      <div className="skeleton h-2 w-full rounded" />
    </div>
  )
}
