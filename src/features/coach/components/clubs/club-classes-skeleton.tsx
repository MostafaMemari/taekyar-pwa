import { Skeleton } from "@/components/ui/skeleton";
import { SessionCardSkeleton } from "@/features/coach/components/sessions/session-card-skeleton";

export function ClubClassesSkeleton() {
  return (
    <section>
      <div className="flex w-fit gap-3" aria-hidden="true">
        <Skeleton className="h-8 w-[4.25rem] rounded-(--ui-badge-radius)" />
        <Skeleton className="h-8 w-[4.75rem] rounded-(--ui-badge-radius)" />
        <Skeleton className="h-8 w-[4.25rem] rounded-(--ui-badge-radius)" />
      </div>

      <output className="mt-3 flex flex-col gap-2.5" aria-label="در حال بارگذاری کلاس های باشگاه">
        <SessionCardSkeleton showClub={false} />
        <SessionCardSkeleton showClub={false} />
      </output>
    </section>
  );
}
