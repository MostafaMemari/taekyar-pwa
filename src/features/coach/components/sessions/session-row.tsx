"use client";

import { ChevronLeft, Users } from "lucide-react";
import Link from "next/link";
import { StatusBadge } from "@/features/coach/components/status-badge";
import { weekDayLabels } from "@/features/coach/lib/coach-data";
import type { ClassSessionRecord } from "@/features/coach/types";
import { toPersianDigits } from "@/lib/digits";
import { cn } from "@/lib/utils";

export function SessionRow({ session, memberCount }: { session: ClassSessionRecord; memberCount?: number }) {
  return (
    <Link
      href={`/coach/sessions/${session.id}`}
      className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-inset focus-visible:ring-ring/50 active:bg-muted/40"
      aria-label={`جزئیات ${session.name}`}
    >
      <span
        className={cn(
          "grid w-14 shrink-0 place-items-center rounded-[var(--ui-control-radius)] px-1 py-2",
          session.isActive ? "bg-brand-50 text-accent-ink" : "bg-muted text-ink-subtle",
        )}
      >
        <b className="type-section tabular-nums">{toPersianDigits(session.startTime)}</b>
        <span className="mt-0.5 type-micro text-ink-body">تا {toPersianDigits(session.endTime)}</span>
      </span>

      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2">
          <b className="truncate type-body-strong text-ink">{session.name}</b>
          {session.isActive ? null : (
            <StatusBadge tone="neutral" className="shrink-0">
              غیرفعال
            </StatusBadge>
          )}
        </span>
        <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 type-caption text-ink-subtle">
          <span>{weekDayLabels(session.weekDays).join(" · ")}</span>
          <span className="flex items-center gap-1 type-micro tabular-nums text-ink-muted">
            <Users className="size-3 shrink-0" aria-hidden="true" />
            {memberCount === undefined ? "—" : toPersianDigits(String(memberCount))} هنرجو
          </span>
        </span>
      </span>

      <ChevronLeft className="size-4 shrink-0 text-ink-subtle" aria-hidden="true" />
    </Link>
  );
}
