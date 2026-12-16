import { CalendarPlus, Info, Landmark, MapPin, Pencil, Wallet } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/features/coach/components/status-badge";
import { GENDER_META } from "@/features/coach/lib/coach-data";
import type { ClubRecord } from "@/features/coach/types";
import { toPersianDigits } from "@/lib/digits";
import { cn } from "@/lib/utils";

export function ClubCard({
  club,
  onAddSession,
  onEdit,
}: {
  club: ClubRecord;
  onAddSession: (club: ClubRecord) => void;
  onEdit: (club: ClubRecord) => void;
}) {
  const stats = [
    {
      value: club.sessionsCount === undefined ? <Skeleton className="h-3.5 w-8" /> : toPersianDigits(String(club.sessionsCount)),
      label: "کلاس",
    },
    {
      value: club.studentsCount === undefined ? <Skeleton className="h-3.5 w-8" /> : toPersianDigits(String(club.studentsCount)),
      label: "هنرجو",
    },
  ];

  return (
    <Card className="gap-0 p-0">
      <Link
        href={`/coach/clubs/${club.id}`}
        className="flex items-center gap-3 rounded-t-(--ui-card-radius) p-4 pb-3 transition-colors active:bg-muted/40"
        aria-label={`جزئیات ${club.name}`}
      >
        <span className="grid size-11 shrink-0 place-items-center rounded-[var(--ui-control-radius)] bg-brand-50 text-accent-ink">
          <Landmark className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <b className="block truncate type-body-strong text-ink">{club.name}</b>
          <div className="mt-1 flex flex-wrap gap-1.5">
            <StatusBadge>{GENDER_META[club.gender].clubLabel}</StatusBadge>
            {club.isActive ? null : <StatusBadge tone="warning">غیرفعال</StatusBadge>}
          </div>
        </div>
        <span className="type-display leading-none text-brand-600/10" aria-hidden="true">
          {club.name.slice(0, 1)}
        </span>
      </Link>

      <div className="grid grid-cols-2 border-y border-[var(--line-2)] bg-[var(--surface-2)]">
        {stats.map((stat, index) => (
          <div key={stat.label} className={cn("flex flex-col items-center py-2.5", index > 0 && "border-s border-[var(--line-2)]")}>
            <b className="type-numeric tabular-nums text-ink">{stat.value}</b>
            <span className="mt-1 type-caption text-ink-subtle">{stat.label}</span>
          </div>
        ))}
      </div>

      <div className="flex items-start gap-1.5 px-4 pt-3 type-caption text-ink-subtle">
        <MapPin className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
        <span className="line-clamp-2">{club.address || "آدرس ثبت نشده"}</span>
      </div>

      <div className="flex items-center gap-2 px-4 pb-4 pt-3">
        <Button
          type="button"
          variant="brand"
          size="sm"
          className="h-10 min-w-0 flex-1 rounded-(--ui-control-radius) type-caption font-bold tap-target"
          onClick={() => onAddSession(club)}
        >
          <CalendarPlus data-icon="inline-start" aria-hidden="true" />
          <span>کلاس جدید</span>
        </Button>
        <Button
          variant="outline"
          size="sm"
          className="h-10 min-w-0 flex-1 rounded-(--ui-control-radius) type-caption font-bold tap-target"
          render={<Link href={`/coach/clubs/${club.id}/fee`} />}
          nativeButton={false}
        >
          <Wallet data-icon="inline-start" aria-hidden="true" />
          <span>شهریه</span>
        </Button>
        <Button
          type="button"
          variant="field"
          size="icon"
          className="size-10 rounded-(--ui-control-radius) tap-target"
          aria-label={`مشخصات ${club.name}`}
          render={<Link href={`/coach/clubs/${club.id}`} />}
          nativeButton={false}
        >
          <Info aria-hidden="true" />
        </Button>
        <Button
          type="button"
          variant="field"
          size="icon"
          className="size-10 rounded-(--ui-control-radius) tap-target"
          aria-label={`ویرایش ${club.name}`}
          onClick={() => onEdit(club)}
        >
          <Pencil aria-hidden="true" />
        </Button>
      </div>
    </Card>
  );
}
