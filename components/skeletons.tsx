import { Skeleton } from "@/components/ui/skeleton";

/** Full-page loading skeleton for dashboard view */
export function DashboardSkeleton() {
  return (
    <div className="animate-fade-in space-y-8 p-6">
      {/* ── Header skeleton ── */}
      <div className="space-y-3">
        <Skeleton className="h-8 w-[280px] skeleton-pulse" />
        <Skeleton className="h-4 w-[180px] skeleton-pulse" />
      </div>

      {/* ── Stat cards skeleton ── */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="border border-border bg-card p-5 space-y-3"
            style={{ animationDelay: `${i * 80}ms` }}
          >
            <Skeleton className="h-3 w-[100px] skeleton-pulse" />
            <Skeleton className="h-7 w-[140px] skeleton-pulse" />
            <Skeleton className="h-3 w-[80px] skeleton-pulse" />
          </div>
        ))}
      </div>

      {/* ── Content area skeleton ── */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Main content */}
        <div className="lg:col-span-2 border border-border bg-card p-5 space-y-4">
          <Skeleton className="h-5 w-[200px] skeleton-pulse" />
          <Skeleton className="h-[250px] w-full skeleton-pulse" />
        </div>
        {/* Side panel */}
        <div className="border border-border bg-card p-5 space-y-4">
          <Skeleton className="h-5 w-[150px] skeleton-pulse" />
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex items-center gap-3">
              <Skeleton className="h-8 w-8 skeleton-pulse" />
              <div className="space-y-2 flex-1">
                <Skeleton className="h-3 w-full skeleton-pulse" />
                <Skeleton className="h-3 w-[60%] skeleton-pulse" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Card-only skeleton for partial loading */
export function CardSkeleton() {
  return (
    <div className="border border-border bg-card p-5 space-y-3">
      <Skeleton className="h-4 w-[120px] skeleton-pulse" />
      <Skeleton className="h-6 w-[180px] skeleton-pulse" />
      <Skeleton className="h-3 w-[100px] skeleton-pulse" />
    </div>
  );
}

/** List skeleton for data tables */
export function ListSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="border border-border bg-card divide-y divide-border">
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="flex items-center gap-4 px-4 py-3"
          style={{ animationDelay: `${i * 50}ms` }}
        >
          <Skeleton className="h-8 w-8 skeleton-pulse" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3 w-[60%] skeleton-pulse" />
            <Skeleton className="h-3 w-[40%] skeleton-pulse" />
          </div>
          <Skeleton className="h-6 w-[70px] skeleton-pulse" />
        </div>
      ))}
    </div>
  );
}
