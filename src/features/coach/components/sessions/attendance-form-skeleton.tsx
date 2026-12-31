import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ActionDock } from "@/features/coach/components/action-dock";
import { SectionHeading } from "@/features/coach/components/section-heading";

const WEEKDAY_CELLS = Array.from({ length: 7 }, (_, index) => `weekday-${index}`);
const DAY_CELLS = Array.from({ length: 35 }, (_, index) => `day-${index}`);
const BADGE_CELLS = ["present", "late", "absent", "excused"];

export function AttendanceFormSkeleton() {
  return (
    <>
      <output className="block" aria-label="در حال بارگذاری حضور و غیاب">
        <div className="flex items-center gap-1.5">
          <Skeleton className="-ms-2 size-11 shrink-0 rounded-(--ui-control-radius)" />
          <div className="min-w-0 flex-1">
            <Skeleton className="h-6 w-32" />
            <Skeleton className="mt-1 h-4 w-24" />
          </div>
        </div>

        <Card className="mt-4 gap-0 p-3.5">
          <div className="flex min-h-[22px] flex-wrap items-center gap-x-1.5 gap-y-0.5">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-3.5 w-28" />
            <Skeleton className="h-3.5 w-20" />
          </div>

          <div className="mt-2 border-t border-[var(--line-2)] pt-2">
            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-x-2 gap-y-2">
              <div className="flex items-center gap-1">
                <Skeleton className="size-7 rounded-(--ui-control-radius)" />
                <Skeleton className="h-5 w-16" />
                <Skeleton className="size-7 rounded-(--ui-control-radius)" />
              </div>
              <div className="flex items-center gap-2">
                <Skeleton className="h-7 w-11 rounded-(--ui-control-radius)" />
                <Skeleton className="h-7 w-16 rounded-(--ui-control-radius)" />
                <Skeleton className="h-7 w-16 rounded-(--ui-control-radius)" />
              </div>
            </div>

            <div className="grid grid-cols-7 gap-x-0.5 gap-y-1.5">
              {WEEKDAY_CELLS.map((cell) => (
                <span key={cell} className="grid h-6 place-items-center">
                  <Skeleton className="h-3.5 w-8" />
                </span>
              ))}
              {DAY_CELLS.map((cell) => (
                <Skeleton key={cell} className="mx-auto size-8 rounded-(--ui-control-radius)" />
              ))}
            </div>

            <div className="mt-1.5 flex h-4 items-center justify-center gap-1.5">
              <Skeleton className="size-1.5 rounded-full" />
              <Skeleton className="h-3.5 w-28" />
            </div>
          </div>
        </Card>

        <div className="mt-3 rounded-(--ui-card-radius) border border-[var(--card-line)] bg-card px-4 py-3 shadow-[var(--card-shadow)]">
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-baseline gap-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 w-14" />
            </div>
            <Skeleton className="h-8 w-24 shrink-0 rounded-(--ui-control-radius)" />
          </div>
          <Skeleton className="mt-2 h-1.5 w-full rounded-full" />
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {BADGE_CELLS.map((badge) => (
              <Skeleton key={badge} className="h-[22px] w-16 rounded-(--ui-badge-radius)" />
            ))}
          </div>
        </div>

        <section className="mt-4">
          <SectionHeading
            title="هنرجویان کلاس"
            action={
              <div className="flex items-center gap-1.5">
                <Skeleton className="h-7 w-24 shrink-0 rounded-(--ui-control-radius)" />
                <Skeleton className="h-5 w-14 shrink-0 rounded-(--ui-badge-radius)" />
              </div>
            }
          />
          <div className="flex flex-col gap-2.5">
            {[0, 1, 2].map((index) => (
              <Card key={index} className="gap-0 p-3">
                <div className="flex items-center gap-2.5">
                  <Skeleton className="size-8 shrink-0 rounded-full" />
                  <Skeleton className="h-4 w-32 flex-1" />
                  <Skeleton className="h-8 w-16 shrink-0 rounded-full" />
                </div>
                <Skeleton className="mt-2.5 h-11 w-full rounded-(--ui-control-radius)" />
              </Card>
            ))}
          </div>
        </section>
      </output>

      <ActionDock>
        <Skeleton className="h-12 w-full rounded-(--ui-control-radius)" />
      </ActionDock>
    </>
  );
}
