"use client";

import { CalendarRange, ChevronLeft } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { AgeCategorySaveSheet } from "@/features/admin/components/age-category-save-sheet";
import { CoachBand } from "@/features/coach/components/coach-band";
import { CoachBandBar } from "@/features/coach/components/coach-band-bar";
import { CoachSheet } from "@/features/coach/components/coach-sheet";
import { CreateFab } from "@/features/coach/components/create-fab";
import { ErrorState } from "@/features/coach/components/error-state";
import { PAGE_ENTER } from "@/features/coach/components/page-enter";
import { RouteEmpty } from "@/features/coach/components/route-empty";
import { useAgeCategories } from "@/features/coach/hooks/use-age-categories";
import { AGE_CATEGORY_LABELS, type AgeCategoryName } from "@/features/coach/lib/students-options";
import type { AgeCategoryRecord } from "@/features/coach/types";
import { apiErrorMessage } from "@/lib/api/client";
import { toPersianDigits } from "@/lib/digits";
import { toJalaliDate } from "@/lib/jalali";
import { cn } from "@/lib/utils";
import { AdminRowSkeleton } from "./admin-row-skeleton";

export function AgeCategoriesScreen() {
  const { data: categories, error, isLoading, mutate } = useAgeCategories();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editing, setEditing] = useState<AgeCategoryRecord | null>(null);

  const openCreate = () => {
    setEditing(null);
    setSheetOpen(true);
  };

  const openEdit = (category: AgeCategoryRecord) => {
    setEditing(category);
    setSheetOpen(true);
  };

  return (
    <main>
      <CoachBand className={PAGE_ENTER}>
        <CoachBandBar
          title="رده های سنی"
          icon={CalendarRange}
          backHref="/admin"
          bell={false}
          chip={
            categories ? (
              <span className="shrink-0 band-control px-2.5 py-1 type-micro font-bold text-white tabular-nums">
                {toPersianDigits(String(categories.length))} رده
              </span>
            ) : null
          }
        />
      </CoachBand>

      <CoachSheet className={cn("flex flex-col gap-2.5 pb-44", PAGE_ENTER)}>
        {isLoading && !error ? (
          <div className="flex flex-col gap-2.5">
            {[0, 1, 2, 3, 4].map((row) => (
              <AdminRowSkeleton key={row} />
            ))}
          </div>
        ) : error ? (
          <ErrorState title="خواندن رده های سنی انجام نشد" message={apiErrorMessage(error)} onRetry={() => void mutate()} />
        ) : categories && categories.length === 0 ? (
          <RouteEmpty icon={CalendarRange} title="هنوز رده سنی ثبت نشده است" description="اولین رده سنی را با بازه تاریخ تولد ثبت کنید" />
        ) : (
          categories?.map((category) => <AgeCategoryRow key={category.id} category={category} onSelect={openEdit} />)
        )}
      </CoachSheet>

      <CreateFab label="رده سنی جدید" onClick={openCreate} />

      <AgeCategorySaveSheet open={sheetOpen} onOpenChange={setSheetOpen} category={editing} />
    </main>
  );
}

function AgeCategoryRow({ category, onSelect }: { category: AgeCategoryRecord; onSelect: (category: AgeCategoryRecord) => void }) {
  const label = AGE_CATEGORY_LABELS[category.name as AgeCategoryName] ?? category.name;

  return (
    <Button
      bare
      type="button"
      aria-haspopup="dialog"
      onClick={() => onSelect(category)}
      className="block w-full text-start transition duration-150 active:scale-[0.995]"
    >
      <Card className="flex-row items-center gap-3 px-3 py-3">
        <span
          className="grid size-10 shrink-0 place-items-center rounded-[var(--ui-control-radius)] bg-brand-50 text-accent-ink"
          aria-hidden="true"
        >
          <CalendarRange className="size-5" />
        </span>

        <span className="min-w-0 flex-1">
          <b className="block truncate type-body-strong text-ink">{label}</b>
          <span className="mt-1 flex flex-wrap items-center gap-x-2 type-caption text-ink-subtle">
            <span>از {toPersianDigits(toJalaliDate(category.startDate))}</span>
            <span aria-hidden="true">·</span>
            <span>تا {toPersianDigits(toJalaliDate(category.endDate))}</span>
          </span>
        </span>

        <ChevronLeft className="size-4 shrink-0 text-ink-subtle" aria-hidden="true" />
      </Card>
    </Button>
  );
}
