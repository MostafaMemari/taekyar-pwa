import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { AttendanceMeter } from "@/features/coach/components/attendance/attendance-meter";
import { AttendanceStatusText } from "@/features/coach/components/attendance/attendance-status-text";
import { attendanceTotal } from "@/features/coach/lib/attendance-summary";
import type { StudentAttendance } from "@/features/coach/types";
import { toPersianDigits } from "@/lib/digits";
import { toJalaliDay } from "@/lib/jalali";

export function StudentAttendancePanel({ studentId, attendance }: { studentId: string; attendance?: StudentAttendance }) {
  if (!attendance) {
    return (
      <Card className="gap-0 p-4" aria-hidden="true">
        <div className="flex flex-col gap-2.5">
          <div className="flex flex-col gap-1">
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-9 w-24" />
          </div>
          <Skeleton className="h-2 w-full rounded-full" />
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            {[0, 1, 2, 3].map((item) => (
              <div key={item} className="flex items-center gap-1.5">
                <Skeleton className="size-1.5 rounded-full" />
                <Skeleton className="h-4.5 w-10" />
              </div>
            ))}
          </div>
        </div>

        <div className="mt-3 border-t border-[var(--line-2)] pt-2.5">
          <Skeleton className="mx-auto h-4.5 w-2/3" />
        </div>

        <div className="mt-3 border-t border-[var(--line-2)] pt-1">
          {[0, 1, 2].map((row) => (
            <div key={row} className="flex items-center gap-3 border-b border-[var(--line-2)] py-2.5 last:border-b-0">
              <div className="min-w-0 flex-1">
                <Skeleton className="h-4.5 w-1/3" />
                <Skeleton className="mt-0.5 h-4 w-1/2" />
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <Skeleton className="size-1.5 rounded-full" />
                <Skeleton className="h-4.5 w-10" />
              </div>
            </div>
          ))}
        </div>

        <Skeleton className="mt-3 h-11 w-full rounded-(--ui-control-radius)" />
      </Card>
    );
  }

  const { counts, records } = attendance;

  return (
    <Card className="gap-0 p-4">
      <AttendanceMeter counts={counts} />

      <p className="mt-3 border-t border-[var(--line-2)] pt-2.5 text-center type-caption text-ink-subtle">
        مجموع: {toPersianDigits(String(attendanceTotal(counts)))} جلسه، غیبت {toPersianDigits(String(counts.absent))} · غیبت موجه{" "}
        {toPersianDigits(String(counts.excused))}
      </p>

      {records.length > 0 ? (
        <div className="mt-3 border-t border-[var(--line-2)] pt-1">
          {records.slice(0, 4).map((record) => (
            <div key={record.id} className="flex items-center gap-3 border-b border-[var(--line-2)] py-2.5 last:border-b-0">
              <div className="min-w-0 flex-1">
                <p className="truncate type-caption font-bold text-ink">{record.classSession.name}</p>
                <p className="mt-0.5 truncate type-micro text-ink-subtle">
                  {record.classSession.club.name} · {toJalaliDay(record.sessionDate)}
                </p>
              </div>
              <AttendanceStatusText status={record.status} />
            </div>
          ))}
        </div>
      ) : (
        <p className="mt-3 rounded-[var(--ui-control-radius)] bg-muted/60 p-3 text-center type-body text-ink-subtle">
          هنوز جلسه ای برای این هنرجو ثبت نشده است
        </p>
      )}

      <Button
        variant="outline"
        className="mt-3 h-11 w-full rounded-(--ui-control-radius) type-caption font-bold"
        render={<Link href={`/coach/students/${studentId}/attendance`} />}
        nativeButton={false}
      >
        گزارش کامل حضور و غیاب
      </Button>
    </Card>
  );
}
