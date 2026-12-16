import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ActionDock } from "@/features/coach/components/action-dock";
import { SectionHeading } from "@/features/coach/components/section-heading";

const WEEKDAY_CELLS = Array.from({ length: 7 }, (_, index) => `weekday-${index}`);
const DAY_CELLS = Array.from({ length: 35 }, (_, index) => `day-${index}`);

export function AttendanceFormSkeleton() {
  return (
    <>
      <output className="flex flex-col gap-4" aria-label="در حال بارگذاری حضور و غیاب">
        <div className="flex items-center gap-1.5">
          <Skeleton className="-ms-2 size-11 shrink-0 rounded-(--ui-control-radius)" />
          <div className="min-w-0 flex-1">
            <Skeleton className="h-5 w-2/5" />
            <Skeleton className="mt-1 h-3 w-1/4" />
          </div>
          <Skeleton className="size-10 shrink-0 rounded-(--ui-control-radius)" />
        </div>

        <Card className="mt-2 gap-0 p-4">
          <div className="flex items-center gap-3">
            <Skeleton className="size-10 shrink-0 rounded-[var(--ui-control-radius)]" />
            <div className="min-w-0 flex-1">
              <Skeleton className="h-3.5 w-2/5" />
              <Skeleton className="mt-1.5 h-2.5 w-1/4" />
            </div>
            <Skeleton className="h-5 w-16 shrink-0 rounded-full" />
          </div>

          <div className="mt-3 border-t border-[var(--line-2)] pt-3">
            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-x-2 gap-y-3">
              <Skeleton className="h-3.5 w-28" />
              <div className="flex gap-1.5">
                <Skeleton className="h-8 w-14 rounded-(--ui-control-radius)" />
                <Skeleton className="h-8 w-16 rounded-(--ui-control-radius)" />
                <Skeleton className="h-8 w-16 rounded-(--ui-control-radius)" />
              </div>
            </div>

            <div className="mb-2 flex items-center justify-between gap-2">
              <Skeleton className="size-9 rounded-(--ui-control-radius)" />
              <Skeleton className="h-4 w-24" />
              <Skeleton className="size-9 rounded-(--ui-control-radius)" />
            </div>
            <div className="grid grid-cols-7 gap-x-0.5 gap-y-2">
              {WEEKDAY_CELLS.map((cell) => (
                <Skeleton key={cell} className="mx-auto h-4 w-7" />
              ))}
              {DAY_CELLS.map((cell) => (
                <Skeleton key={cell} className="mx-auto size-9 rounded-(--ui-control-radius)" />
              ))}
            </div>
          </div>
        </Card>

        <div className="mt-3 flex items-center gap-3 rounded-(--ui-card-radius) border border-[var(--card-line)] bg-card px-4 py-3 shadow-[var(--card-shadow)]">
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-3 w-16" />
            </div>
            <Skeleton className="mt-2 h-1.5 w-full rounded-full" />
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {[0, 1, 2, 3].map((badge) => (
                <Skeleton key={badge} className="h-5 w-16 rounded-full" />
              ))}
            </div>
          </div>
          <Skeleton className="h-9 w-20 shrink-0 rounded-(--ui-control-radius)" />
        </div>

        <section className="mt-4">
          <SectionHeading
            title="هنرجویان کلاس"
            action={
              <div className="flex items-center gap-1.5">
                <Skeleton className="h-7 w-24 shrink-0 rounded-(--ui-control-radius)" />
                <Skeleton className="h-5 w-14 shrink-0 rounded-full" />
              </div>
            }
          />
          <div className="flex flex-col gap-2.5">
            {[0, 1, 2].map((index) => (
              <Card key={index} className="gap-0 p-3.5">
                <div className="flex items-center gap-2.5">
                  <Skeleton className="size-9 shrink-0 rounded-full" />
                  <Skeleton className="h-3.5 w-32 flex-1" />
                  <Skeleton className="h-7 w-16 shrink-0 rounded-full" />
                </div>
                <Skeleton className="mt-3 h-11 w-full rounded-(--ui-control-radius)" />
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
