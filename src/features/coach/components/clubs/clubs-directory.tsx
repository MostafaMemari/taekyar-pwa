"use client";

import { Landmark, ListFilter, Plus } from "lucide-react";
import { useQueryStates } from "nuqs";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { CoachBand } from "@/features/coach/components/coach-band";
import { CoachBandBar } from "@/features/coach/components/coach-band-bar";
import { BAND_CIRCLE, CoachSearchRow, STUCK_CIRCLE } from "@/features/coach/components/coach-search-row";
import { CoachSheet } from "@/features/coach/components/coach-sheet";
import { ErrorState } from "@/features/coach/components/error-state";
import { PAGE_ENTER } from "@/features/coach/components/page-enter";
import { SessionSaveSheet } from "@/features/coach/components/sessions/session-save-sheet";
import { useClubStudentCounts, useClubs } from "@/features/coach/hooks/use-clubs";
import { useDebouncedIds } from "@/features/coach/hooks/use-debounced-ids";
import { activeClubFilterCount, clubFilterParsers } from "@/features/coach/lib/club-filters";
import { apiErrorMessage } from "@/lib/api/client";
import { toLatinDigits, toPersianDigits } from "@/lib/digits";
import { cn } from "@/lib/utils";
import { ClubCard } from "./club-card";
import { ClubSaveSheet } from "./club-save-sheet";
import { ClubsFiltersSheet } from "./clubs-filters-sheet";
import { ClubsSkeleton } from "./clubs-skeleton";

export function ClubsDirectory() {
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useQueryStates(clubFilterParsers);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [clubSheetOpen, setClubSheetOpen] = useState(false);
  const [clubSheetId, setClubSheetId] = useState<string | null>(null);
  const [sessionSheetOpen, setSessionSheetOpen] = useState(false);
  const [sessionSheetClubId, setSessionSheetClubId] = useState<string | null>(null);

  const { data, error, isLoading, mutate } = useClubs();
  const clubs = data?.clubs ?? [];

  const normalizedQuery = toLatinDigits(query).trim().toLowerCase();
  const filterCount = activeClubFilterCount(filters);

  const visibleClubs = clubs.filter((club) => {
    if (filters.status !== "ALL" && (filters.status === "ACTIVE") !== club.isActive) return false;
    if (!normalizedQuery) return true;

    return toLatinDigits(`${club.name} ${club.address ?? ""}`)
      .toLowerCase()
      .includes(normalizedQuery);
  });

  const countIds = useDebouncedIds(visibleClubs.map((club) => club.id));
  const { data: counts, error: countsError, mutate: mutateCounts } = useClubStudentCounts(countIds);

  const readError = error ?? countsError;
  const isReady = Boolean(data) && !readError;

  const reset = () => {
    setQuery("");
    void setFilters({ status: "ACTIVE" });
  };

  const retry = () => {
    void mutate();
    void mutateCounts();
  };

  return (
    <>
      <CoachBand className={PAGE_ENTER}>
        <CoachBandBar
          title="باشگاه ها"
          icon={Landmark}
          chip={
            <span className="inline-flex shrink-0 items-center gap-1 band-control px-2.5 py-1 type-micro font-bold text-white tabular-nums">
              {data ? toPersianDigits(String(visibleClubs.length)) : <Skeleton className="h-2.5 w-5 bg-white/30" />}
              باشگاه
            </span>
          }
        />

        <div className="h-16" />
      </CoachBand>

      <CoachSearchRow value={query} onValueChange={setQuery} placeholder="جستجوی نام یا آدرس باشگاه..." ariaLabel="جستجوی باشگاه">
        {(stuck) => (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="فیلترها"
            aria-haspopup="dialog"
            className={cn("relative", stuck ? STUCK_CIRCLE : BAND_CIRCLE)}
            onClick={() => setFiltersOpen(true)}
          >
            <ListFilter aria-hidden="true" />
            {filterCount > 0 ? (
              <span className="absolute -top-1 -end-1 grid min-w-[18px] place-items-center rounded-full [background-image:var(--ui-brand-bg)] px-1 type-micro leading-[18px] text-(--ui-brand-ink) tabular-nums">
                {toPersianDigits(String(filterCount))}
              </span>
            ) : null}
          </Button>
        )}
      </CoachSearchRow>

      <CoachSheet className={cn("pb-44", PAGE_ENTER)}>
        <div aria-busy={isLoading && !readError}>
          {isLoading && !readError ? <ClubsSkeleton /> : null}

          {readError ? (
            <ErrorState className="mt-6" title="خواندن باشگاه ها انجام نشد" message={apiErrorMessage(readError)} onRetry={retry} />
          ) : null}

          {isReady && clubs.length === 0 ? (
            <Empty className="mt-4 min-h-[45dvh] border-none bg-transparent p-4">
              <EmptyHeader>
                <EmptyMedia variant="icon" className="size-14 rounded-[var(--ui-control-radius)] bg-brand-50 text-accent-ink">
                  <Landmark aria-hidden="true" />
                </EmptyMedia>
                <EmptyTitle className="text-ink">هنوز باشگاهی ثبت نشده</EmptyTitle>
                <EmptyDescription className="text-ink-subtle">
                  اولین باشگاه خود را بسازید تا کلاس بندی و حضور و غیاب شروع شود
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : null}

          {isReady && visibleClubs.length > 0 ? (
            <div className="mt-3 flex flex-col gap-3.5">
              {visibleClubs.map((club) => (
                <ClubCard
                  key={club.id}
                  club={club}
                  studentCount={counts?.[club.id]}
                  onEdit={(target) => {
                    setClubSheetId(target.id);
                    setClubSheetOpen(true);
                  }}
                  onAddSession={(target) => {
                    setSessionSheetClubId(target.id);
                    setSessionSheetOpen(true);
                  }}
                />
              ))}
            </div>
          ) : null}

          {isReady && clubs.length > 0 && visibleClubs.length === 0 ? (
            <Empty className="mt-4 min-h-[45dvh] border-none bg-transparent p-4">
              <EmptyHeader>
                <EmptyMedia variant="icon" className="size-14 rounded-[var(--ui-control-radius)] bg-brand-50 text-accent-ink">
                  <Landmark aria-hidden="true" />
                </EmptyMedia>
                <EmptyTitle className="text-ink">باشگاهی یافت نشد</EmptyTitle>
                <EmptyDescription className="text-ink-subtle">وضعیت دیگری را انتخاب کنید یا عبارت جستجو را تغییر دهید</EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <Button type="button" variant="outline" size="sm" className="rounded-(--ui-control-radius)" onClick={reset}>
                  پاک کردن فیلترها
                </Button>
              </EmptyContent>
            </Empty>
          ) : null}

          <ClubsFiltersSheet
            open={filtersOpen}
            onOpenChange={setFiltersOpen}
            status={filters.status}
            resultCount={isReady ? visibleClubs.length : undefined}
            onStatusChange={(value) => void setFilters({ status: value })}
            onClear={() => void setFilters({ status: "ACTIVE" })}
          />

          <ClubSaveSheet open={clubSheetOpen} onOpenChange={setClubSheetOpen} clubId={clubSheetId ?? undefined} />
          <SessionSaveSheet open={sessionSheetOpen} onOpenChange={setSessionSheetOpen} clubId={sessionSheetClubId ?? undefined} />
        </div>
      </CoachSheet>

      <div className="fab-dock">
        <Button
          type="button"
          variant="brand"
          aria-haspopup="dialog"
          className="pointer-events-auto h-12 gap-2 rounded-full px-5 type-body-strong active:scale-95"
          onClick={() => {
            setClubSheetId(null);
            setClubSheetOpen(true);
          }}
        >
          <Plus data-icon="inline-start" aria-hidden="true" />
          باشگاه جدید
        </Button>
      </div>
    </>
  );
}
