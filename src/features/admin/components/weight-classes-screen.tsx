"use client";

import { CalendarRange, ChevronDown, ChevronLeft, Scale } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { WeightClassSaveSheet } from "@/features/admin/components/weight-class-save-sheet";
import { useWeightClasses } from "@/features/admin/hooks/use-weight-classes";
import type { WeightClassRecord } from "@/features/admin/types";
import { CoachBand } from "@/features/coach/components/coach-band";
import { CoachBandBar } from "@/features/coach/components/coach-band-bar";
import { CoachSheet } from "@/features/coach/components/coach-sheet";
import { CreateFab } from "@/features/coach/components/create-fab";
import { ErrorState } from "@/features/coach/components/error-state";
import { PAGE_ENTER } from "@/features/coach/components/page-enter";
import { RouteEmpty } from "@/features/coach/components/route-empty";
import { useAgeCategories } from "@/features/coach/hooks/use-age-categories";
import { AGE_CATEGORY_LABELS, AGE_CATEGORY_NAMES, type AgeCategoryName } from "@/features/coach/lib/students-options";
import type { AgeCategoryRecord, Gender } from "@/features/coach/types";
import { apiErrorMessage } from "@/lib/api/client";
import { toPersianDigits } from "@/lib/digits";
import { cn } from "@/lib/utils";
import { AdminRowSkeleton } from "./admin-row-skeleton";

const GENDER_LABELS: Record<Gender, string> = { MALE: "آقایان", FEMALE: "بانوان" };

function sortWeightClasses(classes: WeightClassRecord[], categories: AgeCategoryRecord[]) {
  const categoryNameOf = new Map(categories.map((category) => [category.id, category.name as AgeCategoryName]));
  const rankOf = (id: string) => {
    const name = categoryNameOf.get(id);
    const index = name ? AGE_CATEGORY_NAMES.indexOf(name) : -1;
    return index === -1 ? 99 : index;
  };

  return [...classes].sort((a, b) => {
    const rankA = rankOf(a.ageCategoryId);
    const rankB = rankOf(b.ageCategoryId);
    if (rankA !== rankB) return rankA - rankB;
    if (a.gender !== b.gender) return a.gender === "MALE" ? -1 : 1;
    return a.order - b.order;
  });
}

function weightRangeOf(entry: WeightClassRecord) {
  const min = toPersianDigits(entry.minWeightKg);
  if (!entry.maxWeightKg) return `${min} کیلوگرم به بالا`;
  return `${min} تا ${toPersianDigits(entry.maxWeightKg)} کیلوگرم`;
}

type GenderFilter = "MALE" | "FEMALE";

const GENDER_FILTERS: { value: GenderFilter; label: string }[] = [
  { value: "MALE", label: "آقایان" },
  { value: "FEMALE", label: "بانوان" },
];

export function WeightClassesScreen() {
  const { data, error, isLoading, mutate } = useWeightClasses();
  const { data: categories } = useAgeCategories();
  const [genderFilter, setGenderFilter] = useState<GenderFilter>("MALE");
  const [expandedCategoryId, setExpandedCategoryId] = useState<string | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editing, setEditing] = useState<WeightClassRecord | null>(null);

  const weightClasses = sortWeightClasses(data?.weightClasses ?? [], categories ?? []).filter((entry) => entry.gender === genderFilter);
  const categoryNameOf = (id: string) => {
    const category = (categories ?? []).find((entry) => entry.id === id);
    return category ? (AGE_CATEGORY_LABELS[category.name as AgeCategoryName] ?? category.name) : "رده سنی";
  };

  const groups: { categoryId: string; label: string; entries: WeightClassRecord[] }[] = [];
  const groupOf = new Map<string, (typeof groups)[number]>();
  for (const entry of weightClasses) {
    const existing = groupOf.get(entry.ageCategoryId);
    if (existing) {
      existing.entries.push(entry);
      continue;
    }
    const group = { categoryId: entry.ageCategoryId, label: categoryNameOf(entry.ageCategoryId), entries: [entry] };
    groupOf.set(entry.ageCategoryId, group);
    groups.push(group);
  }

  const openCreate = () => {
    setEditing(null);
    setSheetOpen(true);
  };

  const openEdit = (entry: WeightClassRecord) => {
    setEditing(entry);
    setSheetOpen(true);
  };

  return (
    <main>
      <CoachBand className={PAGE_ENTER}>
        <CoachBandBar
          title="رده های وزنی"
          icon={Scale}
          backHref="/admin"
          bell={false}
          chip={
            data ? (
              <span className="shrink-0 band-control px-2.5 py-1 type-micro font-bold text-white tabular-nums">
                {toPersianDigits(String(weightClasses.length))} رده
              </span>
            ) : null
          }
        />
      </CoachBand>

      <CoachSheet className={cn("flex flex-col gap-2.5 pb-44", PAGE_ENTER)}>
        <ToggleGroup
          aria-label="فیلتر جنسیت"
          value={[genderFilter]}
          onValueChange={(next) => {
            const selected = next[0];
            if (selected) {
              setGenderFilter(selected as GenderFilter);
              setExpandedCategoryId(null);
            }
          }}
          variant="segmented"
          spacing={1}
          className="w-full rounded-(--ui-tab-radius) bg-muted p-1"
        >
          {GENDER_FILTERS.map((option) => (
            <ToggleGroupItem
              key={option.value}
              value={option.value}
              className="h-9 flex-1 rounded-(--ui-tab-radius) type-caption font-bold"
            >
              {option.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>

        {isLoading && !error ? (
          <div className="flex flex-col gap-2.5">
            {[0, 1, 2, 3, 4].map((row) => (
              <AdminRowSkeleton key={row} />
            ))}
          </div>
        ) : error ? (
          <ErrorState title="خواندن رده های وزنی انجام نشد" message={apiErrorMessage(error)} onRetry={() => void mutate()} />
        ) : weightClasses.length === 0 ? (
          <RouteEmpty icon={Scale} title="برای این جنسیت رده وزنی ثبت نشده است" description="رده وزنی جدیدی برای آن ثبت کنید" />
        ) : (
          groups.map((group) => {
            const expanded = expandedCategoryId === group.categoryId;

            return (
              <section key={group.categoryId} className="flex flex-col gap-2">
                <Button
                  bare
                  type="button"
                  aria-expanded={expanded}
                  onClick={() => setExpandedCategoryId(expanded ? null : group.categoryId)}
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
                      <b className="block truncate type-body-strong text-ink">{group.label}</b>
                      <span className="mt-0.5 block type-caption text-ink-subtle">
                        {toPersianDigits(String(group.entries.length))} رده وزنی
                      </span>
                    </span>

                    {expanded ? (
                      <ChevronDown className="size-4 shrink-0 text-ink-subtle" aria-hidden="true" />
                    ) : (
                      <ChevronLeft className="size-4 shrink-0 text-ink-subtle" aria-hidden="true" />
                    )}
                  </Card>
                </Button>

                {expanded ? (
                  <div className="flex flex-col gap-2">
                    {group.entries.map((entry) => (
                      <WeightClassRow key={entry.id} entry={entry} onSelect={openEdit} />
                    ))}
                  </div>
                ) : null}
              </section>
            );
          })
        )}
      </CoachSheet>

      <CreateFab label="رده وزنی جدید" onClick={openCreate} />

      <WeightClassSaveSheet open={sheetOpen} onOpenChange={setSheetOpen} weightClass={editing} />
    </main>
  );
}

function WeightClassRow({ entry, onSelect }: { entry: WeightClassRecord; onSelect: (entry: WeightClassRecord) => void }) {
  return (
    <Button
      bare
      type="button"
      aria-haspopup="dialog"
      onClick={() => onSelect(entry)}
      className="block w-full text-start transition duration-150 active:scale-[0.995]"
    >
      <Card className="flex-row items-center gap-3 px-3 py-3">
        <span
          className="grid size-10 shrink-0 place-items-center rounded-[var(--ui-control-radius)] bg-info-soft text-info"
          aria-hidden="true"
        >
          <Scale className="size-5" />
        </span>

        <span className="min-w-0 flex-1">
          <b className="block truncate type-body-strong text-ink">{toPersianDigits(entry.label)}</b>
          <span className="mt-1 flex flex-wrap items-center gap-x-2 type-caption text-ink-subtle">
            <span>{GENDER_LABELS[entry.gender]}</span>
            <span aria-hidden="true">·</span>
            <span>{weightRangeOf(entry)}</span>
          </span>
        </span>

        <ChevronLeft className="size-4 shrink-0 text-ink-subtle" aria-hidden="true" />
      </Card>
    </Button>
  );
}
