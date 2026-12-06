import { CalendarDays } from "lucide-react";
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
  chip,
  meta,
  action,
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
}) {
  return (
    <CoachBand>
      <CoachBandBar
        backHref={backHref}
        chip={chip ? <span className="hero-chip band-control text-white">{chip}</span> : null}
        action={action}
      />

      <div className="mt-4 flex items-center gap-3.5">
        <span className="band-tile grid size-16 shrink-0 place-items-center">
          <CalendarDays className="size-7" aria-hidden="true" />
        </span>

        <div className="min-w-0 flex-1">
          <h1 className="page-title truncate">{name}</h1>
          <p className="mt-1 truncate text-[12px] font-semibold text-white/65">{clubName}</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {meta ?? (
              <>
                <span className="meta-glass">{weekDayLabels(weekDays).join(" و ")}</span>
                <span className="meta-glass">
                  <SessionTime start={start} end={end} />
                </span>
              </>
            )}
          </div>
        </div>
      </div>
    </CoachBand>
  );
}
