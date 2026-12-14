/** Skeleton rows mimicking PostCard while a feed loads. */

export function PostSkeleton() {
  return (
    <div className="flex gap-3 border-b border-border px-4 py-3" aria-hidden="true">
      <div className="skeleton h-10 w-10 shrink-0 rounded-full" />
      <div className="flex-1 space-y-2 pt-1">
        <div className="skeleton h-3 w-32" />
        <div className="skeleton h-3 w-full" />
        <div className="skeleton h-3 w-2/3" />
        <div className="flex gap-6 pt-2">
          <div className="skeleton h-4 w-10 rounded-full" />
          <div className="skeleton h-4 w-10 rounded-full" />
          <div className="skeleton h-4 w-10 rounded-full" />
          <div className="skeleton h-4 w-10 rounded-full" />
        </div>
      </div>
    </div>
  );
}

export function PostSkeletonList({ count = 3 }: { count?: number }) {
  return (
    <div aria-label="Loading posts">
      {Array.from({ length: count }, (_, i) => (
        <PostSkeleton key={i} />
      ))}
    </div>
  );
}
