import { Skeleton } from "@/components/ui/skeleton";
import { SessionCardSkeleton } from "@/features/coach/components/sessions/session-card-skeleton";

export function ClubClassesSkeleton() {
  return (
    <section>
      <Skeleton className="h-11 w-full rounded-(--ui-tab-radius)" />

      <output className="mt-3 flex flex-col gap-2.5" aria-label="در حال بارگذاری کلاس های باشگاه">
        <SessionCardSkeleton />
        <SessionCardSkeleton />
      </output>
    </section>
  );
}
