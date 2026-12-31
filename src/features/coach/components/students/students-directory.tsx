"use client";

import { ArrowUpDown, CalendarX2, ChevronLeft, Copy, UserPlus, Users } from "lucide-react";
import Link from "next/link";
import { useQueryStates } from "nuqs";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { CoachBand } from "@/features/coach/components/coach-band";
import { CoachBandBar } from "@/features/coach/components/coach-band-bar";
import { BAND_CIRCLE, CoachSearchRow, STUCK_CIRCLE } from "@/features/coach/components/coach-search-row";
import { CoachSheet } from "@/features/coach/components/coach-sheet";
import { CreateFab } from "@/features/coach/components/create-fab";
import { ErrorState } from "@/features/coach/components/error-state";
import { FilterCircleButton } from "@/features/coach/components/filter-circle-button";
import { LoadMoreSentinel } from "@/features/coach/components/load-more-sentinel";
import { PAGE_ENTER } from "@/features/coach/components/page-enter";
import { useAgeCategories } from "@/features/coach/hooks/use-age-categories";
import { useBeltExams } from "@/features/coach/hooks/use-belt-exams";
import { useBeltTransitions } from "@/features/coach/hooks/use-belt-transitions";
import { useClubs } from "@/features/coach/hooks/use-clubs";
import { useStudentStats } from "@/features/coach/hooks/use-student-stats";
import { useStudentsFeed } from "@/features/coach/hooks/use-students";
import { activeFilterCount, studentFilterParsers, toStudentQuery } from "@/features/coach/lib/student-filters";
import { examBeltRangeOf, INSURANCE_META } from "@/features/coach/lib/students-options";
import { apiErrorMessage } from "@/lib/api/client";
import { toPersianDigits } from "@/lib/digits";
import { toJalaliDate } from "@/lib/jalali";
import { cn } from "@/lib/utils";
import { AddStudentSheet } from "./add-student-sheet";
import { CopyNamesSheet } from "./copy-names-sheet";
import { QuickStudentSheet } from "./quick-student-sheet";
import { SortStudentsSheet } from "./sort-students-sheet";
import { StudentsActiveFilters } from "./students-active-filters";
import { StudentsFiltersSheet } from "./students-filters-sheet";
import { StudentsList } from "./students-list";
import { StudentsSkeleton } from "./students-skeleton";

const SEARCH_DEBOUNCE_MS = 500;

export function StudentsDirectory() {
  const [filters, setFilters] = useQueryStates(studentFilterParsers);
  const [searchTerm, setSearchTerm] = useState(filters.q);
  const [addOpen, setAddOpen] = useState(false);
  const [quickOpen, setQuickOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [copyOpen, setCopyOpen] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setSearchTerm(filters.q), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [filters.q]);

  const feedQuery = toStudentQuery(filters, searchTerm);
  const { data, students, total, hasMore, error, isLoading, isValidating, mutate, setSize } = useStudentsFeed(feedQuery);
  const { data: stats } = useStudentStats();
  const { data: ageCategories } = useAgeCategories();
  const { data: exams } = useBeltExams();
  const { data: transitions } = useBeltTransitions();
  const { data: clubsData } = useClubs();
  const clubs = clubsData?.clubs ?? [];
  const examLabel = filters.exam ? (exams?.find((item) => item.id === filters.exam)?.name ?? "آزمون") : null;
  const examChipLabel = examLabel ? toPersianDigits(examLabel) : null;
  const selectedClubs = filters.club.map((id) => ({ id, label: clubs.find((item) => item.id === id)?.name ?? "باشگاه" }));

  const examRecord = filters.exam ? (exams?.find((item) => item.id === filters.exam) ?? null) : null;
  const insuranceLine = filters.ins.length > 0 ? `بیمه: ${filters.ins.map((status) => INSURANCE_META[status].label).join(" و ")}` : null;
  const copyContext = examRecord
    ? {
        title: "کپی اسامی واجد شرایط آزمون",
        headerLines: [
          `فهرست هنرجویان واجد شرایط آزمون دوره ${toPersianDigits(String(examRecord.examNumber))}`,
          [examBeltRangeOf(examRecord.belts), `برگزاری ${toJalaliDate(examRecord.eventDate)}`].filter(Boolean).join(" · "),
          insuranceLine,
        ].filter((line): line is string => Boolean(line)),
      }
    : filters.ins.length > 0
      ? {
          title: "کپی اسامی بیمه",
          headerLines: [`فهرست هنرجویان با بیمه ${filters.ins.map((status) => INSURANCE_META[status].label).join(" و ")}`],
        }
      : null;

  const filterCount = activeFilterCount(filters);
  const isDirty = filterCount > 0 || filters.q.trim().length > 0;
  const sortActive = filters.sort !== "beltDate" || filters.dir !== "desc";

  const clearFilters = () => void setFilters({ q: "", belt: [], age: [], ins: [], fee: null, exam: "", club: [] });

  return (
    <>
      <CoachBand className={PAGE_ENTER}>
        <CoachBandBar
          title="هنرجویان"
          icon={Users}
          chip={
            <span className="inline-flex shrink-0 items-center gap-1.5 band-control px-2.5 py-1 type-micro font-bold text-white tabular-nums">
              {total === undefined ? <Skeleton className="h-2.5 w-5 bg-white/30" /> : <span>{toPersianDigits(String(total))}</span>}
              <span>هنرجو</span>
            </span>
          }
          action={
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="غیبت ها"
              className={BAND_CIRCLE}
              render={<Link href="/coach/students/absences" />}
              nativeButton={false}
            >
              <CalendarX2 aria-hidden="true" />
            </Button>
          }
        />

        <div className="h-16" />
      </CoachBand>

      <CoachSearchRow
        value={filters.q}
        onValueChange={(value) => void setFilters({ q: value })}
        placeholder="جستجو با نام یا کد ملی..."
        ariaLabel="جستجوی هنرجو"
      >
        {(stuck) => (
          <>
            <FilterCircleButton count={filterCount} onClick={() => setFiltersOpen(true)} stuck={stuck} />

            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="مرتب سازی"
              aria-haspopup="dialog"
              className={cn("relative", stuck ? STUCK_CIRCLE : BAND_CIRCLE)}
              onClick={() => setSortOpen(true)}
            >
              <ArrowUpDown aria-hidden="true" />
              {sortActive ? <span className="absolute end-2 top-2 size-1.5 rounded-full bg-brand-500" aria-hidden="true" /> : null}
            </Button>
          </>
        )}
      </CoachSearchRow>

      <CoachSheet className={cn("flex flex-col gap-3 pb-44", PAGE_ENTER)}>
        <StudentsActiveFilters
          belts={filters.belt}
          ages={filters.age}
          insurances={filters.ins}
          fee={filters.fee}
          exam={filters.exam ? { label: examChipLabel ?? "آزمون" } : null}
          clubs={selectedClubs}
          onRemoveBelt={(value) => void setFilters({ belt: filters.belt.filter((item) => item !== value) })}
          onRemoveAge={(value) => void setFilters({ age: filters.age.filter((item) => item !== value) })}
          onRemoveInsurance={(value) => void setFilters({ ins: filters.ins.filter((item) => item !== value) })}
          onRemoveFee={() => void setFilters({ fee: null })}
          onRemoveExam={() => void setFilters({ exam: "" })}
          onRemoveClub={(value) => void setFilters({ club: filters.club.filter((id) => id !== value) })}
          onClear={clearFilters}
        />

        {copyContext ? (
          <Button
            type="button"
            variant="outline"
            className="h-14 w-full justify-start gap-3 rounded-[var(--ui-control-radius)] border-primary/25 bg-brand-50/50 px-3 text-accent-ink hover:bg-brand-50"
            onClick={() => setCopyOpen(true)}
          >
            <span className="grid size-9 shrink-0 place-items-center rounded-(--ui-control-radius) [background-image:var(--ui-brand-bg)] text-(--ui-brand-ink)">
              <Copy className="size-4" aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1 text-start">
              <b className="block truncate type-body-strong">{copyContext.title}</b>
              <span className="type-caption text-ink-subtle">فهرست آماده کپی برای اطلاع رسانی</span>
            </span>
            <ChevronLeft className="size-4 shrink-0 text-ink-subtle" aria-hidden="true" />
          </Button>
        ) : null}

        <div aria-busy={isLoading && !data}>
          {isLoading && !data ? <StudentsSkeleton /> : null}

          {error && !data ? (
            <ErrorState
              className="mt-4"
              title="خواندن فهرست هنرجویان انجام نشد"
              message={apiErrorMessage(error)}
              onRetry={() => void mutate()}
            />
          ) : null}

          {data ? (
            <>
              <StudentsList
                students={students}
                ageCategories={ageCategories ?? []}
                expiringDays={stats?.expiringDays ?? 30}
                exam={examRecord}
                exams={exams ?? []}
                transitions={transitions}
                hasFilters={isDirty}
                onClear={clearFilters}
              />

              {isValidating && hasMore ? <Skeleton className="mt-2.5 h-16 w-full rounded-[var(--ui-control-radius)]" /> : null}

              {error && students.length > 0 ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="mt-3 h-9 w-full rounded-(--ui-control-radius) tap-target"
                  onClick={() => void mutate()}
                >
                  بارگذاری بیشتر
                </Button>
              ) : null}

              <LoadMoreSentinel
                disabled={!hasMore || isValidating || Boolean(error)}
                onLoadMore={() => void setSize((current) => current + 1)}
              />
            </>
          ) : null}
        </div>

        <AddStudentSheet open={addOpen} onOpenChange={setAddOpen} onQuickCreate={() => setQuickOpen(true)} />
        <QuickStudentSheet open={quickOpen} onOpenChange={setQuickOpen} />

        <CopyNamesSheet
          open={copyOpen}
          onOpenChange={setCopyOpen}
          query={feedQuery}
          title={copyContext?.title ?? "کپی اسامی هنرجویان"}
          headerLines={copyContext?.headerLines ?? []}
          exam={examRecord}
          transitions={transitions}
        />

        <SortStudentsSheet
          open={sortOpen}
          onOpenChange={setSortOpen}
          sortBy={filters.sort}
          sortDirection={filters.dir}
          onApply={(field, direction) => void setFilters({ sort: field, dir: direction })}
        />

        <StudentsFiltersSheet
          open={filtersOpen}
          onOpenChange={setFiltersOpen}
          belts={filters.belt}
          ages={filters.age}
          insurances={filters.ins}
          fee={filters.fee}
          exam={filters.exam}
          clubs={clubs}
          selectedClubs={filters.club}
          ageCategories={ageCategories}
          resultCount={total}
          onBeltsChange={(value) => void setFilters({ belt: value })}
          onAgesChange={(value) => void setFilters({ age: value })}
          onInsurancesChange={(value) => void setFilters({ ins: value })}
          onFeeChange={(value) => void setFilters({ fee: value || null })}
          onExamChange={(value) => void setFilters({ exam: value })}
          onClubsChange={(value) => void setFilters({ club: value })}
          onClear={clearFilters}
        />
      </CoachSheet>

      <CreateFab label="هنرجو جدید" icon={UserPlus} onClick={() => setAddOpen(true)} />
    </>
  );
}
