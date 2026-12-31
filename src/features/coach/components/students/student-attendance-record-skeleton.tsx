import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function StudentAttendanceRecordSkeleton() {
  return (
    <Card className="flex-row items-center gap-3 p-3" aria-hidden="true">
      <Skeleton className="size-10 shrink-0 rounded-(--ui-control-radius)" />
      <div className="min-w-0 flex-1">
        <Skeleton className="h-5.5 w-2/5" />
        <Skeleton className="mt-0.5 h-4.5 w-3/5" />
      </div>
      <div className="flex shrink-0 items-center gap-1.5">
        <Skeleton className="size-1.5 rounded-full" />
        <Skeleton className="h-4.5 w-12" />
      </div>
    </Card>
  );
}
