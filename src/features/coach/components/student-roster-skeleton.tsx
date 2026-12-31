import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export function StudentRosterSkeleton({ rows = 4, className }: { rows?: number; className?: string }) {
  return (
    <div className={cn("flex flex-col gap-2.5", className)} aria-hidden="true">
      {Array.from({ length: rows }, (_, index) => index + 1).map((position) => (
        <Card key={position} className="flex-row items-center gap-2 p-3.5">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <Skeleton className="size-10 shrink-0 rounded-full" />
            <div className="flex min-h-11 min-w-0 flex-1 flex-col justify-center">
              <Skeleton className="h-5.5 w-28" />
              <Skeleton className="mt-1 h-4.5 w-24" />
            </div>
          </div>
          <Skeleton className="size-8 shrink-0 rounded-(--ui-control-radius)" />
        </Card>
      ))}
    </div>
  );
}
