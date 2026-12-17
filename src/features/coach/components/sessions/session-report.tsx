import { CalendarDays, ClipboardCheck, Clock, Info, Users } from "lucide-react";
import Link from "next/link";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { AttendanceMeter } from "@/features/coach/components/attendance/attendance-meter";
import { CoachSheet } from "@/features/coach/components/coach-sheet";
import { PAGE_ENTER } from "@/features/coach/components/page-enter";
import { SectionHeading } from "@/features/coach/components/section-heading";
import { SessionTime } from "@/features/coach/components/sessions/session-time";
import { StatusBadge } from "@/features/coach/components/status-badge";
import { StudentRoster } from "@/features/coach/components/student-roster";
import { useClassAttendanceDates } from "@/features/coach/hooks/use-attendance";
import { type AttendanceCounts, attendanceTotal } from "@/features/coach/lib/attendance-summary";
import type { ClassAttendanceEntry, ClassSessionRecord } from "@/features/coach/types";

import { toPersianDigits } from "@/lib/digits";
import { todayJalali, toGregorianDate, toJalaliDate } from "@/lib/jalali";
import { ReportStudentPicker } from "./report-student-picker";
import { SessionBand } from "./session-band";
import { SessionMonthCalendar } from "./session-month-calendar";

export function SessionReport({
  session,
  date,
  entries,
  onDateChange,
}: {
  session: ClassSessionRecord;
  date: string;
  entries: ClassAttendanceEntry[];
  onDateChange: (date: string) => void;
}) {
  const { data: recordedDates } = useClassAttendanceDates(session.id);
  const counts: AttendanceCounts = { present: 0, late: 0, absent: 0, excused: 0, total: 0 };
  for (const entry of entries) {
    const status = entry.attendance?.status;
    if (!status) continue;

    counts.total = (counts.total ?? 0) + 1;
    if (status === "PRESENT") counts.present += 1;
    if (status === "LATE") counts.late += 1;
    if (status === "ABSENT") counts.absent += 1;
    if (status === "EXCUSED") counts.excused = (counts.excused ?? 0) + 1;
  }

  const marked = attendanceTotal(counts);
  const notes = entries.filter((entry) => entry.attendance?.note);
  const clubName = session.club?.name ?? "باشگاه حذف شده";

  return (
    <main>
      <SessionBand
        className={PAGE_ENTER}
        name={session.name}
        clubName={clubName}
        weekDays={session.weekDays}
        start={session.startTime}
        end={session.endTime}
        backHref={`/coach/sessions/${session.id}`}
        chip="گزارش جلسه"
        meta={
          <>
            <span className="meta-glass">
              <CalendarDays className="size-3.5 shrink-0" aria-hidden="true" />
              {toJalaliDate(date)}
            </span>
            <span className="meta-glass">
              <Clock className="size-3.5 shrink-0" aria-hidden="true" />
              <SessionTime start={session.startTime} end={session.endTime} />
            </span>
            <span className="meta-glass">
              <Users className="size-3.5 shrink-0" aria-hidden="true" />
              {toPersianDigits(String(entries.length))} هنرجو
            </span>
          </>
        }
      />

      <CoachSheet className={`flex flex-col gap-4 ${PAGE_ENTER}`}>
        <Card className="gap-0 p-4">
          <span className="mb-1.5 flex items-center gap-1.5 type-caption font-bold text-ink-subtle">
            <CalendarDays className="size-3.5" aria-hidden="true" />
            تاریخ جلسه
          </span>
          <SessionMonthCalendar
            weekDays={session.weekDays}
            value={date}
            capIso={toGregorianDate(todayJalali()) ?? ""}
            onChange={onDateChange}
            recorded={recordedDates}
          />

          <AttendanceMeter counts={counts} className="mt-4 border-t border-[var(--line-2)] pt-4" />
          <p className="mt-3 border-t border-[var(--line-2)] pt-2.5 text-center type-caption text-ink-subtle">
            {toPersianDigits(String(marked))} از {toPersianDigits(String(entries.length))} هنرجو برای این تاریخ ثبت شده
          </p>
        </Card>

        {marked === 0 ? (
          <Alert className="rounded-(--ui-control-radius) border-none bg-info-soft/60 p-3 text-start">
            <Info className="text-info" aria-hidden="true" />
            <AlertDescription className="type-caption text-ink-muted">برای این تاریخ هنوز حضور و غیابی ثبت نشده است</AlertDescription>
            <Button
              variant="brand"
              size="lg"
              className="mt-2.5 h-9 w-full rounded-(--ui-control-radius) type-caption font-bold tap-target"
              render={<Link href={`/coach/sessions/${session.id}/attendance?date=${date}`} />}
              nativeButton={false}
            >
              <ClipboardCheck data-icon="inline-start" aria-hidden="true" />
              ثبت حضور و غیاب
            </Button>
          </Alert>
        ) : null}

        {notes.length > 0 ? (
          <section>
            <SectionHeading title="توضیح های ثبت شده" action={<StatusBadge>{toPersianDigits(String(notes.length))} مورد</StatusBadge>} />
            <StudentRoster
              entries={notes.map((entry) => ({
                studentId: entry.studentId,
                name: entry.student.fullName,
                status: entry.attendance?.status,
                note: entry.attendance?.note ?? undefined,
                href: `/coach/students/${entry.studentId}`,
              }))}
              showNotes
            />
          </section>
        ) : null}

        <section>
          <SectionHeading title="وضعیت هنرجویان" action={<ReportStudentPicker entries={entries} />} />
          <StudentRoster
            entries={entries.map((entry) => ({
              studentId: entry.studentId,
              name: entry.student.fullName,
              status: entry.attendance?.status,
              note: entry.attendance?.note ?? undefined,
            }))}
          />
          <p className="mt-2 text-center type-caption font-bold text-ink-subtle">نمایش {toPersianDigits(String(entries.length))} هنرجو</p>
        </section>

        <div className="flex items-center gap-2">
          <Button
            variant="brand"
            className="h-11 flex-[2] rounded-(--ui-control-radius) type-caption font-bold"
            render={<Link href={`/coach/sessions/${session.id}/attendance`} />}
            nativeButton={false}
          >
            <ClipboardCheck data-icon="inline-start" aria-hidden="true" />
            {marked > 0 ? "ویرایش حضور و غیاب" : "ثبت حضور و غیاب"}
          </Button>
          <Button
            variant="outline"
            className="h-11 flex-1 rounded-(--ui-control-radius)"
            render={<Link href={`/coach/sessions/${session.id}`} />}
            nativeButton={false}
          >
            بازگشت
          </Button>
        </div>
      </CoachSheet>
    </main>
  );
}
