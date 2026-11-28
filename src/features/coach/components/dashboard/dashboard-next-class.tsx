"use client";

import { ClipboardCheck, MapPin } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/features/coach/components/error-state";
import { SectionHeading } from "@/features/coach/components/section-heading";
import { StatusBadge } from "@/features/coach/components/status-badge";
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
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const startsSoon = next ? minutesOfDay(next.session.startTime) > nowMinutes : false;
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
          <p className="px-4 py-6 text-center text-[12px] font-medium text-ink-subtle">امروز کلاسی ندارید</p>
        ) : (
          <div className="flex items-center gap-3 px-4 py-3">
            <span className="flex w-11 shrink-0 flex-col">
              <b className="text-[13px] leading-5 font-semibold tabular-nums text-ink">{toPersianDigits(next.session.startTime)}</b>
              <span className="text-[12px] leading-5 tabular-nums text-ink-subtle">{toPersianDigits(next.session.endTime)}</span>
            </span>

            <Link href={`/coach/sessions/${next.session.id}`} className="min-w-0 flex-1">
              <span className="flex items-center gap-1.5">
                <b className="truncate text-[13px] font-semibold text-ink">{next.session.name}</b>
                {live ? (
                  <span className="flex shrink-0 items-center gap-1 text-[12px] font-semibold text-success">
                    <span className="size-1.5 rounded-full bg-success" aria-hidden="true" />
                    در حال برگزاری
                  </span>
                ) : startsSoon ? (
                  <StatusBadge tone="brand" className="shrink-0">
                    شروع به زودی
                  </StatusBadge>
                ) : null}
              </span>
              <span className="mt-1.5 flex items-center gap-3 text-[12px] font-medium text-ink-subtle">
                <span className="flex min-w-0 items-center gap-1">
                  <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">{clubNames.get(next.session.clubId) ?? "باشگاه حذف شده"}</span>
                </span>
              </span>
            </Link>

            <Button
              variant="ghost"
              size="icon"
              aria-label={`ثبت حضور و غیاب ${next.session.name}`}
              className="size-11 shrink-0 rounded-full text-ink-subtle hover:text-accent-ink"
              render={<Link href={`/coach/sessions/${next.session.id}/attendance`} />}
              nativeButton={false}
            >
              <ClipboardCheck className="size-[18px]" aria-hidden="true" />
            </Button>
          </div>
        )}
      </Card>
    </section>
  );
}
