import { CalendarPlus, Landmark, UserRound, Users } from "lucide-react";
import type { ReactNode } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { DetailBand } from "@/features/coach/components/detail-band";
import { GENDER_META } from "@/features/coach/lib/coach-data";
import type { ClubRecord } from "@/features/coach/types";
import { toPersianDigits } from "@/lib/digits";
import { toJalaliDate } from "@/lib/jalali";

export function ClubBand({
  club,
  studentCount,
  backHref,
  action,
  className,
}: {
  club: ClubRecord;
  studentCount?: number;
  backHref: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <DetailBand
      title={club.name}
      icon={Landmark}
      backHref={backHref}
      action={action}
      className={className}
      meta={
        <>
          <span className="meta-glass">
            <UserRound className="size-3.5 shrink-0" aria-hidden="true" />
            {GENDER_META[club.gender].clubLabel}
          </span>
          <span className="meta-glass">
            <Users className="size-3.5 shrink-0" aria-hidden="true" />
            {studentCount === undefined ? <Skeleton className="h-3 w-7 bg-white/25" /> : toPersianDigits(String(studentCount))} هنرجو
          </span>
          <span className="meta-glass">
            <CalendarPlus className="size-3.5 shrink-0" aria-hidden="true" />
            ثبت {toJalaliDate(club.createdAt)}
          </span>
        </>
      }
    />
  );
}
