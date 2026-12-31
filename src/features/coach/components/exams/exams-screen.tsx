"use client";

import { CalendarClock, CalendarDays, CalendarX2, ChevronLeft, Hourglass, MapPin, Medal, Trophy } from "lucide-react";
import Link from "next/link";
import { useQueryStates } from "nuqs";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { CoachBand } from "@/features/coach/components/coach-band";
import { CoachBandBar } from "@/features/coach/components/coach-band-bar";
import { CoachSheet } from "@/features/coach/components/coach-sheet";
import { ErrorState } from "@/features/coach/components/error-state";
import { ExamsFiltersSheet } from "@/features/coach/components/exams/exams-filters-sheet";
import { FilterCircleButton } from "@/features/coach/components/filter-circle-button";
import { PAGE_ENTER } from "@/features/coach/components/page-enter";
import { RouteEmpty } from "@/features/coach/components/route-empty";
import { StatusBadge } from "@/features/coach/components/status-badge";
import { useBeltExams } from "@/features/coach/hooks/use-belt-exams";
import { examFillPercent } from "@/features/coach/lib/exam-api";
import { activeExamFilterCount, examFilterParsers } from "@/features/coach/lib/exam-filters";
import type { BeltExamRecord } from "@/features/coach/types";
import { apiErrorMessage } from "@/lib/api/client";
import { toPersianDigits } from "@/lib/digits";
import { durationLabel, toJalaliDate, toJalaliDayMonth } from "@/lib/jalali";
import { cn } from "@/lib/utils";

const DAY_MS = 86_400_000;

function dayOf(isoDate: string) {
  const date = new Date(isoDate);
  date.setHours(0, 0, 0, 0);
  return date;
}

function daysBetween(from: Date, to: Date) {
  return Math.round((to.getTime() - from.getTime()) / DAY_MS);
}

function countdownTone(days: number): "danger" | "warning" | "neutral" {
  return days <= 7 ? "danger" : days <= 30 ? "warning" : "neutral";
}

function ExamRowSkeleton() {
  return (
    <Card className="gap-0 p-0" aria-hidden="true">
      <div className="flex items-center gap-3 px-4 py-3">
        <Skeleton className="size-14 shrink-0 rounded-(--ui-control-radius)" />
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div>
            <div className="flex items-center justify-between gap-1.5">
              <div className="flex min-w-0 items-center gap-1.5">
                <Skeleton className="h-5.5 w-2/3" />
                <Skeleton className="h-4 w-12 shrink-0" />
              </div>
              <Skeleton className="h-6 w-16 shrink-0 rounded-(--ui-badge-radius)" />
            </div>
            <Skeleton className="mt-1.5 h-4.5 w-3/5" />
          </div>
          <Skeleton className="h-2 w-full rounded-full" />
        </div>
        <Skeleton className="size-4 shrink-0" />
      </div>
    </Card>
  );
}

function ExamRow({ exam, today }: { exam: BeltExamRecord; today: Date }) {
  const [day, ...month] = toJalaliDayMonth(exam.eventDate).split(" ");
  const eventDay = dayOf(exam.eventDate);
  const registerDay = dayOf(exam.registerDate);
  const held = eventDay.getTime() < today.getTime();
  const daysLeft = Math.max(0, daysBetween(today, eventDay));
  const registerDaysLeft = daysBetween(today, registerDay);
  const registerClosed = registerDaysLeft < 0;
  const eventNear = !held && daysLeft <= 7;
  const registerClosingSoon = !held && !registerClosed && registerDaysLeft <= 3;
  const places = exam.eventPlaces.join(" · ");
  const countdownLabel = daysLeft === 0 ? "امروز" : daysLeft === 1 ? "فردا" : durationLabel(today, eventDay);

  const rowContent = (
    <>
      <span
        className={cn(
          "relative flex size-14 shrink-0 flex-col items-center justify-center rounded-(--ui-control-radius)",
          eventNear ? "bg-danger-soft text-danger motion-safe:animate-[exam-beacon_2.4s_ease-out_infinite]" : "bg-muted",
        )}
      >
        <b className={cn("type-section tabular-nums", eventNear ? "text-danger" : "text-ink")}>{day}</b>
        <span className={cn("type-caption", eventNear ? "text-danger" : "text-ink-body")}>{month.join(" ")}</span>
      </span>

      <div className="flex min-w-0 flex-1 flex-col justify-center gap-2">
        <div>
          <div className="flex items-center justify-between gap-1.5">
            <div className="flex min-w-0 items-center gap-1.5">
              <p className="min-w-0 truncate type-body-strong text-ink-body">{toPersianDigits(exam.name)}</p>
              <span className="shrink-0 type-micro text-ink-subtle tabular-nums">دوره {toPersianDigits(String(exam.examNumber))}</span>
            </div>

            <StatusBadge tone={held ? "neutral" : countdownTone(daysLeft)} className="shrink-0 px-1.5 py-[3px] tabular-nums">
              {held ? "برگزار شده" : countdownLabel}
            </StatusBadge>
          </div>

          <p className="mt-1.5 flex items-center gap-2.5 type-caption text-ink-subtle">
            {registerClosed || held ? (
              <span className="flex shrink-0 items-center gap-1">
                <CalendarX2 className="size-3.5" aria-hidden="true" />
                ثبت نام تمام شد
              </span>
            ) : registerClosingSoon ? (
              <StatusBadge tone={registerDaysLeft <= 1 ? "danger" : "warning"} className="shrink-0 gap-1 px-1.5 py-[3px] tabular-nums">
                <Hourglass aria-hidden="true" />
                {registerDaysLeft === 0 ? "آخرین روز ثبت نام" : `${toPersianDigits(String(registerDaysLeft))} روز تا پایان ثبت نام`}
              </StatusBadge>
            ) : (
              <span className="flex shrink-0 items-center gap-1">
                <CalendarDays className="size-3.5" aria-hidden="true" />
                ثبت نام تا {toJalaliDate(exam.registerDate)}
              </span>
            )}
            {places ? (
              <span className="ms-auto flex min-w-0 items-center gap-1 truncate">
                <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{places}</span>
              </span>
            ) : null}
          </p>
        </div>

        <div className="h-2 overflow-hidden rounded-full bg-[var(--line-2)]">
          <div
            className="bar-fill block h-full w-full rounded-full transition-[clip-path] duration-500 motion-safe:animate-[bar-reveal_900ms_cubic-bezier(0.22,1,0.36,1)]"
            style={{
              clipPath: `inset(0 ${100 - Math.max(1, examFillPercent(exam))}% 0 0)`,
              backgroundColor: held
                ? "var(--ink-6)"
                : daysLeft <= 7
                  ? "var(--st-red)"
                  : daysLeft <= 30
                    ? "var(--st-orange)"
                    : "var(--st-green)",
            }}
          />
        </div>
      </div>

      {!held ? <ChevronLeft className="size-4 shrink-0 text-ink-subtle" aria-hidden="true" /> : null}
    </>
  );

  return (
    <li>
      <Card className={cn("gap-0 p-0", eventNear && "bg-danger-soft/40")}>
        {held ? (
          <div className="flex items-center gap-3 px-4 py-3">{rowContent}</div>
        ) : (
          <Link
            href={`/coach/students?exam=${encodeURIComponent(exam.id)}`}
            className="flex items-center gap-3 rounded-(--ui-card-radius) px-4 py-3 transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-inset focus-visible:ring-ring/50 active:bg-muted/40"
          >
            {rowContent}
          </Link>
        )}
      </Card>
    </li>
  );
}

export function ExamsScreen() {
  const [now] = useState(() => new Date());
  const [filters, setFilters] = useQueryStates(examFilterParsers);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const { data, error, isLoading, mutate } = useBeltExams();
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);

  const all = data ?? [];
  const upcoming = all
    .filter((exam) => dayOf(exam.eventDate).getTime() >= today.getTime())
    .sort((a, b) => dayOf(a.eventDate).getTime() - dayOf(b.eventDate).getTime());
  const held = all
    .filter((exam) => dayOf(exam.eventDate).getTime() < today.getTime())
    .sort((a, b) => dayOf(b.eventDate).getTime() - dayOf(a.eventDate).getTime());
  const visible = filters.status === "UPCOMING" ? upcoming : filters.status === "HELD" ? held : [...upcoming, ...held];

  return (
    <div className="flex flex-col">
      <CoachBand className={PAGE_ENTER}>
        <CoachBandBar
          title="آزمون های فدراسیون"
          icon={Medal}
          chip={data ? <StatusBadge tone="brand">{toPersianDigits(String(visible.length))} آزمون</StatusBadge> : undefined}
          action={<FilterCircleButton count={activeExamFilterCount(filters)} onClick={() => setFiltersOpen(true)} />}
        />
      </CoachBand>

      <CoachSheet className={`flex flex-col gap-3 ${PAGE_ENTER}`}>
        {error ? (
          <ErrorState title="خواندن آزمون ها انجام نشد" message={apiErrorMessage(error)} onRetry={() => void mutate()} />
        ) : isLoading && !data ? (
          <output className="flex flex-col gap-2.5" aria-label="در حال بارگذاری آزمون ها">
            <ExamRowSkeleton />
            <ExamRowSkeleton />
            <ExamRowSkeleton />
          </output>
        ) : all.length === 0 ? (
          <RouteEmpty
            icon={Trophy}
            title="آزمون فدراسیونی ثبت نشده است"
            description="آزمون هایی که فدراسیون اعلام کند با شمارش معکوس اینجا می آیند"
          />
        ) : visible.length === 0 ? (
          filters.status === "UPCOMING" ? (
            <RouteEmpty
              icon={CalendarClock}
              title="آزمون پیش رو وجود ندارد"
              description="همه آزمون های ثبت شده برگزار شده اند"
              action={
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-9 rounded-(--ui-control-radius) tap-target"
                  onClick={() => void setFilters({ status: "HELD" })}
                >
                  نمایش آزمون های برگزار شده
                </Button>
              }
            />
          ) : (
            <RouteEmpty
              icon={CalendarClock}
              title="آزمون برگزار شده ای ثبت نشده"
              description="آزمون های پیش رو در حالت برگزار نشده نمایش داده می شوند"
              action={
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-9 rounded-(--ui-control-radius) tap-target"
                  onClick={() => void setFilters({ status: "UPCOMING" })}
                >
                  نمایش آزمون های برگزار نشده
                </Button>
              }
            />
          )
        ) : (
          <ul className="flex flex-col gap-2.5">
            {visible.map((exam) => (
              <ExamRow key={exam.id} exam={exam} today={today} />
            ))}
          </ul>
        )}

        <ExamsFiltersSheet
          open={filtersOpen}
          onOpenChange={setFiltersOpen}
          status={filters.status}
          resultCount={data ? visible.length : undefined}
          onStatusChange={(value) => void setFilters({ status: value })}
          onClear={() => void setFilters({ status: "UPCOMING" })}
        />
      </CoachSheet>
    </div>
  );
}
