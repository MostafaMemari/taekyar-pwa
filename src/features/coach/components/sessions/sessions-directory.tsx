"use client";

import { CalendarDays, Landmark } from "lucide-react";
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
import { SessionCard } from "@/features/coach/components/sessions/session-card";
import { SessionSaveSheet } from "@/features/coach/components/sessions/session-save-sheet";
import { SessionsFiltersSheet } from "@/features/coach/components/sessions/sessions-filters-sheet";
import { useClubs } from "@/features/coach/hooks/use-clubs";
import { useSessions } from "@/features/coach/hooks/use-sessions";
import { weekDayLabels } from "@/features/coach/lib/coach-data";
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

  const normalizedQuery = toLatinDigits(query).trim().toLowerCase();
  const filterCount = activeSessionFilterCount(filters);

  const visible = sessions.filter((session) => {
    if (filters.status !== "ALL" && (filters.status === "ACTIVE") !== session.isActive) return false;
    if (filters.club && session.clubId !== filters.club) return false;
    if (filters.days.length > 0 && !filters.days.some((day) => session.weekDays.includes(day))) return false;
    if (!normalizedQuery) return true;

    const haystack = toLatinDigits(
      `${session.name} ${session.club?.name ?? ""} ${weekDayLabels(session.weekDays).join(" ")} ${session.startTime} ${session.endTime}`,
    ).toLowerCase();

    return haystack.includes(normalizedQuery);
  });

  const readError = error;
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
      name: list[0]?.club?.name ?? "باشگاه حذف شده",
      sessions: list.sort((a, b) => a.startTime.localeCompare(b.startTime)),
    }))
    .sort((a, b) => a.name.localeCompare(b.name, "fa"));

  const retry = () => {
    void mutate();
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
        {(stuck) => <FilterCircleButton count={filterCount} onClick={() => setFiltersOpen(true)} stuck={stuck} />}
      </CoachSearchRow>

      <CoachSheet className={cn("flex flex-col gap-4 pb-44", PAGE_ENTER)}>
        <div aria-busy={isLoading && !readError}>
          {isLoading && !readError ? <SessionsSkeleton /> : null}

          {readError ? (
            <ErrorState className="mt-6" title="خواندن کلاس ها انجام نشد" message={apiErrorMessage(readError)} onRetry={retry} />
          ) : null}

          {isReady && sessions.length === 0 ? (
            <RouteEmpty
              icon={CalendarDays}
              title="هنوز کلاسی ثبت نشده"
              description="برای هر باشگاه، یک کلاس با روزها و ساعت برگزاری بسازید"
            />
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
                        memberCount={session.studentsCount}
                        canAttend={session.isActive && (session.club?.isActive ?? true)}
                        showClub={false}
                      />
                    ))}
                  </div>
                </section>
              ))}
            </div>
          ) : null}

          {isReady && sessions.length > 0 && visible.length === 0 ? (
            <RouteEmpty
              icon={CalendarDays}
              title="کلاسی یافت نشد"
              description="وضعیت، باشگاه یا روز برگزاری دیگری را انتخاب کنید"
              action={
                <Button type="button" variant="outline" size="sm" className="h-9 rounded-(--ui-control-radius) tap-target" onClick={reset}>
                  پاک کردن فیلترها
                </Button>
              }
            />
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

      <CreateFab label="کلاس جدید" onClick={() => setCreateOpen(true)} />
    </>
  );
}
