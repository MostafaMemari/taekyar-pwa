"use client";

import { CalendarDays, ChevronDown } from "lucide-react";
import { useState } from "react";
import { SheetActions } from "@/components/shared/sheet-actions";
import { WheelColumn } from "@/components/shared/wheel-column";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { toLatinDigits, toPersianDigits } from "@/lib/digits";
import { JALALI_MONTHS } from "@/lib/jalali";
import { cn } from "@/lib/utils";

type MonthParts = { year: number; month: number };

type MonthPickerProps = {
  id?: string;
  title: string;
  /** Latin YYYY/MM, or an empty string when no month is picked. */
  value: string;
  onChange: (value: string) => void;
  /** Month the wheels land on when value is empty; today's month when omitted. */
  defaultValue?: string;
  fromYear?: number;
  toYear?: number;
  /** Latin YYYY/MM — the earliest selectable month. */
  from?: string;
  /** Latin YYYY/MM — the latest selectable month. */
  to?: string;
  placeholder?: string;
  /** Renders the wheels inline so a parent sheet can swap views instead of stacking a second sheet. */
  embedded?: boolean;
  onDone?: () => void;
  onCancel?: () => void;
  /** Parent sheets swap their own view; the trigger never opens the nested sheet. */
  onOpenRequest?: () => void;
};

function parseMonth(value: string): MonthParts | null {
  const match = toLatinDigits(value).match(/^(\d{4})\/(\d{1,2})$/);
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  if (month < 1 || month > 12) return null;
  return { year, month };
}

function formatMonth({ year, month }: MonthParts) {
  return `${year}/${String(month).padStart(2, "0")}`;
}

function monthLabel({ year, month }: MonthParts) {
  return `${JALALI_MONTHS[month - 1]} ${toPersianDigits(String(year))}`;
}

function todayMonth(): MonthParts {
  try {
    const parts = new Intl.DateTimeFormat("en-US-u-ca-persian", { year: "numeric", month: "numeric" }).formatToParts(new Date());
    const read = (type: string) => Number(parts.find((part) => part.type === type)?.value);
    const year = read("year");
    const month = read("month");

    if (year && month >= 1 && month <= 12) return { year, month };
  } catch {
    // Fall through to a stable default when the Persian calendar is unavailable.
  }

  return { year: 1400, month: 1 };
}

function MonthWheels({
  draft,
  yearMin,
  yearMax,
  monthMin,
  monthMax,
  onYearChange,
  onMonthChange,
  scrollKey,
}: {
  draft: MonthParts;
  yearMin: number;
  yearMax: number;
  monthMin: number;
  monthMax: number;
  onYearChange: (year: number) => void;
  onMonthChange: (month: number) => void;
  scrollKey: string | boolean;
}) {
  return (
    <div className="rounded-(--ui-card-radius) bg-muted/60 px-3 pt-3 pb-2">
      <div className="grid grid-cols-2 gap-2 text-center text-[12px] font-semibold text-ink-subtle">
        <span>ماه</span>
        <span>سال</span>
      </div>

      <div className="relative mt-1">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-1/2 z-0 h-11 -translate-y-1/2 rounded-[var(--ui-control-radius)] border border-primary/30 bg-(--ui-control-bg) shadow-(--ui-control-shadow)"
        />

        <div className="relative z-10 grid grid-cols-2 gap-2">
          <WheelColumn
            className="min-w-0"
            ariaLabel="ماه"
            min={monthMin}
            max={monthMax}
            value={draft.month}
            onChange={onMonthChange}
            formatValue={(month) => JALALI_MONTHS[month - 1]}
            scrollKey={`${scrollKey}-${monthMin}-${monthMax}`}
            showBand={false}
          />

          <WheelColumn
            className="min-w-0"
            ariaLabel="سال"
            min={yearMin}
            max={yearMax}
            value={draft.year}
            onChange={onYearChange}
            scrollKey={`${scrollKey}-${yearMin}-${yearMax}`}
            showBand={false}
          />
        </div>
      </div>
    </div>
  );
}

export function MonthPicker({
  id,
  title,
  value,
  onChange,
  defaultValue,
  fromYear = 1350,
  toYear,
  from,
  to,
  placeholder = "انتخاب ماه و سال",
  embedded,
  onDone,
  onCancel,
  onOpenRequest,
}: MonthPickerProps) {
  const [open, setOpen] = useState(false);

  const floor = parseMonth(from ?? "");
  const limit = parseMonth(to ?? "");
  const yearMin = floor ? Math.max(fromYear, floor.year) : fromYear;
  const yearMax = limit ? Math.min(toYear ?? limit.year, limit.year) : (toYear ?? todayMonth().year + 1);

  const capMonth = (year: number, month: number) => {
    let capped = Math.min(12, Math.max(1, month));
    if (floor && year === floor.year) capped = Math.max(capped, floor.month);
    if (limit && year === limit.year) capped = Math.min(capped, limit.month);
    return capped;
  };

  const initialDraft = (): MonthParts => {
    const initial = parseMonth(value) ?? parseMonth(defaultValue ?? "") ?? todayMonth();
    const year = Math.min(yearMax, Math.max(yearMin, initial.year));
    return { year, month: capMonth(year, initial.month) };
  };

  const [draft, setDraft] = useState<MonthParts>(initialDraft);

  const display = parseMonth(value);
  const monthMin = floor && draft.year === floor.year ? floor.month : 1;
  const monthMax = limit && draft.year === limit.year ? limit.month : 12;

  const setYear = (year: number) => {
    setDraft((current) => ({ year, month: capMonth(year, current.month) }));
  };

  const setMonth = (month: number) => {
    setDraft((current) => ({ ...current, month }));
  };

  const handleOpen = () => {
    setDraft(initialDraft());
    setOpen(true);
  };

  const confirm = () => {
    onChange(formatMonth(draft));
    setOpen(false);
  };

  const clear = () => {
    onChange("");
    setOpen(false);
  };

  if (embedded) {
    return (
      <>
        <p className="text-[12px] font-medium leading-5 text-ink-subtle">ماه و سال را با کشیدن ستون ها انتخاب کنید</p>
        <div className="mt-3">
          <MonthWheels
            draft={draft}
            yearMin={yearMin}
            yearMax={yearMax}
            monthMin={monthMin}
            monthMax={monthMax}
            onYearChange={setYear}
            onMonthChange={setMonth}
            scrollKey="embedded"
          />
        </div>

        <SheetActions
          className="mt-3"
          secondaryLabel="پاک کردن"
          secondaryDisabled={!value}
          onSecondary={() => {
            onChange("");
            onCancel?.();
          }}
        >
          <Button
            type="button"
            variant="brand"
            className="h-11 flex-[2] rounded-(--ui-control-radius) text-[12px] font-bold"
            onClick={() => {
              onChange(formatMonth(draft));
              onDone?.();
            }}
          >
            تایید
          </Button>
        </SheetActions>
      </>
    );
  }

  return (
    <>
      <Button
        id={id}
        type="button"
        variant="field"
        aria-haspopup={onOpenRequest ? undefined : "dialog"}
        aria-expanded={onOpenRequest ? undefined : open}
        className={cn("relative h-12 w-full rounded-(--ui-control-radius) px-11 text-sm font-semibold", display ? "text-ink" : "text-muted-foreground")}
        onClick={onOpenRequest ?? handleOpen}
      >
        <CalendarDays className="pointer-events-none absolute start-3.5 text-ink-subtle" aria-hidden="true" />
        <span className="truncate">{display ? monthLabel(display) : placeholder}</span>
        <ChevronDown className="pointer-events-none absolute end-3.5 text-ink-subtle" aria-hidden="true" />
      </Button>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          side="bottom"
          showCloseButton={false}
          className="mx-auto w-full max-w-md rounded-t-(--ui-sheet-radius) px-5 pt-2 pb-[max(18px,env(safe-area-inset-bottom))]"
        >
          <div className="mx-auto h-1 w-10 shrink-0 rounded-full bg-muted-foreground/25" aria-hidden="true" />

          <SheetHeader className="gap-1 p-0 text-center">
            <SheetTitle className="text-base font-extrabold text-ink">انتخاب {title}</SheetTitle>
            <SheetDescription className="text-[12px] font-medium leading-5 text-ink-subtle">
              ماه و سال را بالا یا پایین بکشید
            </SheetDescription>
          </SheetHeader>

          <div className="mt-3">
            <MonthWheels
              draft={draft}
              yearMin={yearMin}
              yearMax={yearMax}
              monthMin={monthMin}
              monthMax={monthMax}
              onYearChange={setYear}
              onMonthChange={setMonth}
              scrollKey={open}
            />
          </div>

          <SheetActions secondaryLabel="پاک کردن" secondaryDisabled={!value} onSecondary={clear}>
            <Button type="button" variant="brand" className="h-11 flex-[2] rounded-(--ui-control-radius) text-[12px] font-bold" onClick={confirm}>
              تایید
            </Button>
          </SheetActions>
        </SheetContent>
      </Sheet>
    </>
  );
}
