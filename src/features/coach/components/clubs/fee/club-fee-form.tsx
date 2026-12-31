"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { toast } from "@/components/ding-toaster";
import { AuthField } from "@/components/shared/auth-field";
import { AuthFormError } from "@/components/shared/auth-form-error";
import { AuthInput } from "@/components/shared/auth-input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { BillingMonthSelect } from "@/features/coach/components/billing-month-select";
import { ErrorState } from "@/features/coach/components/error-state";
import { InfoNotice } from "@/features/coach/components/info-notice";
import { useClubFee } from "@/features/coach/hooks/use-fee";
import { useSaveClubFee } from "@/features/coach/hooks/use-fee-mutations";
import { currentFeeMonth, feeMonthLabel, feeMonthOfValue, feeRateFloorMonth, feeRateState } from "@/features/coach/lib/fee-api";
import { ApiError, apiErrorMessage } from "@/lib/api/client";
import { digitsOnly, formatMoney } from "@/lib/digits";
import { toJalaliDate } from "@/lib/jalali";

export function ClubFeeForm({
  clubId,
  submitLabel,
  monthOpen = false,
  onMonthOpenChange,
}: {
  clubId: string;
  submitLabel?: string;
  monthOpen?: boolean;
  onMonthOpenChange?: (open: boolean) => void;
}) {
  const router = useRouter();
  const { data: fee, error, mutate } = useClubFee(clubId);
  const save = useSaveClubFee();
  const [amount, setAmount] = useState<string | null>(null);
  const [effectiveChoice, setEffectiveChoice] = useState<string | null>(null);
  const effective = feeMonthOfValue(effectiveChoice);
  const current = currentFeeMonth();
  const minMonth = feeRateFloorMonth(current);

  const value = amount ?? (fee ? String(Math.trunc(Number(fee.monthlyAmount))) : "");
  const parsed = Number(value);
  const canSave = value !== "" && Number.isFinite(parsed) && parsed > 0;

  const submit = async () => {
    if (!canSave || save.isMutating) return;
    try {
      await save.trigger({ clubId, monthlyAmount: parsed, effective: effective ?? undefined });
      setAmount(null);
      if (fee) {
        toast.success(effective ? `نرخ جدید از ${feeMonthLabel(effective)} اعمال می شود` : "شهریه ذخیره شد");
      } else {
        toast.success(effective ? `شهریه باشگاه از ${feeMonthLabel(effective)} ثبت شد` : "شهریه باشگاه ثبت شد");
      }
    } catch (requestError) {
      if (requestError instanceof ApiError && requestError.status === 401) router.replace("/login");
      else toast.error(apiErrorMessage(requestError));
    }
  };

  if (fee === undefined) {
    if (error) {
      return <ErrorState title="خواندن شهریه انجام نشد" message={apiErrorMessage(error)} onRetry={() => void mutate()} />;
    }
    return (
      <div className="flex flex-col gap-3" aria-hidden="true">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-3.5 w-28" />
          <Skeleton className="h-12 w-full rounded-[var(--ui-control-radius)]" />
        </div>
        <div className="flex flex-col gap-2">
          <Skeleton className="h-3.5 w-32" />
          <Skeleton className="h-12 w-full rounded-[var(--ui-control-radius)]" />
        </div>
        <Skeleton className="h-11 w-full rounded-(--ui-control-radius)" />
        <Skeleton className="h-12 w-full rounded-(--ui-control-radius)" />
        <Skeleton className="h-11 w-full rounded-(--ui-control-radius)" />
      </div>
    );
  }

  if (monthOpen) {
    return (
      <div className="animate-in fade-in slide-in-from-bottom-2 duration-200 ease-out">
        <BillingMonthSelect
          embedded
          value={effectiveChoice}
          onValueChange={setEffectiveChoice}
          label="شروع اعتبار این نرخ از"
          minMonth={minMonth}
          maxMonth={current}
          onDone={() => onMonthOpenChange?.(false)}
          onCancel={() => onMonthOpenChange?.(false)}
        />
      </div>
    );
  }

  return (
    <form
      noValidate
      className="flex flex-col gap-3"
      onSubmit={(event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        void submit();
      }}
    >
      <AuthField label="مبلغ شهریه ماهانه (تومان)" htmlFor="clubFeeAmount">
        <AuthInput
          id="clubFeeAmount"
          inputMode="numeric"
          dir="ltr"
          maxLength={15}
          value={value === "" ? "" : formatMoney(value)}
          onChange={(event) => setAmount(digitsOnly(event.target.value, 12))}
        />
      </AuthField>
      <BillingMonthSelect
        value={effectiveChoice}
        onValueChange={setEffectiveChoice}
        label="شروع اعتبار این نرخ از"
        hint="ماه های قبل از این نرخ، با نرخ معتبر خودشان محاسبه می شوند"
        minMonth={minMonth}
        maxMonth={current}
        onDone={() => onMonthOpenChange?.(false)}
        onCancel={() => onMonthOpenChange?.(false)}
        onOpenRequest={onMonthOpenChange ? () => onMonthOpenChange(true) : undefined}
      />
      {fee ? (
        <InfoNotice>
          {feeRateState(fee) === "scheduled"
            ? `نرخ جدید از ${toJalaliDate(fee.effectiveFrom)} اعمال می شود`
            : feeRateState(fee) === "stale"
              ? "برای ماه جاری نرخی ثبت نشده است · نرخ جدید از ماه جاری اعمال می شود"
              : `نرخ فعلی از ${toJalaliDate(fee.effectiveFrom)} فعال است`}
        </InfoNotice>
      ) : (
        <InfoNotice>شهریه برای این باشگاه تعیین نشده است · اولین نرخ از همین ماه اعمال می شود</InfoNotice>
      )}
      <AuthFormError message={save.error ? apiErrorMessage(save.error) : ""} />
      <Button
        type="submit"
        variant="brand"
        className="h-11 w-full rounded-(--ui-control-radius) type-caption font-bold"
        disabled={!canSave}
        loading={save.isMutating}
      >
        {save.isMutating ? (fee ? "در حال ذخیره..." : "در حال ثبت...") : (submitLabel ?? (fee ? "ذخیره" : "ثبت"))}
      </Button>
    </form>
  );
}
