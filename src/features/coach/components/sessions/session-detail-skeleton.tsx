import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { CoachBand } from "@/features/coach/components/coach-band";
import { CoachSheet } from "@/features/coach/components/coach-sheet";
import { SectionHeading } from "@/features/coach/components/section-heading";
import { StudentRosterSkeleton } from "@/features/coach/components/student-roster-skeleton";

export function SessionDetailSkeleton() {
  return (
    <main>
      <CoachBand>
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <Button
              variant="ghost"
              size="icon"
              aria-label="بازگشت"
              className="size-11 shrink-0 band-control text-white"
              render={<Link href="/coach/sessions" />}
              nativeButton={false}
            >
              <ChevronRight aria-hidden="true" />
            </Button>
            <Skeleton className="h-7 w-14 shrink-0 rounded-[var(--ui-badge-radius)] bg-white/15" />
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <span className="size-11 rounded-full band-control" aria-hidden="true" />
            <span className="size-11 rounded-full band-control" aria-hidden="true" />
          </div>
        </div>

        <div className="mt-4 flex items-center gap-3.5">
          <Skeleton className="size-16 shrink-0 rounded-[var(--ui-card-radius)] bg-white/20" />
          <div className="min-w-0 flex-1">
            <Skeleton className="h-7 w-1/2 bg-white/25" />
            <Skeleton className="mt-1 h-3.5 w-1/4 bg-white/15" />
            <div className="mt-2 flex flex-wrap gap-1.5">
              <Skeleton className="h-6 w-24 rounded-[var(--ui-badge-radius)] bg-white/15" />
              <Skeleton className="h-6 w-20 rounded-[var(--ui-badge-radius)] bg-white/15" />
            </div>
          </div>
        </div>
      </CoachBand>

      <CoachSheet className="flex flex-col gap-4">
        <output className="flex flex-col gap-4" aria-label="در حال بارگذاری مشخصات کلاس">
          <div className="grid grid-cols-2 gap-3">
            <Skeleton className="h-11 rounded-[var(--ui-control-radius)]" />
            <Skeleton className="h-11 rounded-[var(--ui-control-radius)]" />
          </div>

          <section>
            <SectionHeading
              title="هنرجویان کلاس"
              action={
                <div className="flex items-center gap-2">
                  <Skeleton className="h-5 w-14 shrink-0 rounded-full" />
                  <Skeleton className="h-8 w-20 shrink-0 rounded-[var(--ui-control-radius)]" />
                </div>
              }
            />
            <div className="w-fit flex-wrap" aria-hidden="true">
              <div className="flex gap-1">
                <Skeleton className="h-8 w-14 rounded-[var(--ui-badge-radius)]" />
                <Skeleton className="h-8 w-16 rounded-[var(--ui-badge-radius)]" />
                <Skeleton className="h-8 w-12 rounded-[var(--ui-badge-radius)]" />
              </div>
            </div>
            <StudentRosterSkeleton className="mt-3" />
          </section>
        </output>
      </CoachSheet>
    </main>
  );
}
