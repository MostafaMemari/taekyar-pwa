import { Fragment } from "react";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export function StudentRosterSkeleton({ rows = 4, className }: { rows?: number; className?: string }) {
  return (
    <Card className={cn("gap-0 px-4 py-1", className)} aria-hidden="true">
      {Array.from({ length: rows }, (_, index) => index + 1).map((position) => (
        <Fragment key={position}>
          {position > 1 ? <Separator /> : null}
          <div className="flex items-center gap-3 py-2.5">
            <Skeleton className="size-9 shrink-0 rounded-full" />
            <div className="min-w-0 flex-1">
              <Skeleton className="h-3.5 w-32" />
              <Skeleton className="mt-1.5 h-2.5 w-24" />
            </div>
            <Skeleton className="h-5 w-12 shrink-0 rounded-full" />
          </div>
        </Fragment>
      ))}
    </Card>
  );
}
