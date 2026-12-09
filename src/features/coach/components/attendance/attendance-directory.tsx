"use client";

import { ClipboardCheck } from "lucide-react";
import { CoachBand } from "@/features/coach/components/coach-band";
import { CoachBandBar } from "@/features/coach/components/coach-band-bar";
import { CoachSheet } from "@/features/coach/components/coach-sheet";
import { ErrorState } from "@/features/coach/components/error-state";
import { PAGE_ENTER } from "@/features/coach/components/page-enter";
import { RouteEmpty } from "@/features/coach/components/route-empty";
import { SessionCard } from "@/features/coach/components/sessions/session-card";
import { SessionsSkeleton } from "@/features/coach/components/sessions/sessions-skeleton";
import { useSessions } from "@/features/coach/hooks/use-sessions";
import { apiErrorMessage } from "@/lib/api/client";
import { cn } from "@/lib/utils";

export function AttendanceDirectory() {
  const { data, error, isLoading, mutate } = useSessions();
  const sessions = data?.sessions ?? [];
  const visible = sessions.filter((session) => session.isActive && (session.club?.isActive ?? true));

  const readError = error;
  const isReady = Boolean(data) && !readError;

  const retry = () => {
    void mutate();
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
            <RouteEmpty
              icon={ClipboardCheck}
              title="کلاس فعالی برای ثبت حضور نیست"
              description="یک کلاس در باشگاه فعال بسازید تا حضور و غیاب آن را ثبت کنید"
            />
          ) : null}

          {isReady && visible.length > 0 ? (
            <div className="mt-3 flex flex-col gap-3">
              {visible.map((session) => (
                <SessionCard
                  key={session.id}
                  session={session}
                  clubName={session.club?.name ?? "باشگاه حذف شده"}
                  memberCount={session.studentsCount}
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
