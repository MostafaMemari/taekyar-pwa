"use client";

import { Wallet } from "lucide-react";
import { useEffect, useState } from "react";
import { AuthField } from "@/components/shared/auth-field";
import { MonthPicker } from "@/components/shared/month-picker";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ClubFeeSheet } from "@/features/coach/components/clubs/fee/club-fee-sheet";
import { InfoNotice } from "@/features/coach/components/info-notice";
import { clampFeeMonth, currentFeeMonth, feeMonthIndex, feeMonthOfValue, feeRateFloorMonth } from "@/features/coach/lib/fee-api";
import type { FeeMonth } from "@/features/coach/types";

function toPickerValue(month: FeeMonth): string {
  return `${month.year}/${String(month.month).padStart(2, "0")}`;
}

export function BillingMonthSelect({
  value,
  onValueChange,
  label = "شروع محاسبه شهریه از",
  hint,
  minMonth,
  maxMonth,
  loading,
  noRateHint = "برای این باشگاه هنوز شهریه ای تعیین نشده است · ابتدا شهریه باشگاه را ثبت کنید",
  feeClubId,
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

  minMonth?: FeeMonth | null;

  maxMonth?: FeeMonth;
  loading?: boolean;
  noRateHint?: string;
  feeClubId?: string | null;
  className?: string;
  embedded?: boolean;
  onDone?: () => void;
  onCancel?: () => void;
  onOpenRequest?: () => void;
}) {
  const [feeSheetOpen, setFeeSheetOpen] = useState(false);
  const now = currentFeeMonth();
  const max = maxMonth ?? now;
  const min = minMonth === null ? null : (minMonth ?? feeRateFloorMonth(now));
  const picked = feeMonthOfValue(value);

  useEffect(() => {
    if (!picked || !min) return;
    const clamped = clampFeeMonth(picked, min, max);
    if (feeMonthIndex(clamped) !== feeMonthIndex(picked)) onValueChange(`${clamped.year}-${clamped.month}`);
  }, [picked, min, max, onValueChange]);

  const fallback = min ? clampFeeMonth(max, min, max) : max;
  const bounded = picked && min ? clampFeeMonth(picked, min, max) : null;

  return (
    <>
      {loading ? (
        <AuthField label={label} hint={hint} className={className}>
          <Skeleton className="h-12 w-full rounded-[var(--ui-control-radius)]" />
        </AuthField>
      ) : !min ? (
        <AuthField label={label} className={className}>
          <div className="flex flex-col gap-2">
            <InfoNotice>{noRateHint}</InfoNotice>
            {feeClubId ? (
              <Button
                type="button"
                variant="outline"
                className="h-10 w-full rounded-(--ui-control-radius) type-caption font-bold tap-target"
                onClick={() => setFeeSheetOpen(true)}
              >
                <Wallet data-icon="inline-start" aria-hidden="true" />
                ثبت شهریه باشگاه
              </Button>
            ) : null}
          </div>
        </AuthField>
      ) : (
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
      )}
      {feeClubId ? <ClubFeeSheet open={feeSheetOpen} onOpenChange={setFeeSheetOpen} clubId={feeClubId} /> : null}
    </>
  );
}
