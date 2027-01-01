import { CalendarDays, Clock, Landmark } from "lucide-react";
import type { ReactNode } from "react";
import { CoachBand } from "@/features/coach/components/coach-band";
import { CoachBandBar } from "@/features/coach/components/coach-band-bar";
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
  action,
  className,
}: {
  name: string;
  clubName: string;
  weekDays: WeekDay[];
  start: string;
  end: string;
  backHref: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <CoachBand className={className}>
      <CoachBandBar backHref={backHref} title={name} action={action} />

      <div className="mt-3 flex flex-wrap gap-1.5">
        <span className="meta-glass max-w-full">
          <Landmark className="size-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">{clubName}</span>
        </span>
        <span className="meta-glass max-w-full">
          <CalendarDays className="size-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">{weekDayLabels(weekDays).join(" · ")}</span>
        </span>
        <span className="meta-glass">
          <Clock className="size-3.5 shrink-0" aria-hidden="true" />
          <SessionTime start={start} end={end} />
        </span>
      </div>
    </CoachBand>
  );
}
