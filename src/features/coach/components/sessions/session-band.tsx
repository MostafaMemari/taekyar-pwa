import { CalendarDays, Clock } from "lucide-react";
import type { ReactNode } from "react";
import { DetailBand } from "@/features/coach/components/detail-band";
import { SessionTime } from "@/features/coach/components/sessions/session-time";
import { weekDayLabels } from "@/features/coach/lib/coach-data";
import type { WeekDay } from "@/features/coach/types";

export function SessionBand({
  name,
  clubName,
  weekDays,
  start,
  end,
  backHref,
  chip,
  meta,
  action,
  className,
}: {
  name: string;
  clubName: string;
  weekDays: WeekDay[];
  start: string;
  end: string;
  backHref: string;
  chip?: ReactNode;
  meta?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <DetailBand
      className={className}
      title={name}
      icon={CalendarDays}
      subtitle={clubName}
      backHref={backHref}
      chip={chip}
      action={action}
      meta={
        meta ?? (
          <>
            <span className="meta-glass">
              <CalendarDays className="size-3.5 shrink-0" aria-hidden="true" />
              {weekDayLabels(weekDays).join(" و ")}
            </span>
            <span className="meta-glass">
              <Clock className="size-3.5 shrink-0" aria-hidden="true" />
              <SessionTime start={start} end={end} />
            </span>
          </>
        )
      }
    />
  );
}
