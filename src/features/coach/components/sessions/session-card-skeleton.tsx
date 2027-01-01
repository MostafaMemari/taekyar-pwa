import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export function SessionCardSkeleton({
  showClub = true,
  showDetails = true,
  className,
}: {
  showClub?: boolean;
  showDetails?: boolean;
  className?: string;
}) {
  return (
    <Card className={cn("gap-0 p-0", className)} aria-hidden="true">
      <div className="p-4 pb-3">
        <div className="flex items-center gap-3">
          <Skeleton className="h-14 w-14 shrink-0 rounded-(--ui-control-radius)" />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <Skeleton className="h-5.5 w-2/5" />
              <Skeleton className="h-5.5 w-14 shrink-0 rounded-(--ui-badge-radius)" />
            </div>
            {showClub ? <Skeleton className="mt-1 h-4.5 w-1/3" /> : null}
            {showDetails ? (
              <div className="mt-1 flex items-center gap-2">
                <Skeleton className="h-4.5 w-24" />
                <Skeleton className="h-4.5 w-12" />
              </div>
            ) : null}
          </div>
          <Skeleton className="size-4 shrink-0" />
        </div>
      </div>

      <div className="flex h-11 items-center justify-between border-t border-[var(--line-2)] bg-[var(--surface-2)] px-4">
        <Skeleton className="h-4.5 w-24" />
        <Skeleton className="size-3.5" />
      </div>
    </Card>
  );
}
