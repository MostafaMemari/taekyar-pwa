"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { CoachBand } from "@/features/coach/components/coach-band";
import { CoachPageHeader } from "@/features/coach/components/coach-page-header";
import { CoachSheet } from "@/features/coach/components/coach-sheet";
import { ErrorState } from "@/features/coach/components/error-state";
import { SectionHeading } from "@/features/coach/components/section-heading";
import { StudentRosterSkeleton } from "@/features/coach/components/student-roster-skeleton";
import { useClassAttendance } from "@/features/coach/hooks/use-attendance";
import { useSession } from "@/features/coach/hooks/use-sessions";
import { apiErrorMessage } from "@/lib/api/client";
import { SessionReport } from "./session-report";

const WEEKDAY_CELLS = Array.from({ length: 7 }, (_, index) => `weekday-${index}`);
const DAY_CELLS = Array.from({ length: 35 }, (_, index) => `day-${index}`);

export function SessionReportView({ sessionId, initialDate }: { sessionId: string; initialDate: string }) {
  const router = useRouter();
  const session = useSession(sessionId);
  const roster = useClassAttendance(sessionId, initialDate);

  const changeDate = (date: string) => router.replace(`/coach/sessions/${sessionId}/report?date=${date}`);

  if (session.error || roster.error) {
    return (
      <main className="px-4 pt-[max(1rem,env(safe-area-inset-top))]">
        <CoachPageHeader title="گزارش جلسه" backHref={`/coach/sessions/${sessionId}`} />
        <ErrorState
          className="mt-4"
          title="خواندن گزارش جلسه انجام نشد"
          message={apiErrorMessage(session.error ?? roster.error)}
          onRetry={() => {
            void session.mutate();
            void roster.mutate();
          }}
        />
      </main>
    );
  }

  if (!session.data || !roster.data) return <ReportSkeleton sessionId={sessionId} />;

  return <SessionReport session={session.data} date={initialDate} entries={roster.data} onDateChange={changeDate} />;
}

function ReportSkeleton({ sessionId }: { sessionId: string }) {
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
              render={<Link href={`/coach/sessions/${sessionId}`} />}
              nativeButton={false}
            >
              <ChevronRight aria-hidden="true" />
            </Button>
            <Skeleton className="h-7 w-20 shrink-0 rounded-[var(--ui-badge-radius)] bg-white/15" />
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <span className="size-11 rounded-full band-control" aria-hidden="true" />
          </div>
        </div>

        <div className="mt-4 flex items-center gap-3.5">
          <Skeleton className="size-16 shrink-0 rounded-[var(--ui-card-radius)] bg-white/20" />
          <div className="min-w-0 flex-1">
            <Skeleton className="h-7 w-1/2 bg-white/25" />
            <Skeleton className="mt-1 h-3.5 w-1/3 bg-white/15" />
            <div className="mt-2 flex flex-wrap gap-1.5">
              <Skeleton className="h-6 w-20 rounded-[var(--ui-badge-radius)] bg-white/15" />
              <Skeleton className="h-6 w-24 rounded-[var(--ui-badge-radius)] bg-white/15" />
              <Skeleton className="h-6 w-16 rounded-[var(--ui-badge-radius)] bg-white/15" />
            </div>
          </div>
        </div>
      </CoachBand>

      <CoachSheet className="flex flex-col gap-4">
        <output className="flex flex-col gap-4" aria-label="در حال بارگذاری گزارش جلسه">
          <Card className="gap-0 p-4">
            <div className="mb-1.5 flex items-center gap-1.5">
              <Skeleton className="size-3.5" />
              <Skeleton className="h-3 w-16" />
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

            <div className="mt-4 flex flex-col gap-2.5 border-t border-[var(--line-2)] pt-4">
              <div className="flex flex-col gap-1">
                <Skeleton className="h-3 w-14" />
                <Skeleton className="h-8 w-20" />
              </div>
              <Skeleton className="h-2 w-full rounded-full" />
              <div className="flex flex-wrap gap-x-3 gap-y-1">
                {[0, 1, 2, 3].map((item) => (
                  <Skeleton key={item} className="h-4 w-14" />
                ))}
              </div>
            </div>

            <Skeleton className="mx-auto mt-3 h-3 w-2/3" />
          </Card>

          <div className="rounded-(--ui-control-radius) bg-info-soft/60 p-3">
            <Skeleton className="h-3 w-3/4" />
            <Skeleton className="mt-2.5 h-9 w-full rounded-(--ui-control-radius)" />
          </div>

          <section>
            <SectionHeading title="توضیح های ثبت شده" action={<Skeleton className="h-5 w-16 rounded-full" />} />
            <StudentRosterSkeleton rows={2} />
          </section>

          <section>
            <SectionHeading title="وضعیت هنرجویان" action={<Skeleton className="h-8 w-24 rounded-(--ui-control-radius)" />} />
            <StudentRosterSkeleton rows={4} />
            <Skeleton className="mx-auto mt-2 h-3 w-28" />
          </section>

          <div className="flex items-center gap-2">
            <Skeleton className="h-11 flex-[2] rounded-(--ui-control-radius)" />
            <Skeleton className="h-11 flex-1 rounded-(--ui-control-radius)" />
          </div>
        </output>
      </CoachSheet>
    </main>
  );
}
