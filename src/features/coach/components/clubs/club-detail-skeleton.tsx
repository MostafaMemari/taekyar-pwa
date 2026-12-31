import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { CoachBand } from "@/features/coach/components/coach-band";
import { CoachSheet } from "@/features/coach/components/coach-sheet";
import { StudentRosterSkeleton } from "@/features/coach/components/student-roster-skeleton";
import { ClubClassesSkeleton } from "./club-classes-skeleton";

export function ClubDetailSkeleton({ tab }: { tab: "classes" | "members" }) {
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
              render={<Link href="/coach/clubs" />}
              nativeButton={false}
            >
              <ChevronRight aria-hidden="true" />
            </Button>
            <Skeleton className="h-7 w-36 bg-white/25" />
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <span className="size-11 rounded-full band-control" aria-hidden="true" />
            <span className="size-11 rounded-full band-control" aria-hidden="true" />
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          <Skeleton className="h-6 w-20 rounded-[var(--ui-badge-radius)] bg-white/15" />
          <Skeleton className="h-6 w-24 rounded-[var(--ui-badge-radius)] bg-white/15" />
        </div>
      </CoachBand>

      <CoachSheet className="flex flex-col gap-4 pb-44">
        <output className="flex flex-col gap-4" aria-label="در حال بارگذاری مشخصات باشگاه">
          <div className="grid h-11 w-full grid-cols-2 gap-1 rounded-(--ui-tab-radius) bg-muted p-1">
            <Skeleton className="rounded-(--ui-tab-radius)" />
            <Skeleton className="rounded-(--ui-tab-radius)" />
          </div>

          {tab === "members" ? (
            <section aria-hidden="true">
              <div className="flex w-fit gap-3">
                <Skeleton className="h-8 w-[4.25rem] rounded-(--ui-badge-radius)" />
                <Skeleton className="h-8 w-[4.75rem] rounded-(--ui-badge-radius)" />
                <Skeleton className="h-8 w-[4.25rem] rounded-(--ui-badge-radius)" />
              </div>
              <StudentRosterSkeleton className="mt-3" />
            </section>
          ) : (
            <ClubClassesSkeleton />
          )}
        </output>
      </CoachSheet>

      <div className="fab-dock">
        {tab === "members" ? (
          <Skeleton className="pointer-events-auto h-12 w-48 rounded-full" />
        ) : (
          <div className="pointer-events-auto grid w-full max-w-md grid-cols-2 gap-3 px-4">
            <Skeleton className="h-12 rounded-full" />
            <Skeleton className="h-12 rounded-full" />
          </div>
        )}
      </div>
    </main>
  );
}
