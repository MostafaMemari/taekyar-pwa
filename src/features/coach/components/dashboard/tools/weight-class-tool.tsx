"use client";

import { CalendarRange, Loader2 } from "lucide-react";
import { type FormEvent, useState } from "react";
import { AuthField } from "@/components/shared/auth-field";
import { AuthInput } from "@/components/shared/auth-input";
import { AuthSelect } from "@/components/shared/auth-select";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { ErrorState } from "@/features/coach/components/error-state";
import { useAgeCategories } from "@/features/coach/hooks/use-age-categories";
import { AGE_CATEGORY_LABELS, type AgeCategoryName } from "@/features/coach/lib/students-options";
import { calculateWeightClass, type WeightClassCalculation } from "@/features/coach/lib/weight-api";
import { apiErrorMessage } from "@/lib/api/client";
import { decimalOnly, toPersianDigits } from "@/lib/digits";

export function WeightClassTool() {
  const { data: categories, isLoading, error, mutate } = useAgeCategories();
  const [ageCategoryId, setAgeCategoryId] = useState<string | null>(null);
  const [gender, setGender] = useState<"MALE" | "FEMALE">("MALE");
  const [weight, setWeight] = useState("");
  const [result, setResult] = useState<WeightClassCalculation | null>(null);
  const [miss, setMiss] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const categoryOptions = (categories ?? []).map((category) => ({
    value: category.id,
    label: AGE_CATEGORY_LABELS[category.name as AgeCategoryName],
  }));

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!ageCategoryId) {
      setFormError("رده سنی را انتخاب کنید");
      return;
    }
    const weightKg = Number(weight);
    if (!weight || Number.isNaN(weightKg) || weightKg <= 0) {
      setFormError("وزن را با عدد بزرگتر از صفر وارد کنید");
      return;
    }

    setFormError(null);
    setPending(true);
    try {
      setResult(await calculateWeightClass({ ageCategoryId, gender, weightKg }));
      setMiss(null);
    } catch (requestError) {
      setResult(null);
      setMiss(apiErrorMessage(requestError));
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex flex-col gap-3 px-4 py-3">
      {isLoading && !categories ? (
        <Skeleton className="h-12 w-full rounded-xl" />
      ) : error ? (
        <ErrorState title="خواندن رده های سنی انجام نشد" message={apiErrorMessage(error)} onRetry={() => void mutate()} />
      ) : (
        <form noValidate onSubmit={submit} className="flex flex-col gap-3">
          <AuthField label="رده سنی" error={formError !== null && !ageCategoryId ? formError : undefined}>
            <AuthSelect
              value={ageCategoryId}
              onValueChange={setAgeCategoryId}
              placeholder="انتخاب رده سنی"
              options={categoryOptions}
              icon={CalendarRange}
            />
          </AuthField>

          <AuthField label="جنسیت">
            <ToggleGroup
              aria-label="جنسیت"
              variant="segmented"
              spacing={1}
              className="w-full rounded-full bg-muted p-1"
              value={[gender]}
              onValueChange={(next) => {
                const selected = next[0];
                if (selected) setGender(selected as "MALE" | "FEMALE");
              }}
            >
              <ToggleGroupItem
                value="MALE"
                className="h-9 flex-1 rounded-full text-[12px] font-bold aria-pressed:bg-background aria-pressed:text-accent-ink"
              >
                آقا
              </ToggleGroupItem>
              <ToggleGroupItem
                value="FEMALE"
                className="h-9 flex-1 rounded-full text-[12px] font-bold aria-pressed:bg-background aria-pressed:text-accent-ink"
              >
                خانم
              </ToggleGroupItem>
            </ToggleGroup>
          </AuthField>

          <AuthField label="وزن (کیلوگرم)" error={formError !== null && ageCategoryId ? formError : undefined}>
            <AuthInput
              dir="ltr"
              inputMode="decimal"
              maxLength={7}
              placeholder="۴۵٫۵"
              value={toPersianDigits(weight)}
              onChange={(event) => setWeight(decimalOnly(event.target.value, 3, 2))}
            />
          </AuthField>

          <Button type="submit" className="h-11 w-full rounded-xl text-[12px] font-bold" disabled={pending}>
            {pending ? <Loader2 data-icon="inline-start" className="animate-spin" aria-hidden="true" /> : null}
            محاسبه
          </Button>

          {result ? (
            <div className="rounded-xl bg-muted/60 p-3">
              <p className="text-center text-[15px] font-extrabold text-ink">{toPersianDigits(result.weightClass.label)}</p>
              <p className="mt-1 text-center text-[12px] font-medium text-ink-subtle tabular-nums">
                {result.weightClass.maxWeightKg === null
                  ? `${toPersianDigits(String(result.weightClass.minWeightKg))} کیلوگرم به بالا`
                  : `${toPersianDigits(String(result.weightClass.minWeightKg))} تا ${toPersianDigits(String(result.effectiveMaxWeightKg ?? result.weightClass.maxWeightKg))} کیلوگرم`}
              </p>
            </div>
          ) : miss ? (
            <p className="rounded-xl bg-danger-soft/60 px-3 py-2.5 text-center text-[12px] font-semibold text-danger">{miss}</p>
          ) : null}
        </form>
      )}
    </div>
  );
}
