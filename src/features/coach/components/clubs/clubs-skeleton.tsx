import { Card, CardFooter } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";

function SessionRowSkeleton() {
  return (
    <div className="flex items-center gap-3 px-4 py-3" aria-hidden="true">
      <Skeleton className="h-14 w-14 shrink-0 rounded-(--ui-control-radius)" />
      <div className="min-w-0 flex-1">
        <Skeleton className="h-5.5 w-2/5" />
        <div className="mt-1 flex gap-1.5">
          <Skeleton className="h-6 w-12 rounded-(--ui-badge-radius)" />
          <Skeleton className="h-6 w-12 rounded-(--ui-badge-radius)" />
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-1.5">
        <Skeleton className="h-4 w-12" />
        <Skeleton className="size-4 shrink-0" />
      </div>
    </div>
  );
}

function ClubCardSkeleton() {
  return (
    <Card className="gap-0 p-0" aria-hidden="true">
      <div className="flex items-center gap-3 p-4">
        <Skeleton className="size-12 shrink-0 rounded-(--ui-control-radius)" />
        <div className="min-w-0 flex-1">
          <Skeleton className="h-6.5 w-2/3" />
          <div className="mt-1.5 flex flex-wrap items-center gap-2">
            <Skeleton className="h-5.5 w-12 rounded-(--ui-badge-radius)" />
            <Skeleton className="h-5 w-14 rounded-(--ui-badge-radius)" />
            <Skeleton className="h-5 w-16 rounded-(--ui-badge-radius)" />
          </div>
        </div>
        <Skeleton className="size-4 shrink-0" />
      </div>

      <Separator />
      <SessionRowSkeleton />
      <Separator />
      <SessionRowSkeleton />

      <CardFooter className="gap-1.5 px-2 py-2">
        {[0, 1, 2, 3].map((index) => (
          <div key={index} className="flex min-w-0 flex-1 flex-col items-center gap-1.5 px-1 py-2">
            <Skeleton className="size-10 rounded-(--ui-control-radius)" />
            <Skeleton className="h-4.5 w-12" />
          </div>
        ))}
      </CardFooter>
    </Card>
  );
}

export function ClubsSkeleton() {
  return (
    <output className="flex flex-col gap-3.5" aria-label="در حال بارگذاری باشگاه ها">
      <ClubCardSkeleton />
      <ClubCardSkeleton />
    </output>
  );
}
