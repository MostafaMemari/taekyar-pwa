"use client";

import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "@/components/ding-toaster";
import { AuthField } from "@/components/shared/auth-field";
import { AuthFormError } from "@/components/shared/auth-form-error";
import { AuthInput } from "@/components/shared/auth-input";
import { AuthSelect } from "@/components/shared/auth-select";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/features/coach/components/error-state";
import { SectionHeading } from "@/features/coach/components/section-heading";
import { useClubFee } from "@/features/coach/hooks/use-fee";
import { useSaveClubFee } from "@/features/coach/hooks/use-fee-mutations";
import { currentFeeMonth, feeMonthLabel, feeMonthOfValue, feeMonthOptions, feeRateState, nextFeeMonth } from "@/features/coach/lib/fee-api";
import { ApiError, apiErrorMessage } from "@/lib/api/client";
import { digitsOnly, formatMoney } from "@/lib/digits";
import { toJalaliDate } from "@/lib/jalali";

export function FeeSettingsCard({ clubId }: { clubId: string }) {
  const router = useRouter();
  const { data: fee, error, isLoading, mutate } = useClubFee(clubId);
  const save = useSaveClubFee();
  // Stays null until the coach types, so the stored amount shows through untouched.
  const [amount, setAmount] = useState<string | null>(null);
  // null keeps the API default: a first rate lands in the current month, later ones in the next.
  const [effectiveChoice, setEffectiveChoice] = useState<string | null>(null);
  const effective = feeMonthOfValue(effectiveChoice);

  const value = amount ?? (fee ? String(Math.trunc(Number(fee.monthlyAmount))) : "");
  const parsed = Number(value);
  const canSave = value !== "" && Number.isFinite(parsed) && parsed > 0;

  const submit = async () => {
    try {
      await save.trigger({ clubId, monthlyAmount: parsed, effective: effective ?? undefined });
      setAmount(null);
      toast.success(
        effective
          ? `نرخ جدید از ${feeMonthLabel(effective)} اعمال می شود`
          : fee && feeRateState(fee) === "stale"
            ? `نرخ جدید از ${feeMonthLabel(nextFeeMonth(currentFeeMonth()))} اعمال می شود`
            : "شهریه ذخیره شد",
      );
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
          <Skeleton className="h-12 w-full rounded-xl" />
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
                  className="h-12 shrink-0 rounded-xl px-4 text-[12px] font-extrabold"
                  disabled={!canSave || save.isMutating}
                  onClick={() => void submit()}
                >
                  {save.isMutating ? <Loader2 data-icon="inline-start" className="animate-spin" aria-hidden="true" /> : null}
                  {fee ? "ذخیره" : "ثبت"}
                </Button>
              </div>
            </AuthField>
            <AuthField label="شروع اعتبار این نرخ از" hint="ماه های قبل از این نرخ، با نرخ معتبر خودشان محاسبه می شوند">
              <AuthSelect
                value={effectiveChoice}
                onValueChange={setEffectiveChoice}
                placeholder={fee ? `ماه بعد (${feeMonthLabel(nextFeeMonth(currentFeeMonth()))})` : "ماه جاری (پیش فرض)"}
                options={feeMonthOptions(12)}
                itemGap
              />
            </AuthField>
            {fee ? null : (
              <p className="text-[12px] font-semibold leading-5 text-ink-subtle">
                شهریه برای این باشگاه تعیین نشده است · اولین نرخ از همین ماه اعمال می شود
              </p>
            )}
            {fee ? (
              <p className="text-[12px] font-semibold leading-5 text-ink-subtle">
                {feeRateState(fee) === "stale"
                  ? `تغییر نرخ از ${feeMonthLabel(nextFeeMonth(currentFeeMonth()))} اعمال می شود`
                  : feeRateState(fee) === "scheduled"
                    ? `نرخ جدید از ${toJalaliDate(fee.effectiveFrom)} اعمال می شود`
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
