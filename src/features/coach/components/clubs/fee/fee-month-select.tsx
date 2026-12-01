"use client";

import { CalendarDays, CalendarRange } from "lucide-react";
import { AuthSelect } from "@/components/shared/auth-select";
import { currentFeeMonth, type FeeMonth, feeMonthIndex } from "@/features/coach/lib/fee-api";
import { toPersianDigits } from "@/lib/digits";
import { JALALI_MONTHS } from "@/lib/jalali";

// shortcut: the year window starts at 1400; widen it when an older ledger needs review.
const FIRST_YEAR = 1400;

export function FeeMonthSelect({
  value,
  onChange,
  minMonth,
  maxMonth,
  disabledMonths,
}: {
  value: FeeMonth;
  onChange: (month: FeeMonth) => void;
  // Earliest selectable month: years before it disappear and earlier months of its year are hidden.
  minMonth?: FeeMonth;
  // Latest selectable month, for a membership whose window closed on exit.
  maxMonth?: FeeMonth;
  // Months the student has fully settled; rendered as unselectable with a label.
  disabledMonths?: FeeMonth[];
}) {
  const lastYear = Math.min(currentFeeMonth().year + 1, maxMonth?.year ?? Number.POSITIVE_INFINITY);
  const firstYear = Math.max(FIRST_YEAR, minMonth?.year ?? FIRST_YEAR);
  const years = Array.from({ length: Math.max(lastYear - firstYear + 1, 0) }, (_, index) => String(firstYear + index));

  const months = JALALI_MONTHS.map((label, index) => {
    const month = index + 1;
    const valueMonth = { year: Number(value.year), month };
    if (minMonth && feeMonthIndex(valueMonth) < feeMonthIndex(minMonth)) return null;
    if (maxMonth && feeMonthIndex(valueMonth) > feeMonthIndex(maxMonth)) return null;
    if (disabledMonths?.some((settled) => settled.year === value.year && settled.month === month)) {
      return { value: String(month), label: `${label} (تسویه شده)`, disabled: true };
    }
    return { value: String(month), label, disabled: false };
  }).filter((option) => option !== null);

  return (
    <div className="grid grid-cols-2 gap-2">
      <AuthSelect
        icon={CalendarDays}
        placeholder="ماه"
        value={String(value.month)}
        onValueChange={(month) => {
          if (month !== null) onChange({ ...value, month: Number(month) });
        }}
        options={months}
        placeholderAsOption={false}
      />
      <AuthSelect
        icon={CalendarRange}
        placeholder="سال"
        value={String(value.year)}
        onValueChange={(year) => {
          if (year === null) return;
          const nextYear = Number(year);
          // Switching years must not leave a month outside the selected window.
          const month = Math.min(
            Math.max(value.month, minMonth && nextYear === minMonth.year ? minMonth.month : 1),
            maxMonth && nextYear === maxMonth.year ? maxMonth.month : 12,
          );
          onChange({ year: nextYear, month });
        }}
        options={years.map((year) => ({ value: year, label: toPersianDigits(year) }))}
        placeholderAsOption={false}
      />
    </div>
  );
}
