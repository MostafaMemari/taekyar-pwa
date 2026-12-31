import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

function StudentRowSkeleton() {
  return (
    <Card className="flex-row items-center gap-3 px-3 py-3" aria-hidden="true">
      <Skeleton className="size-10 shrink-0 rounded-full" />
      <div className="min-w-0 flex-1">
        <Skeleton className="h-5.5 w-32" />
        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
          <Skeleton className="h-5.5 w-14 rounded-[var(--ui-badge-radius)]" />
          <Skeleton className="h-5.5 w-24 rounded-[var(--ui-badge-radius)]" />
          <Skeleton className="h-5.5 w-16 rounded-[var(--ui-badge-radius)]" />
        </div>
      </div>
      <div className="flex w-14 shrink-0 flex-col items-center gap-1">
        <Skeleton className="h-4 w-12 rounded-[var(--ui-badge-radius)]" />
        <Skeleton className="h-4 w-8" />
      </div>
      <Skeleton className="size-4 shrink-0" />
    </Card>
  );
}

export function StudentsSkeleton() {
  return (
    <output className="mt-3 flex flex-col gap-2.5" aria-label="در حال بارگذاری هنرجویان">
      <StudentRowSkeleton />
      <StudentRowSkeleton />
      <StudentRowSkeleton />
    </output>
  );
}
