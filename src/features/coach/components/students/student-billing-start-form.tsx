"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "@/components/ding-toaster";
import { AuthFormError } from "@/components/shared/auth-form-error";
import { SheetActions } from "@/components/shared/sheet-actions";
import { Button } from "@/components/ui/button";
import { BillingMonthSelect } from "@/features/coach/components/billing-month-select";
import { useSetClubBillingStart } from "@/features/coach/hooks/use-club-mutations";
import { useClubFeeRates } from "@/features/coach/hooks/use-fee";
import { clubBillingWindow, currentFeeMonth, feeMonthOfDate, feeMonthOfValue } from "@/features/coach/lib/fee-api";
import type { FeeMonth } from "@/features/coach/types";
import { ApiError, apiErrorMessage } from "@/lib/api/client";

export function StudentBillingStartForm({
  studentId,
  clubId,
  billingStart,
  maxMonth,
  monthOpen,
  onMonthOpenChange,
  onDone,
  onCancel,
}: {
  studentId: string;
  clubId: string;
  billingStart: string | null;
  maxMonth?: FeeMonth;
  monthOpen: boolean;
  onMonthOpenChange: (open: boolean) => void;
  onDone: () => void;
  onCancel: () => void;
}) {
  const router = useRouter();
  const { data: rates } = useClubFeeRates(clubId);
  const rateWindow = rates ? clubBillingWindow(rates) : null;
  const initial = billingStart ? feeMonthOfDate(billingStart) : currentFeeMonth();
  const [billingChoice, setBillingChoice] = useState<string | null>(initial ? `${initial.year}-${initial.month}` : null);
  const save = useSetClubBillingStart();

  const submit = async () => {
    const billing = feeMonthOfValue(billingChoice);
    if (!billing) return;
    try {
      await save.trigger({ clubId, studentId, billing });
      toast.success("ماه شروع محاسبه شهریه ثبت شد");
      onDone();
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) router.replace("/login");
    }
  };

  if (monthOpen) {
    return (
      <div key="billing-month" className="animate-in fade-in slide-in-from-bottom-2 duration-200 ease-out">
        <BillingMonthSelect
          embedded
          value={billingChoice}
          onValueChange={setBillingChoice}
          minMonth={rateWindow?.min ?? null}
          feeClubId={clubId}
          maxMonth={maxMonth}
          loading={rates === undefined}
          onDone={() => onMonthOpenChange(false)}
          onCancel={() => onMonthOpenChange(false)}
        />
      </div>
    );
  }

  return (
    <div key="billing-form" className="mt-3 animate-in fade-in slide-in-from-bottom-2 duration-200 ease-out">
      <BillingMonthSelect
        value={billingChoice}
        onValueChange={setBillingChoice}
        onOpenRequest={() => onMonthOpenChange(true)}
        minMonth={rateWindow?.min ?? null}
        feeClubId={clubId}
        maxMonth={maxMonth}
        loading={rates === undefined}
        hint={rateWindow ? "دوره های پرداخت نشده قبل از این ماه حذف می شوند؛ دوره های دارای پرداخت و سوابق مالی حفظ می شوند" : undefined}
      />
      <AuthFormError message={save.error ? apiErrorMessage(save.error) : ""} />
      <SheetActions onSecondary={onCancel} secondaryDisabled={save.isMutating}>
        <Button
          type="button"
          variant="brand"
          className="h-11 flex-[2] rounded-(--ui-control-radius) type-caption font-bold"
          disabled={!billingChoice || !rateWindow}
          loading={save.isMutating}
          onClick={() => void submit()}
        >
          {save.isMutating ? "در حال ذخیره..." : "ذخیره ماه شروع"}
        </Button>
      </SheetActions>
    </div>
  );
}
