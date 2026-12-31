"use client";

import { Skeleton } from "@/components/ui/skeleton";

export function ClubFormFieldsSkeleton() {
  return (
    <output className="flex flex-col gap-3.5" aria-label="در حال بارگذاری اطلاعات باشگاه">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-5.5 w-24" />
        <Skeleton className="h-12 w-full rounded-(--ui-control-radius)" />
      </div>
      <div className="flex flex-col gap-2">
        <Skeleton className="h-5.5 w-14" />
        <Skeleton className="min-h-24 w-full rounded-(--ui-control-radius)" />
      </div>
    </output>
  );
}
