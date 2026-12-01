"use client";

import { CalendarDays } from "lucide-react";
import { AuthField } from "@/components/shared/auth-field";
import { AuthSelect } from "@/components/shared/auth-select";
import { feeMonthOptions } from "@/features/coach/lib/fee-api";

// The shared month picker for «شروع محاسبه شهریه» and «شروع اعتبار نرخ»: past months only,
// the current month is the untouched default and rides the request explicitly.
export function BillingMonthSelect({
  value,
  onValueChange,
  label = "شروع محاسبه شهریه از",
  hint,
  placeholder = "ماه جاری (پیش فرض)",
  monthsBack = 24,
  className,
}: {
  value: string | null;
  onValueChange: (value: string | null) => void;
  label?: string;
  hint?: string;
  placeholder?: string;
  monthsBack?: number;
  className?: string;
}) {
  return (
    <AuthField label={label} hint={hint} className={className}>
      <AuthSelect
        value={value}
        onValueChange={onValueChange}
        placeholder={placeholder}
        options={feeMonthOptions(monthsBack)}
        icon={CalendarDays}
        itemGap
      />
    </AuthField>
  );
}
