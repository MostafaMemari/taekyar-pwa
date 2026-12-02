"use client";

import { AuthField } from "@/components/shared/auth-field";
import { MonthPicker } from "@/components/shared/month-picker";
import { currentFeeMonth, type FeeMonth, feeMonthIndex, feeMonthOfValue } from "@/features/coach/lib/fee-api";

function shiftMonth(month: FeeMonth, delta: number): FeeMonth {
  const index = month.year * 12 + (month.month - 1) + delta;
  return { year: Math.floor(index / 12), month: (index % 12) + 1 };
}

function toPickerValue(month: FeeMonth): string {
  return `${month.year}/${String(month.month).padStart(2, "0")}`;
}

// The shared month picker for «شروع محاسبه شهریه» and «شروع اعتبار نرخ»: past months only,
// the current month is the untouched default and rides the request explicitly.
export function BillingMonthSelect({
  value,
  onValueChange,
  label = "شروع محاسبه شهریه از",
  hint,
  defaultMonth,
  monthsBack = 24,
  className,
  embedded,
  onDone,
  onCancel,
  onOpenRequest,
}: {
  value: string | null;
  onValueChange: (value: string | null) => void;
  label?: string;
  hint?: string;
  // Month the wheels land on when nothing is picked; today's month when omitted.
  defaultMonth?: FeeMonth;
  monthsBack?: number;
  className?: string;
  embedded?: boolean;
  onDone?: () => void;
  onCancel?: () => void;
  onOpenRequest?: () => void;
}) {
  const now = currentFeeMonth();
  const picked = feeMonthOfValue(value);
  const fallback = defaultMonth ?? now;
  const earliest = shiftMonth(now, -monthsBack);
  const firstMonth = picked && feeMonthIndex(picked) < feeMonthIndex(earliest) ? picked : earliest;
  const lastMonth = picked && feeMonthIndex(picked) > feeMonthIndex(fallback) ? picked : fallback;

  return (
    <AuthField label={label} hint={hint} className={className}>
      <MonthPicker
        title="ماه و سال"
        value={picked ? toPickerValue(picked) : ""}
        onChange={(next) => {
          const month = feeMonthOfValue(next.replace("/", "-"));
          onValueChange(month ? `${month.year}-${month.month}` : null);
        }}
        defaultValue={toPickerValue(fallback)}
        from={toPickerValue(firstMonth)}
        to={toPickerValue(lastMonth)}
        embedded={embedded}
        onDone={onDone}
        onCancel={onCancel}
        onOpenRequest={onOpenRequest}
      />
    </AuthField>
  );
}
