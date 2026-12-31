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
            <div className="min-w-0 flex-1">
              <div className="flex min-w-0 items-center gap-2">
                <Skeleton className="h-7.5 w-32 bg-white/25" />
                <Skeleton className="h-6.5 w-14 shrink-0 rounded-(--ui-badge-radius) bg-white/15" />
              </div>
              <Skeleton className="mt-1 h-4.5 w-24 bg-white/15" />
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <span className="size-11 band-control" aria-hidden="true" />
            <span className="size-11 band-control" aria-hidden="true" />
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          <Skeleton className="h-6.5 w-24 rounded-(--ui-badge-radius) bg-white/15" />
          <Skeleton className="h-6.5 w-20 rounded-(--ui-badge-radius) bg-white/15" />
        </div>
      </CoachBand>

      <CoachSheet className="flex flex-col gap-4">
        <output className="flex flex-col gap-4" aria-label="در حال بارگذاری مشخصات کلاس">
          <Skeleton className="h-11 rounded-(--ui-control-radius)" />

          <section>
            <SectionHeading
              title="هنرجویان کلاس"
              action={
                <div className="flex items-center gap-2">
                  <Skeleton className="h-5.5 w-14 shrink-0 rounded-(--ui-badge-radius)" />
                  <Skeleton className="h-8 w-20 shrink-0 rounded-(--ui-control-radius)" />
                </div>
              }
            />
            <div className="flex w-fit flex-wrap gap-3" aria-hidden="true">
              <Skeleton className="h-8 w-[4.25rem] rounded-(--ui-badge-radius)" />
              <Skeleton className="h-8 w-[4.75rem] rounded-(--ui-badge-radius)" />
              <Skeleton className="h-8 w-[4.25rem] rounded-(--ui-badge-radius)" />
            </div>
            <StudentRosterSkeleton className="mt-3" />
          </section>
        </output>
      </CoachSheet>
    </main>
  );
}
