"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "@/components/ding-toaster";
import { AuthField } from "@/components/shared/auth-field";
import { AuthFormError } from "@/components/shared/auth-form-error";
import { AuthInput } from "@/components/shared/auth-input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { BillingMonthSelect } from "@/features/coach/components/billing-month-select";
import { ErrorState } from "@/features/coach/components/error-state";
import { SectionHeading } from "@/features/coach/components/section-heading";
import { useClubFee } from "@/features/coach/hooks/use-fee";
import { useSaveClubFee } from "@/features/coach/hooks/use-fee-mutations";
import { currentFeeMonth, feeMonthLabel, feeMonthOfValue, feeRateFloorMonth, feeRateState } from "@/features/coach/lib/fee-api";
import { ApiError, apiErrorMessage } from "@/lib/api/client";
import { digitsOnly, formatMoney } from "@/lib/digits";
import { toJalaliDate } from "@/lib/jalali";

export function FeeSettingsCard({ clubId }: { clubId: string }) {
  const router = useRouter();
  const { data: fee, error, isLoading, mutate } = useClubFee(clubId);
  const save = useSaveClubFee();
  const [amount, setAmount] = useState<string | null>(null);
  const [effectiveChoice, setEffectiveChoice] = useState<string | null>(null);
  const effective = feeMonthOfValue(effectiveChoice);
  const current = currentFeeMonth();

  const value = amount ?? (fee ? String(Math.trunc(Number(fee.monthlyAmount))) : "");
  const parsed = Number(value);
  const canSave = value !== "" && Number.isFinite(parsed) && parsed > 0;

  const submit = async () => {
    try {
      await save.trigger({ clubId, monthlyAmount: parsed, effective: effective ?? undefined });
      setAmount(null);
      toast.success(effective ? `نرخ جدید از ${feeMonthLabel(effective)} اعمال می شود` : "شهریه ذخیره شد");
    } catch (requestError) {
      if (requestError instanceof ApiError && requestError.status === 401) router.replace("/login");
      else toast.error(apiErrorMessage(requestError));
    }
  };

  return (
    <section>
      <SectionHeading title="تنظیم شهریه" />
      <Card className="flex flex-col gap-3 p-4">
        {isLoading && !fee ? (
          <div className="flex flex-col gap-3" aria-hidden="true">
            <div className="flex flex-col gap-2">
              <Skeleton className="h-3.5 w-28" />
              <div className="flex items-center gap-2">
                <Skeleton className="h-12 min-w-0 flex-1 rounded-[var(--ui-control-radius)]" />
                <Skeleton className="h-12 w-14 shrink-0 rounded-[var(--ui-control-radius)]" />
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <Skeleton className="h-3.5 w-32" />
              <Skeleton className="h-11 w-full rounded-[var(--ui-control-radius)]" />
            </div>
          </div>
        ) : error ? (
          <ErrorState title="خواندن شهریه انجام نشد" message={apiErrorMessage(error)} onRetry={() => void mutate()} />
        ) : (
          <>
            <AuthField label="مبلغ شهریه ماهانه (تومان)" htmlFor="clubFeeAmount">
              <div className="flex items-center gap-2">
                <div className="min-w-0 flex-1">
                  <AuthInput
                    id="clubFeeAmount"
                    inputMode="numeric"
                    dir="ltr"
                    maxLength={15}
                    value={value === "" ? "" : formatMoney(value)}
                    onChange={(event) => setAmount(digitsOnly(event.target.value, 12))}
                  />
                </div>
                <Button
                  variant="brand"
                  className="h-12 shrink-0 rounded-(--ui-control-radius) px-4 type-caption font-bold"
                  disabled={!canSave}
                  loading={save.isMutating}
                  onClick={() => void submit()}
                >
                  {save.isMutating ? "در حال ذخیره..." : fee ? "ذخیره" : "ثبت"}
                </Button>
              </div>
            </AuthField>
            <BillingMonthSelect
              value={effectiveChoice}
              onValueChange={setEffectiveChoice}
              label="شروع اعتبار این نرخ از"
              hint="ماه های قبل از این نرخ، با نرخ معتبر خودشان محاسبه می شوند"
              minMonth={feeRateFloorMonth(current)}
              maxMonth={current}
            />
            {fee ? null : (
              <p className="type-body text-ink-subtle">شهریه برای این باشگاه تعیین نشده است · اولین نرخ از همین ماه اعمال می شود</p>
            )}
            {fee ? (
              <p className="type-body text-ink-subtle">
                {feeRateState(fee) === "scheduled"
                  ? `نرخ جدید از ${toJalaliDate(fee.effectiveFrom)} اعمال می شود`
                  : feeRateState(fee) === "stale"
                    ? "برای ماه جاری نرخی ثبت نشده است · نرخ جدید از ماه جاری اعمال می شود"
                    : `نرخ فعلی از ${toJalaliDate(fee.effectiveFrom)} فعال است`}
              </p>
            ) : null}
            <AuthFormError message={save.error ? apiErrorMessage(save.error) : ""} />
          </>
        )}
      </Card>
    </section>
  );
}
