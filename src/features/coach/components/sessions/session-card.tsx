import { Check, ChevronLeft, ClipboardCheck, Landmark, Minus, Users } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { StatusBadge } from "@/features/coach/components/status-badge";
import { weekDayLabels } from "@/features/coach/lib/coach-data";
import type { ClassSessionRecord } from "@/features/coach/types";
import { toPersianDigits } from "@/lib/digits";
import { cn } from "@/lib/utils";

export function SessionCard({
  session,
  clubName,
  memberCount,
  canAttend,
  showClub = true,
  showStatus = true,
  showDetails = true,
  live = false,
}: {
  session: ClassSessionRecord;
  clubName: string;
  memberCount?: number;
  canAttend: boolean;
  showClub?: boolean;
  showStatus?: boolean;
  showDetails?: boolean;
  live?: boolean;
}) {
  return (
    <Card className={cn("gap-0 p-0", live && "bg-success-soft/40 ring-success/30")}>
      <Link
        href={`/coach/sessions/${session.id}`}
        className="block rounded-t-(--ui-card-radius) p-4 pb-3 transition-colors active:bg-muted/40"
        aria-label={`جزئیات ${session.name}`}
      >
        <div className="flex items-center gap-3">
          <span
            className={cn(
              "grid w-14 shrink-0 place-items-center rounded-[var(--ui-control-radius)] px-1 py-2.5",
              live ? "bg-success-soft text-success" : session.isActive ? "bg-brand-50 text-accent-ink" : "bg-muted text-ink-subtle",
            )}
          >
            <b className="type-section tabular-nums">{toPersianDigits(session.startTime)}</b>
            <span className="mt-0.5 type-micro text-ink-body">تا {toPersianDigits(session.endTime)}</span>
          </span>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <b className="truncate type-body-strong text-ink">{session.name}</b>
              {live ? (
                <StatusBadge tone="success" className="shrink-0">
                  <span className="relative flex size-1.5 shrink-0" aria-hidden="true">
                    <span className="absolute inset-0 rounded-full border border-success opacity-0 motion-safe:animate-[live-wave_1.8s_ease-out_infinite]" />
                    <span className="size-1.5 rounded-full bg-success" />
                  </span>
                  در حال برگزاری
                </StatusBadge>
              ) : showStatus ? (
                <StatusBadge tone={session.isActive ? "success" : "neutral"} className="shrink-0">
                  {session.isActive ? <Check aria-hidden="true" /> : <Minus aria-hidden="true" />}
                  {session.isActive ? "فعال" : "غیرفعال"}
                </StatusBadge>
              ) : null}
            </div>
            {showClub ? (
              <p className="mt-1 flex min-w-0 items-center gap-1 type-caption text-ink-subtle">
                <Landmark className="size-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{clubName}</span>
              </p>
            ) : null}
          </div>

          <ChevronLeft className="size-4 shrink-0 text-ink-subtle" aria-hidden="true" />
        </div>

        {showDetails ? (
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            {weekDayLabels(session.weekDays).map((label) => (
              <span key={label} className="rounded-[var(--ui-badge-radius)] bg-muted px-2 py-1 type-micro text-ink-muted">
                {label}
              </span>
            ))}
            <span className="ms-auto flex items-center gap-1 rounded-[var(--ui-badge-radius)] bg-brand-50 px-2 py-1 type-micro tabular-nums text-accent-ink">
              <Users className="size-3" aria-hidden="true" />
              {memberCount === undefined ? "—" : toPersianDigits(String(memberCount))} هنرجو
            </span>
          </div>
        ) : null}
      </Link>

      <div className="border-t border-[var(--line-2)] bg-[var(--surface-2)]">
        <Button
          variant="ghost"
          size="sm"
          className="h-11 w-full justify-between rounded-none bg-clip-border px-4 type-caption font-bold text-accent-ink"
          render={<Link href={`/coach/sessions/${session.id}/attendance`} />}
          nativeButton={false}
          disabled={!canAttend}
        >
          <span className="flex items-center gap-2">
            <ClipboardCheck className="size-4" aria-hidden="true" />
            حضور و غیاب
          </span>
          <ChevronLeft className="size-3.5 text-ink-subtle" aria-hidden="true" />
        </Button>
      </div>
    </Card>
  );
}
