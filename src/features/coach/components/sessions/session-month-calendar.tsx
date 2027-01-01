"use client";

import { jalaaliMonthLength, toJalaali } from "jalaali-js";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { type ReactNode, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { WEEK_DAY_META, WEEK_DAY_ORDER, weekDayOfDate } from "@/features/coach/lib/coach-data";
import type { WeekDay } from "@/features/coach/types";
import { toPersianDigits } from "@/lib/digits";
import { JALALI_MONTHS, toGregorianDate } from "@/lib/jalali";
import { cn } from "@/lib/utils";

type MonthView = { jy: number; jm: number };
const RECORDED = "حضور و غیاب ثبت شده";

function monthOfIso(isoDate: string): MonthView | null {
  const [gy, gm, gd] = isoDate.slice(0, 10).split("-").map(Number);
  if (!gy || !gm || !gd) return null;
  return toJalaali(gy, gm, gd);
}

function dayIso(view: MonthView, day: number): string | null {
  return toGregorianDate(`${view.jy}/${view.jm}/${day}`);
}

type SessionMonthCalendarProps = {
  weekDays: WeekDay[];
  value: string;
  capIso: string;
  onChange: (isoDate: string) => void;
  recorded?: readonly string[];
  actions?: ReactNode;
};

export function SessionMonthCalendar({ weekDays, value, capIso, onChange, recorded, actions }: SessionMonthCalendarProps) {
  const recordedSet = new Set(recorded ?? []);
  const [viewed, setViewed] = useState<MonthView | null>(() => monthOfIso(value) ?? monthOfIso(capIso));

  useEffect(() => {
    const target = monthOfIso(value) ?? monthOfIso(capIso);
    if (!target) return;
    setViewed((current) => (current && current.jy === target.jy && current.jm === target.jm ? current : target));
  }, [value, capIso]);

  if (!viewed) return null;

  const capMonth = monthOfIso(capIso);
  const monthLength = jalaaliMonthLength(viewed.jy, viewed.jm);
  const firstIso = dayIso(viewed, 1) ?? capIso;
  const offset = WEEK_DAY_ORDER.indexOf(weekDayOfDate(firstIso));
  const nextDisabled = capMonth !== null && viewed.jy === capMonth.jy && viewed.jm === capMonth.jm;

  const shiftMonth = (delta: number) => {
    setViewed((current) => {
      if (!current) return current;
      const { jy, jm } = current;
      return delta < 0
        ? { jy: jm === 1 ? jy - 1 : jy, jm: jm === 1 ? 12 : jm - 1 }
        : { jy: jm === 12 ? jy + 1 : jy, jm: jm === 12 ? 1 : jm + 1 };
    });
  };

  return (
    <div>
      <div className="mb-1.5 flex flex-wrap items-center justify-between gap-x-2 gap-y-2">
        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-7 rounded-(--ui-control-radius) tap-target"
            aria-label="ماه قبل"
            onClick={() => shiftMonth(-1)}
          >
            <ChevronRight aria-hidden="true" />
          </Button>
          <b className="type-body-strong text-ink tabular-nums">
            {JALALI_MONTHS[viewed.jm - 1]} {toPersianDigits(String(viewed.jy))}
          </b>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-7 rounded-(--ui-control-radius) tap-target"
            aria-label="ماه بعد"
            disabled={nextDisabled}
            onClick={() => shiftMonth(1)}
          >
            <ChevronLeft aria-hidden="true" />
          </Button>
        </div>
        {actions ? <div className="flex items-center gap-2">{actions}</div> : null}
      </div>

      <div className="grid grid-cols-7 gap-x-0.5 gap-y-1.5">
        {WEEK_DAY_ORDER.map((day) => (
          <span key={day} className="grid h-6 place-items-center type-micro whitespace-nowrap text-ink-subtle">
            {WEEK_DAY_META[day].label}
          </span>
        ))}

        {WEEK_DAY_ORDER.slice(0, offset).map((blank) => (
          <span key={blank} />
        ))}

        {Array.from({ length: monthLength }, (_, index) => {
          const day = index + 1;
          const iso = dayIso(viewed, day);
          const selected = iso === value;
          const today = iso === capIso;
          const selectable = iso !== null && weekDays.includes(weekDayOfDate(iso)) && iso <= capIso;

          if (!selectable) {
            const classDay = iso !== null && weekDays.includes(weekDayOfDate(iso));
            return (
              <span
                key={day}
                aria-disabled="true"
                className={cn(
                  "mx-auto grid size-8 place-items-center rounded-(--ui-control-radius) type-caption font-bold tabular-nums",
                  classDay ? "text-ink-muted" : "text-ink-faint",
                )}
              >
                {toPersianDigits(String(day))}
              </span>
            );
          }

          const date = `${WEEK_DAY_META[weekDayOfDate(iso)].label} ${toPersianDigits(`${day} ${JALALI_MONTHS[viewed.jm - 1]} ${viewed.jy}`)}`;
          // An unloaded list of recorded dates is not "not recorded", so the state waits for it.
          const label = recorded === undefined ? date : `${date}، ${recordedSet.has(iso) ? RECORDED : "حضور و غیاب ثبت نشده"}`;

          return (
            <Button
              bare
              key={day}
              type="button"
              aria-pressed={selected}
              aria-label={label}
              onClick={() => onChange(iso)}
              className={cn(
                "relative mx-auto grid size-8 place-items-center rounded-(--ui-control-radius) type-caption font-bold tabular-nums transition-colors tap-target",
                selected
                  ? "[background-image:var(--ui-brand-bg)] text-(--ui-brand-ink)"
                  : today
                    ? "text-accent-ink ring-1 ring-inset ring-brand-300"
                    : "text-ink hover:bg-muted",
              )}
            >
              {toPersianDigits(String(day))}
              {recordedSet.has(iso) ? (
                <span className="absolute bottom-0.5 left-1/2 size-1 -translate-x-1/2 rounded-full bg-current" aria-hidden="true" />
              ) : null}
            </Button>
          );
        })}
      </div>

      {recorded && recorded.length > 0 ? (
        <p className="mt-1.5 flex items-center justify-center gap-1.5 type-micro text-ink-subtle">
          <span className="size-1.5 rounded-full bg-ink-body" aria-hidden="true" />
          {RECORDED}
        </p>
      ) : null}
    </div>
  );
}
