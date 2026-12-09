"use client";

import { CalendarDays, Landmark, ListFilter, Plus } from "lucide-react";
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
import { SessionCard } from "@/features/coach/components/sessions/session-card";
import { SessionSaveSheet } from "@/features/coach/components/sessions/session-save-sheet";
import { SessionsFiltersSheet } from "@/features/coach/components/sessions/sessions-filters-sheet";
import { useClubs } from "@/features/coach/hooks/use-clubs";
import { useDebouncedIds } from "@/features/coach/hooks/use-debounced-ids";
import { useSessionStudentCounts, useSessions } from "@/features/coach/hooks/use-sessions";
import { activeClubIds, weekDayLabels } from "@/features/coach/lib/coach-data";
import { activeSessionFilterCount, sessionFilterParsers } from "@/features/coach/lib/sessions-filters";
import type { WeekDay } from "@/features/coach/types";
import { apiErrorMessage } from "@/lib/api/client";
import { toLatinDigits, toPersianDigits } from "@/lib/digits";
import { cn } from "@/lib/utils";
import { SessionsSkeleton } from "./sessions-skeleton";

export function SessionsDirectory() {
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useQueryStates(sessionFilterParsers);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);

  const { data, error, isLoading, mutate } = useSessions();
  const { data: clubData } = useClubs();
  const sessions = data?.sessions ?? [];
  const clubNames = new Map((clubData?.clubs ?? []).map((club) => [club.id, club.name]));
  const activeIds = activeClubIds(clubData?.clubs);

  const normalizedQuery = toLatinDigits(query).trim().toLowerCase();
  const filterCount = activeSessionFilterCount(filters);

  const visible = sessions.filter((session) => {
    if (filters.status !== "ALL" && (filters.status === "ACTIVE") !== session.isActive) return false;
    if (filters.club && session.clubId !== filters.club) return false;
    if (filters.days.length > 0 && !filters.days.some((day) => session.weekDays.includes(day))) return false;
    if (!normalizedQuery) return true;

    const haystack = toLatinDigits(
      `${session.name} ${clubNames.get(session.clubId) ?? ""} ${weekDayLabels(session.weekDays).join(" ")} ${session.startTime} ${session.endTime}`,
    ).toLowerCase();

    return haystack.includes(normalizedQuery);
  });

  const countIds = useDebouncedIds(visible.map((session) => session.id));
  const { data: counts, error: countsError, mutate: mutateCounts } = useSessionStudentCounts(countIds);

  const readError = error ?? countsError;
  const isReady = Boolean(data) && !readError;

  const reset = () => {
    setQuery("");
    void setFilters({ status: "ACTIVE", club: "", days: [] });
  };

  const groups = new Map<string, typeof visible>();
  for (const session of visible) {
    const list = groups.get(session.clubId);
    if (list) list.push(session);
    else groups.set(session.clubId, [session]);
  }
  const grouped = [...groups.entries()]
    .map(([clubId, list]) => ({
      clubId,
      name: clubNames.get(clubId) ?? "باشگاه حذف شده",
      sessions: list.sort((a, b) => a.startTime.localeCompare(b.startTime)),
    }))
    .sort((a, b) => a.name.localeCompare(b.name, "fa"));

  const retry = () => {
    void mutate();
    void mutateCounts();
  };

  return (
    <>
      <CoachBand className={PAGE_ENTER}>
        <CoachBandBar
          title="کلاس ها"
          icon={CalendarDays}
          chip={
            <span className="inline-flex shrink-0 items-center gap-1 band-control px-2.5 py-1 type-micro font-bold text-white tabular-nums">
              {data ? toPersianDigits(String(visible.length)) : <Skeleton className="h-2.5 w-5 bg-white/30" />}
              کلاس
            </span>
          }
        />

        <div className="h-16" />
      </CoachBand>

      <CoachSearchRow value={query} onValueChange={setQuery} placeholder="جستجوی نام کلاس یا باشگاه..." ariaLabel="جستجوی کلاس">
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

      <CoachSheet className={cn("flex flex-col gap-4 pb-44", PAGE_ENTER)}>
        <div aria-busy={isLoading && !readError}>
          {isLoading && !readError ? <SessionsSkeleton /> : null}

          {readError ? (
            <ErrorState className="mt-6" title="خواندن کلاس ها انجام نشد" message={apiErrorMessage(readError)} onRetry={retry} />
          ) : null}

          {isReady && sessions.length === 0 ? (
            <Empty className="mt-4 min-h-[45dvh] border-none bg-transparent p-6">
              <EmptyHeader>
                <EmptyMedia variant="icon" className="size-14 rounded-[var(--ui-control-radius)] bg-brand-50 text-accent-ink">
                  <CalendarDays aria-hidden="true" />
                </EmptyMedia>
                <EmptyTitle className="text-ink">هنوز کلاسی ثبت نشده</EmptyTitle>
                <EmptyDescription className="text-ink-subtle">برای هر باشگاه، یک کلاس با روزها و ساعت برگزاری بسازید</EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : null}

          {isReady && visible.length > 0 ? (
            <div className="mt-3 flex flex-col gap-5">
              {grouped.map((group) => (
                <section key={group.clubId}>
                  <div className="mb-2 flex items-center gap-2 px-1">
                    <Landmark className="size-4 shrink-0 text-ink-muted" aria-hidden="true" />
                    <b className="min-w-0 flex-1 truncate type-caption font-bold text-ink">{group.name}</b>
                    <span className="shrink-0 type-micro text-ink-subtle tabular-nums">
                      {toPersianDigits(String(group.sessions.length))} کلاس
                    </span>
                  </div>

                  <div className="flex flex-col gap-3">
                    {group.sessions.map((session) => (
                      <SessionCard
                        key={session.id}
                        session={session}
                        clubName={group.name}
                        memberCount={counts?.[session.id]}
                        canAttend={session.isActive && activeIds.has(session.clubId)}
                        showClub={false}
                      />
                    ))}
                  </div>
                </section>
              ))}
            </div>
          ) : null}

          {isReady && sessions.length > 0 && visible.length === 0 ? (
            <Empty className="mt-4 min-h-[45dvh] border-none bg-transparent p-6">
              <EmptyHeader>
                <EmptyMedia variant="icon" className="size-14 rounded-[var(--ui-control-radius)] bg-brand-50 text-accent-ink">
                  <CalendarDays aria-hidden="true" />
                </EmptyMedia>
                <EmptyTitle className="text-ink">کلاسی یافت نشد</EmptyTitle>
                <EmptyDescription className="text-ink-subtle">وضعیت، باشگاه یا روز برگزاری دیگری را انتخاب کنید</EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <Button type="button" variant="outline" size="sm" className="rounded-(--ui-control-radius)" onClick={reset}>
                  پاک کردن فیلترها
                </Button>
              </EmptyContent>
            </Empty>
          ) : null}

          <SessionsFiltersSheet
            open={filtersOpen}
            onOpenChange={setFiltersOpen}
            status={filters.status}
            club={filters.club}
            days={filters.days}
            clubs={clubData?.clubs ?? []}
            resultCount={isReady ? visible.length : undefined}
            onStatusChange={(value) => void setFilters({ status: value })}
            onClubChange={(value) => void setFilters({ club: value })}
            onDaysChange={(value) => void setFilters({ days: value as WeekDay[] })}
            onClear={() => void setFilters({ status: "ACTIVE", club: "", days: [] })}
          />

          <SessionSaveSheet open={createOpen} onOpenChange={setCreateOpen} />
        </div>
      </CoachSheet>

      <div className="fab-dock">
        <Button
          type="button"
          variant="brand"
          aria-haspopup="dialog"
          className="pointer-events-auto h-12 gap-2 rounded-full px-5 type-body-strong active:scale-95"
          onClick={() => setCreateOpen(true)}
        >
          <Plus data-icon="inline-start" aria-hidden="true" />
          کلاس جدید
        </Button>
      </div>
    </>
  );
}
