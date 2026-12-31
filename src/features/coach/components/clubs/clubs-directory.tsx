"use client";

import { Landmark } from "lucide-react";
import { useQueryStates } from "nuqs";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ActiveFilterChip } from "@/features/coach/components/active-filter-chip";
import { ActiveFiltersBar } from "@/features/coach/components/active-filters-bar";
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
import { useSessions } from "@/features/coach/hooks/use-sessions";
import { activeClubFilterCount, CLUB_STATUS_META, type ClubFilterStatus, clubFilterParsers } from "@/features/coach/lib/club-filters";
import { WEEK_DAY_META, weekDayLabels } from "@/features/coach/lib/coach-data";
import type { ClassSessionRecord, ClubRecord, WeekDay } from "@/features/coach/types";
import { apiErrorMessage } from "@/lib/api/client";
import { toLatinDigits, toPersianDigits } from "@/lib/digits";
import { useSheetTarget } from "@/lib/use-sheet-target";
import { cn } from "@/lib/utils";
import { AddClubStudentsSheet } from "./add-club-students-sheet";
import { ClubCard } from "./club-card";
import { ClubSaveSheet } from "./club-save-sheet";
import { ClubsFiltersSheet } from "./clubs-filters-sheet";
import { ClubsSkeleton } from "./clubs-skeleton";

const byStartTime = (a: ClassSessionRecord, b: ClassSessionRecord) => a.startTime.localeCompare(b.startTime);

function ClubActiveFilters({
  status,
  days,
  onRemoveStatus,
  onRemoveDay,
  onClear,
}: {
  status: ClubFilterStatus;
  days: WeekDay[];
  onRemoveStatus: () => void;
  onRemoveDay: (day: WeekDay) => void;
  onClear: () => void;
}) {
  if (status === "ACTIVE" && days.length === 0) return null;

  return (
    <ActiveFiltersBar onClear={onClear}>
      {status !== "ACTIVE" ? <ActiveFilterChip label={CLUB_STATUS_META[status]} onRemove={onRemoveStatus} /> : null}
      {days.map((day) => (
        <ActiveFilterChip key={day} label={WEEK_DAY_META[day].label} onRemove={() => onRemoveDay(day)} />
      ))}
    </ActiveFiltersBar>
  );
}

export function ClubsDirectory() {
  const [filters, setFilters] = useQueryStates(clubFilterParsers);
  const [query, setQuery] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [clubSheetOpen, setClubSheetOpen] = useState(false);
  const [clubSheetId, setClubSheetId] = useState<string | null>(null);
  const [sessionSheetOpen, setSessionSheetOpen] = useState(false);
  const [sessionSheetClubId, setSessionSheetClubId] = useState<string | null>(null);
  const addStudentsSheet = useSheetTarget<ClubRecord>();

  const { data: clubData, error: clubError, isLoading: clubsLoading, mutate: mutateClubs } = useClubs();
  const { data: sessionData, error: sessionError, isLoading: sessionsLoading, mutate: mutateSessions } = useSessions();

  const clubs = clubData?.clubs ?? [];
  const sessions = sessionData?.sessions ?? [];
  const normalizedQuery = toLatinDigits(query).trim().toLowerCase();

  const matchesStatus = (isActive: boolean) => filters.status === "ALL" || (filters.status === "ACTIVE") === isActive;
  const matchesQuery = (value: string) => !normalizedQuery || toLatinDigits(value).toLowerCase().includes(normalizedQuery);

  const clubById = new Map(clubs.map((club) => [club.id, club]));
  const clubMatches = (club: ClubRecord) => matchesQuery(`${club.name} ${club.address ?? ""}`);
  const sessionMatches = (session: ClassSessionRecord) => {
    const club = clubById.get(session.clubId);
    if (club && clubMatches(club)) return true;

    return matchesQuery(
      `${session.name} ${session.club?.name ?? ""} ${weekDayLabels(session.weekDays).join(" ")} ${session.startTime} ${session.endTime}`,
    );
  };

  const totalByClub = new Map<string, number>();
  const visibleByClub = new Map<string, ClassSessionRecord[]>();
  const orphans: ClassSessionRecord[] = [];

  for (const session of sessions) {
    totalByClub.set(session.clubId, (totalByClub.get(session.clubId) ?? 0) + 1);

    if (!matchesStatus(session.isActive)) continue;
    if (filters.days.length > 0 && !filters.days.some((day) => session.weekDays.includes(day))) continue;
    if (!sessionMatches(session)) continue;

    if (clubById.has(session.clubId)) {
      const group = visibleByClub.get(session.clubId);
      if (group) group.push(session);
      else visibleByClub.set(session.clubId, [session]);
    } else {
      orphans.push(session);
    }
  }

  const groups = clubs
    .filter((club) => matchesStatus(club.isActive))
    .map((club) => ({
      club,
      sessions: [...(visibleByClub.get(club.id) ?? [])].sort(byStartTime),
      totalCount: totalByClub.get(club.id) ?? 0,
    }))
    .filter(({ club, sessions: groupSessions }) => {
      if (groupSessions.length > 0) return true;
      if (filters.days.length > 0) return false;
      return clubMatches(club);
    })
    .sort((a, b) => b.sessions.length - a.sessions.length);

  const readError = clubError ?? sessionError;
  const isReady = Boolean(clubData) && Boolean(sessionData) && !readError;
  const isLoading = (clubsLoading || sessionsLoading) && !readError;
  const filterCount = activeClubFilterCount(filters);

  const clearFilters = () => void setFilters({ status: "ACTIVE", days: [] });
  const reset = () => {
    setQuery("");
    clearFilters();
  };

  const retry = () => {
    void mutateClubs();
    void mutateSessions();
  };

  const openClubSheet = (club: ClubRecord) => {
    setClubSheetId(club.id);
    setClubSheetOpen(true);
  };

  const openSessionSheet = (club: ClubRecord) => {
    setSessionSheetClubId(club.id);
    setSessionSheetOpen(true);
  };

  return (
    <>
      <CoachBand className={PAGE_ENTER}>
        <CoachBandBar
          title="باشگاه ها"
          icon={Landmark}
          chip={
            <span className="inline-flex shrink-0 items-center gap-1.5 band-control px-2.5 py-1 type-micro font-bold text-white tabular-nums">
              {isReady ? <span>{toPersianDigits(String(groups.length))}</span> : <Skeleton className="h-2.5 w-5 bg-white/30" />}
              <span>باشگاه</span>
            </span>
          }
        />

        <div className="h-16" />
      </CoachBand>

      <CoachSearchRow value={query} onValueChange={setQuery} placeholder="جستجوی نام باشگاه یا کلاس..." ariaLabel="جستجوی باشگاه و کلاس">
        {(stuck) => <FilterCircleButton count={filterCount} onClick={() => setFiltersOpen(true)} stuck={stuck} />}
      </CoachSearchRow>

      <CoachSheet className={cn("flex flex-col gap-3.5 pb-44", PAGE_ENTER)}>
        <ClubActiveFilters
          status={filters.status}
          days={filters.days}
          onRemoveStatus={() => void setFilters({ status: "ACTIVE" })}
          onRemoveDay={(day) => void setFilters({ days: filters.days.filter((item) => item !== day) })}
          onClear={clearFilters}
        />

        <div aria-busy={isLoading} className="flex flex-col gap-3.5">
          {isLoading ? <ClubsSkeleton /> : null}

          {readError ? (
            <ErrorState title="خواندن باشگاه ها و کلاس ها انجام نشد" message={apiErrorMessage(readError)} onRetry={retry} />
          ) : null}

          {isReady && clubs.length === 0 ? (
            <RouteEmpty
              icon={Landmark}
              title="هنوز باشگاهی ثبت نشده"
              description="اولین باشگاه خود را بسازید تا کلاس بندی و حضور و غیاب شروع شود"
            />
          ) : null}

          {isReady && clubs.length > 0 && groups.length === 0 && orphans.length === 0 ? (
            <RouteEmpty
              icon={Landmark}
              title="باشگاهی یافت نشد"
              description={query.trim() ? "عبارت جستجو یا فیلترها را تغییر دهید" : "وضعیت یا روز برگزاری دیگری را انتخاب کنید"}
              action={
                <Button type="button" variant="outline" size="sm" className="h-9 rounded-(--ui-control-radius) tap-target" onClick={reset}>
                  پاک کردن فیلترها
                </Button>
              }
            />
          ) : null}

          {isReady
            ? groups.map(({ club, sessions: groupSessions, totalCount }) => (
                <ClubCard
                  key={club.id}
                  club={club}
                  sessions={groupSessions}
                  totalCount={totalCount}
                  onAddSession={openSessionSheet}
                  onEdit={openClubSheet}
                  onAddStudent={addStudentsSheet.openWith}
                />
              ))
            : null}

          {isReady && orphans.length > 0 ? (
            <ClubCard
              club={null}
              sessions={[...orphans].sort(byStartTime)}
              totalCount={orphans.length}
              onAddSession={openSessionSheet}
              onEdit={openClubSheet}
              onAddStudent={addStudentsSheet.openWith}
            />
          ) : null}
        </div>

        <ClubsFiltersSheet
          open={filtersOpen}
          onOpenChange={setFiltersOpen}
          status={filters.status}
          days={filters.days}
          resultCount={isReady ? groups.length : undefined}
          onStatusChange={(value) => void setFilters({ status: value })}
          onDaysChange={(value) => void setFilters({ days: value as WeekDay[] })}
          onClear={() => void setFilters({ status: "ACTIVE", days: [] })}
        />

        <ClubSaveSheet open={clubSheetOpen} onOpenChange={setClubSheetOpen} clubId={clubSheetId ?? undefined} />
        <SessionSaveSheet open={sessionSheetOpen} onOpenChange={setSessionSheetOpen} clubId={sessionSheetClubId ?? undefined} />
        <AddClubStudentsSheet
          open={addStudentsSheet.open}
          onOpenChange={addStudentsSheet.setOpen}
          clubId={addStudentsSheet.target?.id ?? ""}
          clubGender={addStudentsSheet.target?.gender}
        />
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
