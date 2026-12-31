"use client";

import { CalendarX2, ChevronLeft, Landmark } from "lucide-react";
import Link from "next/link";
import { parseAsInteger, parseAsString, parseAsStringEnum, useQueryStates } from "nuqs";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { CoachBand } from "@/features/coach/components/coach-band";
import { CoachBandBar } from "@/features/coach/components/coach-band-bar";
import { CoachSheet } from "@/features/coach/components/coach-sheet";
import { ErrorState } from "@/features/coach/components/error-state";
import { FilterCircleButton } from "@/features/coach/components/filter-circle-button";
import { PAGE_ENTER } from "@/features/coach/components/page-enter";
import { PersonAvatar } from "@/features/coach/components/person-avatar";
import { RouteEmpty } from "@/features/coach/components/route-empty";
import { StatusBadge } from "@/features/coach/components/status-badge";
import { useAbsentStudents } from "@/features/coach/hooks/use-attendance";
import { useClubs } from "@/features/coach/hooks/use-clubs";
import { STUDENT_FEE_STATUSES } from "@/features/coach/lib/students-options";
import type { StudentFeeStatus } from "@/features/coach/types";
import { apiErrorMessage } from "@/lib/api/client";
import { toPersianDigits } from "@/lib/digits";
import { AbsentStudentsFiltersSheet } from "./absent-filters-sheet";

const THRESHOLDS = [1, 2, 3];

const absentFilterParsers = {
  min: parseAsInteger.withDefault(2),
  club: parseAsString.withDefault(""),
  fee: parseAsStringEnum<StudentFeeStatus>([...STUDENT_FEE_STATUSES]),
};

export function AbsentStudentsList() {
  const [filters, setFilters] = useQueryStates(absentFilterParsers);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const { data, error, isLoading, mutate } = useAbsentStudents({ minAbsences: filters.min, clubId: filters.club || null });
  const { data: clubData } = useClubs();
  const students = data ?? [];
  const visible = filters.fee ? students.filter((student) => student.feeStatus === filters.fee) : students;
  const filterCount = (filters.club ? 1 : 0) + (filters.fee ? 1 : 0);

  return (
    <>
      <CoachBand className={PAGE_ENTER}>
        <CoachBandBar
          backHref="/coach/students"
          title="غیبت ها"
          subtitle="غیبت های غیرموجه در ۳۰ روز اخیر"
          chip={
            data ? (
              <span className="shrink-0 band-control px-2.5 py-1 type-micro font-bold text-white tabular-nums">
                {toPersianDigits(String(visible.length))} هنرجو
              </span>
            ) : null
          }
          action={<FilterCircleButton count={filterCount} onClick={() => setFiltersOpen(true)} />}
        />
      </CoachBand>

      <CoachSheet className={`flex flex-col gap-3 pb-44 ${PAGE_ENTER}`}>
        <ToggleGroup
          aria-label="حداقل تعداد غیبت"
          value={[String(filters.min)]}
          onValueChange={(next) => {
            const selected = next[0];
            if (selected) void setFilters({ min: Number(selected) });
          }}
          variant="segmented"
          spacing={1}
          className="w-full rounded-(--ui-tab-radius) bg-muted p-1"
        >
          {THRESHOLDS.map((threshold) => (
            <ToggleGroupItem
              key={threshold}
              value={String(threshold)}
              className="h-9 flex-1 rounded-(--ui-tab-radius) type-caption font-bold"
            >
              {toPersianDigits(String(threshold))}+
            </ToggleGroupItem>
          ))}
        </ToggleGroup>

        <div aria-busy={isLoading && !data} className="flex flex-col gap-2">
          {isLoading && !data ? (
            [0, 1, 2].map((row) => (
              <Card key={row} className="flex-row items-center gap-3 px-3 py-3" aria-hidden="true">
                <Skeleton className="size-10 shrink-0 rounded-full" />
                <div className="min-w-0 flex-1">
                  <Skeleton className="h-5.5 w-1/3" />
                  <Skeleton className="mt-1 h-4.5 w-1/2" />
                </div>
                <Skeleton className="h-6 w-14 shrink-0 rounded-(--ui-badge-radius)" />
                <Skeleton className="size-4 shrink-0" />
              </Card>
            ))
          ) : error && !data ? (
            <ErrorState title="خواندن غیبت ها انجام نشد" message={apiErrorMessage(error)} onRetry={() => void mutate()} />
          ) : visible.length === 0 ? (
            students.length === 0 ? (
              <RouteEmpty
                icon={CalendarX2}
                title="در ۳۰ روز اخیر غیبتی با این شرط ثبت نشده"
                description="شرط کمتری را انتخاب کنید یا حضور و غیاب جلسه های اخیر را ثبت کنید"
              />
            ) : (
              <RouteEmpty
                icon={CalendarX2}
                title="با این فیلترها هنرجویی یافت نشد"
                description="فیلتر باشگاه یا شهریه را بردارید"
                action={
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-9 rounded-(--ui-control-radius) tap-target"
                    onClick={() => void setFilters({ club: "", fee: null })}
                  >
                    پاک کردن فیلترها
                  </Button>
                }
              />
            )
          ) : (
            visible.map((student) => (
              <Link
                key={student.studentId}
                href={`/coach/students/${student.studentId}`}
                className="block transition duration-150 active:scale-[0.995]"
              >
                <Card className="flex-row items-center gap-3 px-3 py-3">
                  <PersonAvatar name={student.fullName} />
                  <span className="min-w-0 flex-1">
                    <b className="block truncate type-body-strong text-ink-body">{student.fullName}</b>
                    <span className="mt-1 flex min-w-0 items-center gap-1.5">
                      {student.clubName ? (
                        <span className="flex min-w-0 items-center gap-1 type-caption text-ink-subtle">
                          <Landmark className="size-3.5 shrink-0" aria-hidden="true" />
                          <span className="truncate">{student.clubName}</span>
                        </span>
                      ) : null}
                    </span>
                  </span>
                  <StatusBadge tone="danger" className="shrink-0 px-1.5 py-[3px]">
                    {toPersianDigits(String(student.absentCount))} غیبت
                  </StatusBadge>
                  <ChevronLeft className="size-4 shrink-0 text-ink-subtle" aria-hidden="true" />
                </Card>
              </Link>
            ))
          )}
        </div>

        <AbsentStudentsFiltersSheet
          open={filtersOpen}
          onOpenChange={setFiltersOpen}
          club={filters.club}
          fee={filters.fee}
          clubs={clubData?.clubs ?? []}
          resultCount={data ? visible.length : undefined}
          onClubChange={(value) => void setFilters({ club: value })}
          onFeeChange={(value) => void setFilters({ fee: value || null })}
          onClear={() => void setFilters({ club: "", fee: null })}
        />
      </CoachSheet>
    </>
  );
}
