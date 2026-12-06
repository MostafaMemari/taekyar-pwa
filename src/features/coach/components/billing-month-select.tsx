"use client";

import { useEffect } from "react";
import { AuthField } from "@/components/shared/auth-field";
import { MonthPicker } from "@/components/shared/month-picker";
import { Skeleton } from "@/components/ui/skeleton";
import {
  clampFeeMonth,
  currentFeeMonth,
  type FeeMonth,
  feeMonthIndex,
  feeMonthOfValue,
  feeRateFloorMonth,
} from "@/features/coach/lib/fee-api";

function toPickerValue(month: FeeMonth): string {
  return `${month.year}/${String(month.month).padStart(2, "0")}`;
}

// The shared month picker for «شروع محاسبه شهریه» and «شروع اعتبار نرخ»: never past the current month,
// and never before the window the caller allows. A null minMonth means the window does not exist yet
// (no club rate), so no month is offered and the caller cannot invent a start date.
export function BillingMonthSelect({
  value,
  onValueChange,
  label = "شروع محاسبه شهریه از",
  hint,
  minMonth,
  maxMonth,
  loading,
  noRateHint = "برای این باشگاه هنوز شهریه‌ای تعیین نشده است · ابتدا شهریه باشگاه را ثبت کنید",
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
  /** Earliest selectable month; null when no month is valid at all. Defaults to Farvardin of last year. */
  minMonth?: FeeMonth | null;
  /** Latest selectable month; the current month when omitted. */
  maxMonth?: FeeMonth;
  loading?: boolean;
  noRateHint?: string;
  className?: string;
  embedded?: boolean;
  onDone?: () => void;
  onCancel?: () => void;
  onOpenRequest?: () => void;
}) {
  const now = currentFeeMonth();
  const max = maxMonth ?? now;
  const min = minMonth === null ? null : (minMonth ?? feeRateFloorMonth(now));
  const picked = feeMonthOfValue(value);

  // A stored or previously picked month outside the current window must not survive silently.
  useEffect(() => {
    if (!picked || !min) return;
    const clamped = clampFeeMonth(picked, min, max);
    if (feeMonthIndex(clamped) !== feeMonthIndex(picked)) onValueChange(`${clamped.year}-${clamped.month}`);
  }, [picked, min, max, onValueChange]);

  if (loading) {
    return (
      <AuthField label={label} hint={hint} className={className}>
        <Skeleton className="h-12 w-full rounded-[var(--ui-control-radius)]" />
      </AuthField>
    );
  }

  if (!min) {
    return (
      <AuthField label={label} className={className}>
        <p className="rounded-[var(--ui-control-radius)] bg-muted/60 p-3 text-[12px] font-semibold leading-5 text-ink-subtle">
          {noRateHint}
        </p>
      </AuthField>
    );
  }

  const fallback = clampFeeMonth(max, min, max);
  const bounded = picked ? clampFeeMonth(picked, min, max) : null;

  return (
    <AuthField label={label} hint={hint} className={className}>
      <MonthPicker
        title="ماه و سال"
        value={bounded ? toPickerValue(bounded) : ""}
        onChange={(next) => {
          const month = feeMonthOfValue(next.replace("/", "-"));
          onValueChange(month ? `${month.year}-${month.month}` : null);
        }}
        defaultValue={toPickerValue(fallback)}
        from={toPickerValue(min)}
        to={toPickerValue(max)}
        embedded={embedded}
        onDone={onDone}
        onCancel={onCancel}
        onOpenRequest={onOpenRequest}
      />
    </AuthField>
  );
}
