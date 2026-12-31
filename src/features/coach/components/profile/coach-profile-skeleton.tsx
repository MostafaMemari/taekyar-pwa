import { Fragment } from "react";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { CoachBand } from "@/features/coach/components/coach-band";
import { CoachSheet } from "@/features/coach/components/coach-sheet";
import { SectionHeading } from "@/features/coach/components/section-heading";

export function CoachProfileSkeleton() {
  return (
    <main>
      <CoachBand>
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="size-11 shrink-0 band-control" aria-hidden="true" />
            <Skeleton className="h-7.5 w-20 bg-white/25" />
            <Skeleton className="h-6.5 w-12 rounded-(--ui-badge-radius) bg-white/15" />
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <span className="size-11 band-control" aria-hidden="true" />
            <span className="size-11 band-control" aria-hidden="true" />
          </div>
        </div>

        <div className="mt-4 flex items-center gap-3.5">
          <Skeleton className="size-16 shrink-0 rounded-full bg-white/20" />
          <div className="min-w-0 flex-1">
            <Skeleton className="h-7.5 w-1/2 bg-white/25" />
            <div className="mt-2 flex flex-wrap gap-1.5">
              <Skeleton className="h-6.5 w-24 rounded-(--ui-badge-radius) bg-white/15" />
              <Skeleton className="h-6.5 w-16 rounded-(--ui-badge-radius) bg-white/15" />
            </div>
          </div>
        </div>
      </CoachBand>

      <CoachSheet className="flex flex-col gap-5">
        <section aria-hidden="true">
          <SectionHeading title="اطلاعات مربی" />
          <Card className="gap-0 p-0">
            <dl className="px-4 py-2">
              {[0, 1, 2, 3].map((row) => (
                <div key={row} className="flex items-center justify-between gap-3 border-b border-[var(--line-2)] py-2.5 last:border-b-0">
                  <Skeleton className="h-4.5 w-20" />
                  <Skeleton className="h-4.5 w-2/5" />
                </div>
              ))}
            </dl>
          </Card>
        </section>

        <section aria-hidden="true">
          <SectionHeading title="تنظیمات" />
          <Card className="gap-0 p-0">
            {[0, 1, 2, 3, 4].map((row) => (
              <Fragment key={row}>
                {row > 0 ? <Separator /> : null}
                <div className="flex h-12 items-center gap-3 px-4">
                  <Skeleton className="size-4 shrink-0" />
                  <Skeleton className="h-4.5 w-1/3" />
                  <Skeleton className="ms-auto size-4 shrink-0" />
                </div>
              </Fragment>
            ))}
          </Card>

          <Card className="mt-3 gap-0 p-0">
            <div className="flex h-12 items-center gap-3 px-4">
              <Skeleton className="size-4 shrink-0" />
              <Skeleton className="h-4.5 w-24" />
            </div>
          </Card>
        </section>
      </CoachSheet>
    </main>
  );
}
