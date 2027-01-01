"use client";

import { CalendarDays, CalendarPlus, CalendarX2, ChevronLeft, Landmark, Pencil, UserPlus, Users, Wallet } from "lucide-react";
import Link from "next/link";
import { Fragment } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardFooter } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { SessionRow } from "@/features/coach/components/sessions/session-row";
import { StatusBadge } from "@/features/coach/components/status-badge";
import { totalClubStudents } from "@/features/coach/lib/club-counts";
import { GENDER_META } from "@/features/coach/lib/coach-data";
import type { ClassSessionRecord, ClubRecord } from "@/features/coach/types";
import { toPersianDigits } from "@/lib/digits";
import { cn } from "@/lib/utils";

const FOOTER_ACTION =
  "flex min-w-0 flex-1 flex-col items-center gap-1 rounded-(--ui-control-radius) px-1 py-1.5 text-center outline-none transition-[background-color,transform] hover:bg-muted/40 focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none";

const FOOTER_ICON = "grid size-8 place-items-center rounded-(--ui-control-radius) shadow-(--ui-control-shadow)";

export function ClubCard({
  club,
  sessions,
  totalCount,
  onAddSession,
  onEdit,
  onAddStudent,
}: {
  club: ClubRecord | null;
  sessions: ClassSessionRecord[];
  totalCount: number;
  onAddSession: (club: ClubRecord) => void;
  onEdit: (club: ClubRecord) => void;
  onAddStudent: (club: ClubRecord) => void;
}) {
  const totalStudents = club ? totalClubStudents(club) : undefined;

  return (
    <Card className="gap-0 p-0">
      {club ? (
        <Link
          href={`/coach/clubs/${club.id}`}
          className="flex items-center gap-3 p-4 transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-inset focus-visible:ring-ring/50 active:bg-muted/40"
          aria-label={`جزئیات ${club.name}`}
        >
          <span
            className={cn(
              "grid size-12 shrink-0 place-items-center rounded-(--ui-control-radius)",
              club.isActive
                ? "[background-image:var(--ui-brand-bg)] text-(--ui-brand-ink) shadow-(--ui-brand-shadow)"
                : "bg-muted text-ink-subtle",
            )}
          >
            <Landmark className="size-5" aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1">
            <b className="block truncate type-heading text-ink">{club.name}</b>
            <span className="mt-1.5 flex flex-wrap items-center gap-2">
              <StatusBadge>{GENDER_META[club.gender].clubLabel}</StatusBadge>
              {club.isActive ? null : <StatusBadge tone="warning">غیرفعال</StatusBadge>}
              <span className="flex items-center gap-1 rounded-(--ui-badge-radius) bg-muted px-2 py-0.5 type-micro tabular-nums text-ink-body">
                <CalendarDays className="size-3" aria-hidden="true" />
                {toPersianDigits(String(sessions.length))}
                <span>کلاس</span>
              </span>
              <span className="flex items-center gap-1 rounded-(--ui-badge-radius) bg-muted px-2 py-0.5 type-micro tabular-nums text-ink-body">
                <Users className="size-3" aria-hidden="true" />
                {totalStudents === undefined ? <Skeleton className="h-4 w-5" /> : toPersianDigits(String(totalStudents))}
                <span>هنرجو</span>
              </span>
            </span>
          </span>
          <ChevronLeft className="size-4 shrink-0 text-ink-subtle" aria-hidden="true" />
        </Link>
      ) : (
        <div className="flex items-center gap-3 p-4">
          <span className="grid size-12 shrink-0 place-items-center rounded-(--ui-control-radius) bg-muted text-ink-subtle">
            <Landmark className="size-5" aria-hidden="true" />
          </span>
          <b className="type-heading text-ink">باشگاه حذف شده</b>
        </div>
      )}

      <Separator />

      {sessions.length > 0 ? (
        sessions.map((session, index) => (
          <Fragment key={session.id}>
            {index > 0 ? <Separator /> : null}
            <SessionRow session={session} memberCount={session.studentsCount} />
          </Fragment>
        ))
      ) : (
        <div className="flex flex-col items-center gap-2 px-4 py-5">
          <span className="grid size-11 place-items-center rounded-(--ui-control-radius) bg-muted text-ink-muted">
            <CalendarX2 className="size-5" aria-hidden="true" />
          </span>
          <p className="text-center type-caption text-ink-subtle">{totalCount === 0 ? "هنوز کلاسی ثبت نشده" : "کلاسی یافت نشد"}</p>
        </div>
      )}

      {club ? (
        <CardFooter className="gap-1 px-1.5 py-1.5">
          <Button
            bare
            type="button"
            aria-haspopup="dialog"
            className={FOOTER_ACTION}
            onClick={() => onAddSession(club)}
            disabled={!club.isActive}
          >
            <span className={`${FOOTER_ICON} bg-brand-50 text-accent-ink`}>
              <CalendarPlus className="size-4" aria-hidden="true" />
            </span>
            <span className="type-micro font-bold text-ink-body">کلاس جدید</span>
          </Button>

          <Button
            bare
            type="button"
            aria-haspopup="dialog"
            className={FOOTER_ACTION}
            onClick={() => onAddStudent(club)}
            disabled={!club.isActive}
          >
            <span className={`${FOOTER_ICON} bg-warning-soft text-warning`}>
              <UserPlus className="size-4" aria-hidden="true" />
            </span>
            <span className="type-micro font-bold text-ink-body">افزودن هنرجو</span>
          </Button>

          <Button bare className={FOOTER_ACTION} render={<Link href={`/coach/clubs/${club.id}/fee`} />} nativeButton={false}>
            <span className={`${FOOTER_ICON} bg-success-soft text-success`}>
              <Wallet className="size-4" aria-hidden="true" />
            </span>
            <span className="type-micro font-bold text-ink-body">شهریه</span>
          </Button>

          <Button bare type="button" aria-haspopup="dialog" className={FOOTER_ACTION} onClick={() => onEdit(club)}>
            <span className={`${FOOTER_ICON} bg-info-soft text-info`}>
              <Pencil className="size-4" aria-hidden="true" />
            </span>
            <span className="type-micro font-bold text-ink-body">ویرایش</span>
          </Button>
        </CardFooter>
      ) : null}
    </Card>
  );
}
