"use client";

import { CalendarCheck2, ChevronRight, IdCard } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { CoachBand } from "@/features/coach/components/coach-band";
import { CoachSheet } from "@/features/coach/components/coach-sheet";
import { ErrorState } from "@/features/coach/components/error-state";
import { LoadMoreSentinel } from "@/features/coach/components/load-more-sentinel";
import { PAGE_ENTER } from "@/features/coach/components/page-enter";
import { RouteEmpty } from "@/features/coach/components/route-empty";
import { StudentAttendanceRecordSkeleton } from "@/features/coach/components/students/student-attendance-record-skeleton";
import { useStudentAttendanceFeed, useStudentAttendanceSummary } from "@/features/coach/hooks/use-attendance";
import { useStudentClubs } from "@/features/coach/hooks/use-clubs";
import { useStudent } from "@/features/coach/hooks/use-student";
import { attendanceTotal } from "@/features/coach/lib/attendance-summary";
import { ATTENDANCE_META } from "@/features/coach/lib/coach-data";
import { beltKeyOf } from "@/features/coach/lib/students-options";
import type { AttendanceStatus, StudentAttendanceEntry } from "@/features/coach/types";
import { apiErrorMessage } from "@/lib/api/client";
import { toPersianDigits } from "@/lib/digits";
import { toJalaliDay, toJalaliMonth } from "@/lib/jalali";
import { StudentAttendanceRecordCard } from "./student-attendance-record-card";
import { StudentAttendanceSummary } from "./student-attendance-summary";
import { StudentBand } from "./student-band";

type AttendanceFilter = "ALL" | AttendanceStatus;

const FILTERS: { value: AttendanceFilter; label: string }[] = [
  { value: "ALL", label: "همه" },
  { value: "PRESENT", label: ATTENDANCE_META.PRESENT.label },
  { value: "LATE", label: ATTENDANCE_META.LATE.label },
  { value: "ABSENT", label: ATTENDANCE_META.ABSENT.label },
  { value: "EXCUSED", label: ATTENDANCE_META.EXCUSED.label },
];

function groupByMonth(records: StudentAttendanceEntry[]) {
  const groups: { month: string; records: StudentAttendanceEntry[] }[] = [];

  for (const record of records) {
    const month = toJalaliMonth(record.sessionDate);
    const last = groups[groups.length - 1];
    if (last?.month === month) last.records.push(record);
    else groups.push({ month, records: [record] });
  }

  return groups;
}

export function StudentAttendanceReport({ studentId }: { studentId: string }) {
  const [filter, setFilter] = useState<AttendanceFilter>("ALL");
  const student = useStudent(studentId);
  const summary = useStudentAttendanceSummary(studentId);
  const feed = useStudentAttendanceFeed(studentId, filter === "ALL" ? undefined : filter);
  const clubs = useStudentClubs(studentId);

  const error = student.error ?? summary.error ?? feed.error;

  if (error) {
    return (
      <CoachSheet className="flex flex-col gap-3">
        <ErrorState
          title="خواندن گزارش حضور و غیاب انجام نشد"
          message={apiErrorMessage(error)}
          onRetry={() => {
            void student.mutate();
            void summary.mutate();
            void feed.mutate();
          }}
        />
      </CoachSheet>
    );
  }

  if (!student.data || !summary.data) {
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
                render={<Link href={`/coach/students/${studentId}`} />}
                nativeButton={false}
              >
                <ChevronRight aria-hidden="true" />
              </Button>
              <Skeleton className="h-6.5 w-36 shrink-0 rounded-(--ui-badge-radius) bg-white/15" />
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <span className="size-11 band-control" aria-hidden="true" />
              <span className="size-11 band-control" aria-hidden="true" />
            </div>
          </div>

          <div className="mt-4 flex items-center gap-3.5">
            <Skeleton className="size-16 shrink-0 rounded-full bg-white/20" />
            <div className="min-w-0 flex-1">
              <Skeleton className="h-7.5 w-1/2 bg-white/25" />
              <div className="mt-2 flex flex-wrap gap-1.5">
                <Skeleton className="h-6.5 w-16 rounded-(--ui-badge-radius) bg-white/15" />
                <Skeleton className="h-6.5 w-20 rounded-(--ui-badge-radius) bg-white/15" />
                <Skeleton className="h-6.5 w-28 rounded-(--ui-badge-radius) bg-white/15" />
              </div>
            </div>
          </div>
        </CoachBand>

        <CoachSheet className="flex flex-col gap-3">
          <output className="flex flex-col gap-3" aria-label="در حال بارگذاری گزارش حضور و غیاب">
            <Card className="gap-0 p-4">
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
            </Card>

            <div className="flex w-full flex-wrap gap-3" aria-hidden="true">
              <Skeleton className="h-8 w-[2.75rem] rounded-(--ui-badge-radius)" />
              <Skeleton className="h-8 w-[4.75rem] rounded-(--ui-badge-radius)" />
              <Skeleton className="h-8 w-[3.5rem] rounded-(--ui-badge-radius)" />
              <Skeleton className="h-8 w-[3.5rem] rounded-(--ui-badge-radius)" />
              <Skeleton className="h-8 w-[3.5rem] rounded-(--ui-badge-radius)" />
            </div>

            <div className="flex flex-col gap-2.5">
              <Skeleton className="mb-2 mt-1 h-4.5 w-20" />
              {[0, 1, 2].map((row) => (
                <StudentAttendanceRecordSkeleton key={row} />
              ))}
            </div>
          </output>
        </CoachSheet>
      </main>
    );
  }

  const profile = student.data;
  const counts = summary.data;
  const records = (feed.data ?? []).flatMap((page) => page.data);
  const belt = profile.currentBelt ? beltKeyOf(profile.currentBelt.belt.name) : null;
  const groups = groupByMonth(records);

  return (
    <main>
      <StudentBand
        className={PAGE_ENTER}
        fullName={profile.fullName}
        belt={belt}
        imageKey={profile.imageKey}
        clubName={clubs.data?.[0]?.club.name ?? null}
        backHref={`/coach/students/${studentId}`}
        chip="گزارش حضور و غیاب"
        meta={
          <span className="meta-glass">
            <IdCard className="size-3.5 shrink-0" aria-hidden="true" />
            کد ملی <span dir="ltr">{toPersianDigits(profile.nationalCode)}</span>
          </span>
        }
      />

      <CoachSheet className={`flex flex-col gap-3 ${PAGE_ENTER}`}>
        <StudentAttendanceSummary
          counts={counts}
          footer={<>مجموع: {toPersianDigits(String(attendanceTotal(counts)))} جلسه از ابتدای عضویت</>}
        />

        <ToggleGroup
          aria-label="فیلتر وضعیت حضور"
          value={[filter]}
          onValueChange={(next) => {
            const selected = next[0] as AttendanceFilter | undefined;
            if (selected) setFilter(selected);
          }}
          variant="filter"
          spacing={3}
          className="w-full flex-wrap"
        >
          {FILTERS.map((option) => (
            <ToggleGroupItem
              key={option.value}
              value={option.value}
              className="h-8 rounded-(--ui-badge-radius) px-3.5 type-caption tap-target"
            >
              {option.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>

        {feed.isLoading ? (
          <div className="flex flex-col gap-2.5">
            <Skeleton className="mb-2 mt-1 h-4.5 w-20" />
            {[0, 1, 2].map((row) => (
              <StudentAttendanceRecordSkeleton key={row} />
            ))}
          </div>
        ) : groups.length > 0 ? (
          <div className="flex flex-col gap-2.5">
            {groups.map((group) => (
              <section key={group.month}>
                <h2 className="mb-2 mt-1 type-caption font-bold text-ink-muted">{group.month}</h2>
                <div className="flex flex-col gap-2.5">
                  {group.records.map((record) => (
                    <StudentAttendanceRecordCard
                      key={record.id}
                      sessionName={record.classSession.name}
                      clubName={record.classSession.club.name}
                      date={toJalaliDay(record.sessionDate)}
                      status={record.status}
                      note={record.note}
                      showIcon
                    />
                  ))}
                </div>
              </section>
            ))}

            {feed.isValidating && feed.hasMore ? <Skeleton className="h-16 w-full rounded-(--ui-control-radius)" /> : null}

            <LoadMoreSentinel
              disabled={!feed.hasMore || feed.isValidating || Boolean(feed.error)}
              onLoadMore={() => void feed.setSize((current) => current + 1)}
            />
          </div>
        ) : (
          <RouteEmpty icon={CalendarCheck2} title="رکوردی با این وضعیت یافت نشد" description="وضعیت دیگری را انتخاب کنید" />
        )}
      </CoachSheet>
    </main>
  );
}
