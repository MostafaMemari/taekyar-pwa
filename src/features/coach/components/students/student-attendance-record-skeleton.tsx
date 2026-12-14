import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function StudentAttendanceRecordSkeleton() {
  return (
    <Card className="flex-row items-center gap-3 p-3" aria-hidden="true">
      <Skeleton className="size-10 shrink-0 rounded-[var(--ui-control-radius)]" />
      <div className="min-w-0 flex-1">
        <Skeleton className="h-3.5 w-2/5" />
        <Skeleton className="mt-1.5 h-2.5 w-3/5" />
      </div>
      <Skeleton className="h-5 w-14 shrink-0 rounded-full" />
    </Card>
  );
}
