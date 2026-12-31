import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export function StudentRosterSkeleton({ rows = 4, className }: { rows?: number; className?: string }) {
  return (
    <div className={cn("flex flex-col gap-2.5", className)} aria-hidden="true">
      {Array.from({ length: rows }, (_, index) => index + 1).map((position) => (
        <Card key={position} className="flex-row items-center gap-3 p-3.5">
          <Skeleton className="size-10 shrink-0 rounded-full" />
          <div className="flex min-h-11 min-w-0 flex-1 flex-col justify-center">
            <Skeleton className="h-3.5 w-28" />
            <Skeleton className="mt-2 h-2.5 w-24" />
          </div>
          <Skeleton className="size-8 shrink-0 rounded-[var(--ui-control-radius)]" />
        </Card>
      ))}
    </div>
  );
}
