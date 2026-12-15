"use client";

import { CalendarX2 } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ErrorState } from "@/features/coach/components/error-state";
import { SectionHeading } from "@/features/coach/components/section-heading";
import { SessionCard } from "@/features/coach/components/sessions/session-card";
import { SessionCardSkeleton } from "@/features/coach/components/sessions/session-card-skeleton";
import { useSessions } from "@/features/coach/hooks/use-sessions";
import { sessionIsToday } from "@/features/coach/lib/coach-data";
import { apiErrorMessage } from "@/lib/api/client";

function minutesOfDay(time: string) {
  const [hours, minutes] = time.split(":");
  return Number(hours) * 60 + Number(minutes);
}

export function DashboardTodayClasses() {
  const { data, error, isLoading, mutate } = useSessions();

  const now = new Date();
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const today = (data?.sessions ?? [])
    .filter((session) => session.isActive && (session.club?.isActive ?? true) && sessionIsToday(session.weekDays))
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  return (
    <section>
      <SectionHeading
        title="کلاس های امروز"
        action={
          <Button
            variant="link"
            size="sm"
            className="h-9 type-caption font-bold text-accent-ink tap-target"
            render={<Link href="/coach/sessions" />}
            nativeButton={false}
          >
            برنامه هفتگی
          </Button>
        }
      />

      {isLoading && !data ? (
        <div className="flex flex-col gap-2.5">
          <SessionCardSkeleton showDetails={false} />
          <SessionCardSkeleton showDetails={false} />
        </div>
      ) : error ? (
        <Card className="gap-0 p-0">
          <ErrorState
            className="p-3"
            title="خواندن کلاس های امروز انجام نشد"
            message={apiErrorMessage(error)}
            onRetry={() => void mutate()}
          />
        </Card>
      ) : today.length === 0 ? (
        <Card className="gap-0 p-0">
          <div className="flex flex-col items-center gap-2 px-4 py-5">
            <span className="grid size-11 place-items-center rounded-(--ui-control-radius) bg-muted text-ink-muted">
              <CalendarX2 className="size-5" aria-hidden="true" />
            </span>
            <p className="text-center type-caption text-ink-subtle">امروز کلاسی ندارید</p>
          </div>
        </Card>
      ) : (
        <div className="flex flex-col gap-2.5">
          {today.map((session) => (
            <SessionCard
              key={session.id}
              session={session}
              clubName={session.club?.name ?? "باشگاه حذف شده"}
              canAttend
              showStatus={false}
              showDetails={false}
              live={minutesOfDay(session.startTime) <= nowMinutes && nowMinutes < minutesOfDay(session.endTime)}
            />
          ))}
        </div>
      )}
    </section>
  );
}
