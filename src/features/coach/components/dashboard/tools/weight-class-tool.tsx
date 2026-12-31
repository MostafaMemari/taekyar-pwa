"use client";

import { CalendarRange } from "lucide-react";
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
import { calculateWeightClass } from "@/features/coach/lib/weight-api";
import type { WeightClassCalculation } from "@/features/coach/types";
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
        <div className="flex flex-col gap-2" aria-hidden="true">
          <Skeleton className="h-5.5 w-16" />
          <Skeleton className="h-12 w-full rounded-(--ui-control-radius)" />
        </div>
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
              className="w-full rounded-(--ui-tab-radius) bg-muted p-1"
              value={[gender]}
              onValueChange={(next) => {
                const selected = next[0];
                if (selected) setGender(selected as "MALE" | "FEMALE");
              }}
            >
              <ToggleGroupItem value="MALE" className="h-9 flex-1 rounded-(--ui-tab-radius) text-[length:var(--text-caption)] font-bold">
                آقا
              </ToggleGroupItem>
              <ToggleGroupItem value="FEMALE" className="h-9 flex-1 rounded-(--ui-tab-radius) text-[length:var(--text-caption)] font-bold">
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

          <Button type="submit" className="h-11 w-full rounded-(--ui-control-radius) type-caption font-bold" loading={pending}>
            {pending ? "در حال محاسبه..." : "محاسبه"}
          </Button>

          {result ? (
            <div className="rounded-[var(--ui-control-radius)] bg-muted/60 p-3">
              <p className="text-center type-heading text-ink">{toPersianDigits(result.weightClass.label)}</p>
              <p className="mt-1 text-center type-caption text-ink-subtle tabular-nums">
                {result.weightClass.maxWeightKg === null
                  ? `${toPersianDigits(String(result.weightClass.minWeightKg))} کیلوگرم به بالا`
                  : `${toPersianDigits(String(result.weightClass.minWeightKg))} تا ${toPersianDigits(String(result.effectiveMaxWeightKg ?? result.weightClass.maxWeightKg))} کیلوگرم`}
              </p>
            </div>
          ) : miss ? (
            <p className="rounded-(--ui-control-radius) bg-danger-soft/60 px-3 py-2.5 text-center type-caption font-bold text-danger">
              {miss}
            </p>
          ) : null}
        </form>
      )}
    </div>
  );
}
