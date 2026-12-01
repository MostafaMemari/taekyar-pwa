"use client";

import { CalendarX2, ChevronLeft, Clock, MapPin } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/features/coach/components/error-state";
import { SectionHeading } from "@/features/coach/components/section-heading";
import { useClubs } from "@/features/coach/hooks/use-clubs";
import { useSessions } from "@/features/coach/hooks/use-sessions";
import { activeClubIds } from "@/features/coach/lib/coach-data";
import { minutesOfDay, pickNextSession } from "@/features/coach/lib/next-session";
import { apiErrorMessage } from "@/lib/api/client";
import { toPersianDigits } from "@/lib/digits";
import { cn } from "@/lib/utils";

export function DashboardNextClass() {
  const [now] = useState(() => new Date());
  const { data, error, isLoading, mutate } = useSessions();
  const { data: clubData } = useClubs();

  const activeIds = activeClubIds(clubData?.clubs);
  const next = pickNextSession(
    (data?.sessions ?? []).filter((session) => session.isActive && (clubData === undefined || activeIds.has(session.clubId))),
    now,
  );
  const live = next ? !next.isUpcoming : false;
  const startsIn = next && !live ? minutesOfDay(next.session.startTime) - (now.getHours() * 60 + now.getMinutes()) : 0;
  const clubNames = new Map((clubData?.clubs ?? []).map((club) => [club.id, club.name]));

  return (
    <section>
      <SectionHeading
        title="کلاس بعدی"
        action={
          <Button
            variant="link"
            size="sm"
            className="h-9 text-[12px] font-semibold text-accent-ink"
            render={<Link href="/coach/sessions" />}
            nativeButton={false}
          >
            برنامه هفتگی
          </Button>
        }
      />
      <Card className={cn("gap-0 p-0", live && "bg-success-soft/40")}>
        {isLoading && !data ? (
          <div className="p-4">
            <Skeleton className="h-12 w-full" />
          </div>
        ) : error ? (
          <ErrorState
            className="p-3"
            title="خواندن کلاس های امروز انجام نشد"
            message={apiErrorMessage(error)}
            onRetry={() => void mutate()}
          />
        ) : !next ? (
          <div className="flex flex-col items-center gap-2 px-4 py-5">
            <span className="grid size-11 place-items-center rounded-full bg-muted text-ink-muted">
              <CalendarX2 className="size-5" aria-hidden="true" />
            </span>
            <p className="text-center text-[12px] font-medium text-ink-subtle">امروز کلاسی ندارید</p>
          </div>
        ) : (
          /* One tappable card to the class itself; attendance stays on the quick tile and the class page. */
          <Link href={`/coach/sessions/${next.session.id}`} className="block transition-colors active:bg-muted/50">
            <span className="flex items-center gap-3 px-4 py-3.5">
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-brand-50 text-accent-ink">
                <Clock className="size-5" aria-hidden="true" />
              </span>

              <span className="min-w-0 flex-1">
                <b className="block truncate text-[14px] font-extrabold text-ink">{next.session.name}</b>
                <span className="mt-1 flex items-center gap-2 text-[12px] font-medium text-ink-subtle tabular-nums">
                  <span className="shrink-0">
                    {toPersianDigits(next.session.startTime)} تا {toPersianDigits(next.session.endTime)}
                  </span>
                  <span className="size-1 shrink-0 rounded-full bg-ink-faint" aria-hidden="true" />
                  <span className="flex min-w-0 items-center gap-1">
                    <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">{clubNames.get(next.session.clubId) ?? "باشگاه حذف شده"}</span>
                  </span>
                </span>
              </span>

              <ChevronLeft className="size-4 shrink-0 text-ink-subtle" aria-hidden="true" />
            </span>

            <span className="flex items-center gap-2 border-t border-[var(--line-2)] px-4 py-2.5 text-[11px] font-bold">
              {live ? (
                <span className="flex items-center gap-1.5 text-success">
                  <span className="size-1.5 rounded-full bg-success" aria-hidden="true" />
                  در حال برگزاری
                </span>
              ) : (
                <span className="text-accent-ink">شروع در {toPersianDigits(String(startsIn))} دقیقه</span>
              )}
            </span>
          </Link>
        )}
      </Card>
    </section>
  );
}
