import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function AdminRowSkeleton({
  tile = "icon",
  lines = 1,
  progress = false,
  badge = false,
}: {
  tile?: "icon" | "belt";
  lines?: number;
  progress?: boolean;
  badge?: boolean;
}) {
  return (
    <Card className="flex-row items-center gap-3 px-3 py-3" aria-hidden="true">
      {tile === "belt" ? (
        <Skeleton className="h-3.5 w-12 shrink-0" />
      ) : (
        <Skeleton className="size-10 shrink-0 rounded-(--ui-control-radius)" />
      )}

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <Skeleton className="h-5.5 w-2/5" />
          {badge ? <Skeleton className="h-6 w-14 shrink-0 rounded-(--ui-badge-radius)" /> : null}
        </div>
        {Array.from({ length: lines }, (_, index) => index + 1).map((position) => (
          <Skeleton key={position} className="mt-1 h-4.5 w-3/5" />
        ))}
        {progress ? <Skeleton className="mt-2.5 h-2 w-full rounded-full" /> : null}
      </div>

      <Skeleton className="size-4 shrink-0" />
    </Card>
  );
}
