import React from 'react';

interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className = '' }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={`eb-skeleton rounded-lg ${className}`}
    />
  );
}

export function DashboardStatsSkeleton({ count = 4 }: { count?: number }) {
  const gridCols =
    count === 3
      ? 'grid-cols-1 sm:grid-cols-3'
      : count === 2
        ? 'grid-cols-1 sm:grid-cols-2'
        : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4';

  return (
    <div className={`grid ${gridCols} gap-4`}>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="bg-white dark:bg-[#111622] rounded-2xl border border-gray-200/80 dark:border-gray-800 p-5 space-y-3"
        >
          <div className="flex items-center justify-between">
            <Skeleton className="h-3.5 w-24 rounded-md" />
            <Skeleton className="h-8 w-8 rounded-xl" />
          </div>
          <Skeleton className="h-7 w-16 rounded-md" />
          <Skeleton className="h-3 w-32 rounded-md" />
        </div>
      ))}
    </div>
  );
}

export function DashboardTableSkeleton({
  rows = 6,
  cols = 5,
  withHeader = true,
}: {
  rows?: number;
  cols?: number;
  withHeader?: boolean;
}) {
  return (
    <div className="bg-white dark:bg-[#111622] rounded-2xl border border-gray-200/80 dark:border-gray-800 overflow-hidden">
      {withHeader && (
        <div className="p-4 sm:p-5 border-b border-gray-100 dark:border-gray-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <Skeleton className="h-9 w-full sm:w-72 rounded-xl" />
          <div className="flex items-center gap-2">
            <Skeleton className="h-9 w-28 rounded-xl" />
            <Skeleton className="h-9 w-24 rounded-xl" />
          </div>
        </div>
      )}

      <div className="divide-y divide-gray-100 dark:divide-gray-800/80">
        {Array.from({ length: rows }).map((_, rIdx) => (
          <div key={rIdx} className="p-4 sm:px-5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <Skeleton className="h-9 w-9 rounded-full shrink-0" />
              <div className="space-y-2 flex-1 min-w-0 max-w-xs">
                <Skeleton className="h-3.5 w-3/4 rounded-md" />
                <Skeleton className="h-3 w-1/2 rounded-md" />
              </div>
            </div>
            {Array.from({ length: Math.max(1, cols - 2) }).map((_, cIdx) => (
              <Skeleton
                key={cIdx}
                className={`h-3.5 rounded-md hidden ${cIdx === 0 ? 'sm:block w-24' : 'md:block w-20'}`}
              />
            ))}
            <Skeleton className="h-7 w-20 rounded-xl shrink-0" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function DashboardCardGridSkeleton({
  count = 6,
  cols = 3,
}: {
  count?: number;
  cols?: 2 | 3;
}) {
  const gridClass =
    cols === 2
      ? 'grid-cols-1 md:grid-cols-2'
      : 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3';

  return (
    <div className={`grid ${gridClass} gap-4 sm:gap-5`}>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="bg-white dark:bg-[#111622] rounded-2xl border border-gray-200/80 dark:border-gray-800 p-5 sm:p-6 space-y-4"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-2 flex-1">
              <Skeleton className="h-4 w-2/3 rounded-md" />
              <Skeleton className="h-3 w-1/2 rounded-md" />
            </div>
            <Skeleton className="h-6 w-16 rounded-full shrink-0" />
          </div>
          <div className="p-3.5 rounded-xl bg-gray-50/70 dark:bg-white/[0.03] border border-gray-100 dark:border-gray-800/80 space-y-2.5">
            <Skeleton className="h-3 w-1/3 rounded-md" />
            <Skeleton className="h-5 w-1/2 rounded-md" />
          </div>
          <div className="flex items-center justify-between gap-3 pt-1">
            <Skeleton className="h-8 flex-1 rounded-xl" />
            <Skeleton className="h-8 w-24 rounded-xl shrink-0" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function DashboardListSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="divide-y divide-gray-100 dark:divide-gray-800/80">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="p-4 space-y-2.5">
          <div className="flex items-center justify-between gap-3">
            <Skeleton className="h-4 w-2/3 rounded-md" />
            <Skeleton className="h-5 w-16 rounded-full shrink-0" />
          </div>
          <Skeleton className="h-3 w-1/2 rounded-md" />
        </div>
      ))}
    </div>
  );
}

export function DashboardPageSkeleton({
  statCount = 4,
  variant = 'table',
}: {
  statCount?: number;
  variant?: 'table' | 'cards' | 'form';
}) {
  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-[#111622] rounded-2xl border border-gray-200/80 dark:border-gray-800 p-5 sm:p-6 space-y-3">
        <Skeleton className="h-5 w-32 rounded-full" />
        <Skeleton className="h-7 w-64 max-w-full rounded-md" />
        <Skeleton className="h-4 w-96 max-w-full rounded-md" />
      </div>

      {statCount > 0 && <DashboardStatsSkeleton count={statCount} />}

      {variant === 'cards' ? (
        <DashboardCardGridSkeleton count={6} />
      ) : variant === 'form' ? (
        <div className="bg-white dark:bg-[#111622] rounded-2xl border border-gray-200/80 dark:border-gray-800 p-5 sm:p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="space-y-2">
                <Skeleton className="h-3.5 w-24 rounded-md" />
                <Skeleton className="h-10 w-full rounded-xl" />
              </div>
            ))}
          </div>
        </div>
      ) : (
        <DashboardTableSkeleton rows={6} />
      )}
    </div>
  );
}
