"use client";

import { Landmark } from "lucide-react";
import { useQueryStates } from "nuqs";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { CoachBand } from "@/features/coach/components/coach-band";
import { CoachBandBar } from "@/features/coach/components/coach-band-bar";
import { CoachSearchRow } from "@/features/coach/components/coach-search-row";
import { CoachSheet } from "@/features/coach/components/coach-sheet";
import { CreateFab } from "@/features/coach/components/create-fab";
import { ErrorState } from "@/features/coach/components/error-state";
import { FilterCircleButton } from "@/features/coach/components/filter-circle-button";
import { PAGE_ENTER } from "@/features/coach/components/page-enter";
import { RouteEmpty } from "@/features/coach/components/route-empty";
import { SessionSaveSheet } from "@/features/coach/components/sessions/session-save-sheet";
import { useClubs } from "@/features/coach/hooks/use-clubs";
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

  const readError = error;
  const isReady = Boolean(data) && !readError;

  const reset = () => {
    setQuery("");
    void setFilters({ status: "ACTIVE" });
  };

  const retry = () => {
    void mutate();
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
        {(stuck) => <FilterCircleButton count={filterCount} onClick={() => setFiltersOpen(true)} stuck={stuck} />}
      </CoachSearchRow>

      <CoachSheet className={cn("pb-44", PAGE_ENTER)}>
        <div aria-busy={isLoading && !readError}>
          {isLoading && !readError ? <ClubsSkeleton /> : null}

          {readError ? (
            <ErrorState className="mt-6" title="خواندن باشگاه ها انجام نشد" message={apiErrorMessage(readError)} onRetry={retry} />
          ) : null}

          {isReady && clubs.length === 0 ? (
            <RouteEmpty
              icon={Landmark}
              title="هنوز باشگاهی ثبت نشده"
              description="اولین باشگاه خود را بسازید تا کلاس بندی و حضور و غیاب شروع شود"
            />
          ) : null}

          {isReady && visibleClubs.length > 0 ? (
            <div className="mt-3 flex flex-col gap-3.5">
              {visibleClubs.map((club) => (
                <ClubCard
                  key={club.id}
                  club={club}
                  studentCount={club.studentsCount}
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
            <RouteEmpty
              icon={Landmark}
              title="باشگاهی یافت نشد"
              description="وضعیت دیگری را انتخاب کنید یا عبارت جستجو را تغییر دهید"
              action={
                <Button type="button" variant="outline" size="sm" className="h-9 rounded-(--ui-control-radius) tap-target" onClick={reset}>
                  پاک کردن فیلترها
                </Button>
              }
            />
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

      <CreateFab
        label="باشگاه جدید"
        onClick={() => {
          setClubSheetId(null);
          setClubSheetOpen(true);
        }}
      />
    </>
  );
}
