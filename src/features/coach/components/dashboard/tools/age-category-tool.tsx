"use client";

import { useState } from "react";
import { AuthField } from "@/components/shared/auth-field";
import { DatePicker } from "@/components/shared/date-picker";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/features/coach/components/error-state";
import { useAgeCategories } from "@/features/coach/hooks/use-age-categories";
import { AGE_CATEGORY_LABELS, ageCategoryOf } from "@/features/coach/lib/students-options";
import { apiErrorMessage } from "@/lib/api/client";
import { toPersianDigits } from "@/lib/digits";
import { toGregorianDate, toJalaliDate } from "@/lib/jalali";

export function AgeCategoryTool() {
  const { data: categories, isLoading, error, mutate } = useAgeCategories();
  const [birthDate, setBirthDate] = useState("");

  const isoBirth = birthDate ? toGregorianDate(birthDate) : null;
  const match = isoBirth && categories ? ageCategoryOf(isoBirth, categories) : null;

  return (
    <div className="flex flex-col gap-3 px-4 py-3">
      {isLoading && !categories ? (
        <div className="flex flex-col gap-2" aria-hidden="true">
          <Skeleton className="h-5.5 w-32" />
          <Skeleton className="h-12 w-full rounded-(--ui-control-radius)" />
        </div>
      ) : error ? (
        <ErrorState title="خواندن رده های سنی انجام نشد" message={apiErrorMessage(error)} onRetry={() => void mutate()} />
      ) : (
        <>
          <AuthField label="تاریخ تولد هنرجو">
            <DatePicker value={birthDate} onChange={setBirthDate} fromYear={1345} toYear={1405} title="تاریخ تولد" />
          </AuthField>

          {match ? (
            <p className="flex items-center justify-between gap-2 rounded-[var(--ui-control-radius)] bg-muted/60 px-3 py-2.5 type-caption text-ink-subtle">
              رده سنی
              <b className="type-body-strong text-ink">{AGE_CATEGORY_LABELS[match]}</b>
            </p>
          ) : isoBirth ? (
            <p className="rounded-[var(--ui-control-radius)] bg-muted/60 px-3 py-2.5 text-center type-caption text-ink-subtle">
              متولد {toPersianDigits(toJalaliDate(isoBirth))} در رده های فعلی قرار نمی گیرد
            </p>
          ) : null}
        </>
      )}
    </div>
  );
}
