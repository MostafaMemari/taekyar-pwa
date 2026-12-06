"use client";

import { ClipboardCheck } from "lucide-react";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { CoachBand } from "@/features/coach/components/coach-band";
import { CoachBandBar } from "@/features/coach/components/coach-band-bar";
import { CoachSheet } from "@/features/coach/components/coach-sheet";
import { ErrorState } from "@/features/coach/components/error-state";
import { PAGE_ENTER } from "@/features/coach/components/page-enter";
import { SessionCard } from "@/features/coach/components/sessions/session-card";
import { SessionsSkeleton } from "@/features/coach/components/sessions/sessions-skeleton";
import { useClubs } from "@/features/coach/hooks/use-clubs";
import { useSessionStudentCounts, useSessions } from "@/features/coach/hooks/use-sessions";
import { activeClubIds } from "@/features/coach/lib/coach-data";
import { apiErrorMessage } from "@/lib/api/client";
import { cn } from "@/lib/utils";

export function AttendanceDirectory() {
  const { data, error, isLoading, mutate } = useSessions();
  const { data: clubData } = useClubs();
  const sessions = data?.sessions ?? [];
  const { data: counts, error: countsError, mutate: mutateCounts } = useSessionStudentCounts(sessions.map((session) => session.id));

  const readError = error ?? countsError;
  const isReady = Boolean(data) && !readError;
  const clubNames = new Map((clubData?.clubs ?? []).map((club) => [club.id, club.name]));
  const activeIds = activeClubIds(clubData?.clubs);
  const visible = sessions.filter((session) => session.isActive && activeIds.has(session.clubId));

  const retry = () => {
    void mutate();
    void mutateCounts();
  };

  return (
    <>
      <CoachBand className={PAGE_ENTER}>
        <CoachBandBar title="حضور و غیاب" icon={ClipboardCheck} />
      </CoachBand>

      <CoachSheet className={cn("flex flex-col gap-3 pb-44", PAGE_ENTER)}>
        <div aria-busy={isLoading && !readError}>
          {isLoading && !readError ? <SessionsSkeleton /> : null}

          {readError ? (
            <ErrorState className="mt-6" title="خواندن کلاس ها انجام نشد" message={apiErrorMessage(readError)} onRetry={retry} />
          ) : null}

          {isReady && visible.length === 0 ? (
            <Empty className="mt-4 min-h-[45dvh] border-none bg-transparent p-6">
              <EmptyHeader>
                <EmptyMedia variant="icon" className="size-14 rounded-[var(--ui-control-radius)] bg-brand-50 text-accent-ink">
                  <ClipboardCheck aria-hidden="true" />
                </EmptyMedia>
                <EmptyTitle className="text-[14px] font-extrabold text-ink">کلاس فعالی برای ثبت حضور نیست</EmptyTitle>
                <EmptyDescription className="text-[12px] leading-5 text-ink-subtle">
                  یک کلاس در باشگاه فعال بسازید تا حضور و غیاب آن را ثبت کنید
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : null}

          {isReady && visible.length > 0 ? (
            <div className="mt-3 flex flex-col gap-3">
              {visible.map((session) => (
                <SessionCard
                  key={session.id}
                  session={session}
                  clubName={clubNames.get(session.clubId) ?? "باشگاه حذف شده"}
                  memberCount={counts?.[session.id]}
                  canAttend
                />
              ))}
            </div>
          ) : null}
        </div>
      </CoachSheet>
    </>
  );
}
