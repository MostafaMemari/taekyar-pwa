"use client";

import { Info } from "lucide-react";
import { useRouter } from "next/navigation";
import { parseAsString, useQueryState } from "nuqs";
import { useEffect, useState } from "react";
import { toast } from "@/components/ding-toaster";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CoachPageHeader } from "@/features/coach/components/coach-page-header";
import { ErrorState } from "@/features/coach/components/error-state";
import { PAGE_ENTER } from "@/features/coach/components/page-enter";
import { SessionTime } from "@/features/coach/components/sessions/session-time";
import { useClassAttendance, useClassAttendanceDates } from "@/features/coach/hooks/use-attendance";
import { useSaveAttendance } from "@/features/coach/hooks/use-attendance-mutations";
import { useSession } from "@/features/coach/hooks/use-sessions";
import { nextSessionDate, previousSessionDate, snapToSessionDate, WEEK_DAY_META, weekDayOfDate } from "@/features/coach/lib/coach-data";
import type { AttendanceItem, WeekDay } from "@/features/coach/types";

import { ApiError, apiErrorMessage } from "@/lib/api/client";
import { todayJalali, toGregorianDate, toJalaliDate } from "@/lib/jalali";
import { AttendanceForm } from "./attendance-form";
import { AttendanceFormSkeleton } from "./attendance-form-skeleton";
import { SessionMonthCalendar } from "./session-month-calendar";

export function AttendanceMarker({ sessionId, initialDate = "" }: { sessionId: string; initialDate?: string }) {
  const router = useRouter();
  const initialJalali = toJalaliDate(initialDate);
  const [date, setDate] = useState(initialJalali);
  const session = useSession(sessionId);
  const save = useSaveAttendance(sessionId);
  const { data: recordedDates } = useClassAttendanceDates(sessionId);

  useEffect(() => {
    if (!initialJalali) setDate(todayJalali());
  }, [initialJalali]);

  const weekDays: WeekDay[] = session.data?.weekDays ?? [];
  const isoDate = date ? toGregorianDate(date) : null;
  const sessionDate = isoDate ? snapToSessionDate(isoDate, weekDays) : null;
  const roster = useClassAttendance(sessionId, sessionDate ?? "");
  const previousIso = sessionDate ? previousSessionDate(sessionDate, weekDays) : null;
  const nextIso = sessionDate ? nextSessionDate(sessionDate, weekDays) : null;
  const todayIso = toGregorianDate(todayJalali()) ?? "";
  const [queryDate, setQueryDate] = useQueryState("date", parseAsString);
  useEffect(() => {
    if (sessionDate && sessionDate !== queryDate) void setQueryDate(sessionDate);
  }, [sessionDate, queryDate, setQueryDate]);

  const handleSave = async (items: AttendanceItem[]) => {
    if (!sessionDate) return;

    try {
      await save.trigger({ sessionDate, items });
      toast.success(`حضور و غیاب جلسه ${toJalaliDate(sessionDate)} ثبت شد`);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) router.replace("/login");
    }
  };

  const sessionError = session.error;
  const rosterError = roster.error;

  if (sessionError || rosterError) {
    return (
      <>
        <div className={PAGE_ENTER}>
          <CoachPageHeader title="ثبت حضور و غیاب" backHref={`/coach/sessions/${sessionId}`} />
        </div>
        <ErrorState
          className="mt-4"
          title="خواندن لیست حضور و غیاب انجام نشد"
          message={apiErrorMessage(sessionError ?? rosterError)}
          onRetry={() => {
            void session.mutate();
            void roster.mutate();
          }}
        />
      </>
    );
  }

  if (!date || !session.data || !roster.data) return <AttendanceFormSkeleton />;

  const shownDate = sessionDate ?? "";
  const hasUpcoming = nextIso !== null && nextIso <= todayIso;
  const clubName = session.data.club?.name ?? "باشگاه حذف شده";
  const operable = session.data.isActive && (session.data.club?.isActive ?? true);
  const total = roster.data.length;

  return (
    <>
      <div className={PAGE_ENTER}>
        <CoachPageHeader title="ثبت حضور و غیاب" subtitle={clubName} backHref={`/coach/sessions/${sessionId}`} />
      </div>

      <Card className="mt-4 gap-0 p-3.5">
        <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
          <b className="type-body-strong text-ink">{session.data.name}</b>
          <span className="text-ink-subtle" aria-hidden="true">
            ·
          </span>
          <span className="whitespace-nowrap type-caption text-ink-subtle">
            {WEEK_DAY_META[weekDayOfDate(shownDate)].label} · {toJalaliDate(shownDate)}
          </span>
          <span className="text-ink-subtle" aria-hidden="true">
            ·
          </span>
          <SessionTime
            start={session.data.startTime}
            end={session.data.endTime}
            className="whitespace-nowrap type-caption text-ink-subtle"
          />
        </div>

        <div className="mt-2 border-t border-[var(--line-2)] pt-2">
          <SessionMonthCalendar
            weekDays={weekDays}
            value={shownDate}
            capIso={todayIso}
            onChange={(iso) => setDate(toJalaliDate(iso))}
            recorded={recordedDates}
            actions={
              <>
                <Button
                  type="button"
                  variant="outline"
                  className="h-7 rounded-(--ui-control-radius) px-2 type-caption font-bold tap-target"
                  onClick={() => setDate(todayJalali())}
                >
                  امروز
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="h-7 rounded-(--ui-control-radius) px-2 type-caption font-bold tap-target"
                  onClick={() => previousIso && setDate(toJalaliDate(previousIso))}
                >
                  جلسه قبل
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="h-7 rounded-(--ui-control-radius) px-2 type-caption font-bold tap-target"
                  disabled={!hasUpcoming}
                  onClick={() => nextIso && setDate(toJalaliDate(nextIso))}
                >
                  جلسه بعد
                </Button>
              </>
            }
          />
        </div>
      </Card>

      {!operable ? (
        <Alert className="mt-4 rounded-(--ui-control-radius) border-none bg-info-soft/60 p-3 text-start">
          <Info className="text-info" aria-hidden="true" />
          <AlertDescription className="type-body text-ink-muted">این کلاس غیرفعال است و امکان ثبت حضور و غیاب وجود ندارد</AlertDescription>
        </Alert>
      ) : (
        <>
          {total === 0 ? (
            <Alert className="mt-4 rounded-(--ui-control-radius) border-none bg-info-soft/60 p-3 text-start">
              <Info className="text-info" aria-hidden="true" />
              <AlertDescription className="type-body text-ink-muted">
                هنوز هنرجویی در این کلاس ثبت نشده است. با «افزودن مهمان» می توانی حضور و غیاب این جلسه را ثبت کنی
              </AlertDescription>
            </Alert>
          ) : null}

          <AttendanceForm
            key={shownDate}
            entries={roster.data}
            pending={save.isMutating}
            error={save.error ? apiErrorMessage(save.error) : ""}
            onSave={(items) => void handleSave(items)}
          />
        </>
      )}
    </>
  );
}
