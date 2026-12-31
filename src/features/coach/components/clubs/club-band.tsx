import { CalendarDays, Users } from "lucide-react";
import type { ReactNode } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { CoachBand } from "@/features/coach/components/coach-band";
import { CoachBandBar } from "@/features/coach/components/coach-band-bar";
import type { ClubRecord } from "@/features/coach/types";
import { toPersianDigits } from "@/lib/digits";

export function ClubBand({
  club,
  studentCount,
  classCount,
  backHref,
  action,
  className,
}: {
  club: ClubRecord;
  studentCount?: number;
  classCount?: number;
  backHref: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <CoachBand className={className}>
      <CoachBandBar backHref={backHref} title={club.name} action={action} />

      <div className="mt-3 flex flex-wrap gap-1.5">
        <span className="meta-glass">
          <CalendarDays className="size-3.5 shrink-0" aria-hidden="true" />
          {classCount === undefined ? <Skeleton className="h-3 w-5 bg-white/25" /> : toPersianDigits(String(classCount))} کلاس
        </span>
        <span className="meta-glass">
          <Users className="size-3.5 shrink-0" aria-hidden="true" />
          {studentCount === undefined ? <Skeleton className="h-3 w-7 bg-white/25" /> : toPersianDigits(String(studentCount))} هنرجو
        </span>
      </div>
    </CoachBand>
  );
}
