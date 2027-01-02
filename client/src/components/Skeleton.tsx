export const Bone = ({ className = "" }: { className?: string }) => (
  <span aria-hidden="true" className={`block animate-pulse rounded-xl bg-zinc-200/70 ${className}`} />
);

export const FeedSkeleton = () => (
  <div className="space-y-4" role="status" aria-label="Loading">
    {[1, 2, 3].map((i) => (
      <div key={i} className="space-y-3 rounded-3xl border border-zinc-200 p-6">
        <div className="flex gap-3">
          <Bone className="h-11 w-11" />
          <div className="space-y-2"><Bone className="h-3 w-28" /><Bone className="h-3 w-16" /></div>
        </div>
        <Bone className="h-3 w-full" />
        <Bone className="h-3 w-2/3" />
      </div>
    ))}
  </div>
);