import { Skeleton } from "@/components/ui/skeleton";
import { SessionCardSkeleton } from "@/features/coach/components/sessions/session-card-skeleton";

export function ClubClassesSkeleton() {
  return (
    <section>
      <div className="flex w-fit gap-1" aria-hidden="true">
        <Skeleton className="h-8 w-14 rounded-[var(--ui-badge-radius)]" />
        <Skeleton className="h-8 w-16 rounded-[var(--ui-badge-radius)]" />
        <Skeleton className="h-8 w-12 rounded-[var(--ui-badge-radius)]" />
      </div>

      <output className="mt-3 flex flex-col gap-2.5" aria-label="در حال بارگذاری کلاس های باشگاه">
        <SessionCardSkeleton />
        <SessionCardSkeleton />
      </output>
    </section>
  );
}
