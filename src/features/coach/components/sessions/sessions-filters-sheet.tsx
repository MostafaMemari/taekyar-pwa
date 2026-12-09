"use client";

import { CalendarDays, Landmark } from "lucide-react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { SheetFrame } from "@/features/coach/components/coach-sheet-frame";
import { FilterSheetActions } from "@/features/coach/components/filter-sheet-actions";
import { FilterSheetSection } from "@/features/coach/components/filter-sheet-section";
import { WEEK_DAY_META, WEEK_DAY_ORDER } from "@/features/coach/lib/coach-data";
import { SESSION_FILTER_STATUSES, SESSION_STATUS_META, type SessionFilterStatus } from "@/features/coach/lib/sessions-filters";
import type { ClubRecord } from "@/features/coach/types";

export function SessionsFiltersSheet({
  open,
  onOpenChange,
  status,
  club,
  days,
  clubs,
  resultCount,
  onStatusChange,
  onClubChange,
  onDaysChange,
  onClear,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  status: SessionFilterStatus;
  club: string;
  days: string[];
  clubs: ClubRecord[];
  resultCount?: number;
  onStatusChange: (value: SessionFilterStatus) => void;
  onClubChange: (value: string) => void;
  onDaysChange: (value: string[]) => void;
  onClear: () => void;
}) {
  const activeCount = (status !== "ACTIVE" ? 1 : 0) + (club ? 1 : 0) + days.length;

  return (
    <SheetFrame
      open={open}
      onOpenChange={onOpenChange}
      title="فیلتر کلاس ها"
      description="وضعیت، باشگاه و روزهای برگزاری را برای محدود کردن فهرست انتخاب کنید"
    >
      <div className="mt-3 max-h-[60vh] overflow-y-auto no-scrollbar">
        <div className="flex flex-col gap-5 pb-1">
          <FilterSheetSection icon={<span className="size-3 rounded-full bg-brand-500" aria-hidden="true" />} title="وضعیت کلاس">
            <ToggleGroup
              value={[status]}
              onValueChange={(next) => {
                const selected = next[0] as SessionFilterStatus | undefined;
                if (selected) onStatusChange(selected);
              }}
              variant="filter"
              size="lg"
              spacing={1.5}
              className="grid w-full grid-cols-3"
              aria-label="فیلتر وضعیت کلاس"
            >
              {SESSION_FILTER_STATUSES.map((value) => (
                <ToggleGroupItem key={value} value={value} className="rounded-[var(--ui-control-radius)]">
                  {SESSION_STATUS_META[value]}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </FilterSheetSection>

          <FilterSheetSection icon={<Landmark className="size-3.5" aria-hidden="true" />} title="باشگاه">
            <ToggleGroup
              value={club ? [club] : [""]}
              onValueChange={(next) => {
                const selected = next[0];
                if (selected !== undefined) onClubChange(selected);
              }}
              variant="filter"
              size="lg"
              spacing={1.5}
              className="flex w-full flex-wrap"
              aria-label="فیلتر باشگاه"
            >
              {[{ id: "", name: "همه" }, ...clubs].map((item) => (
                <ToggleGroupItem key={item.id || "all"} value={item.id} className="gap-1 rounded-[var(--ui-control-radius)] px-2.5">
                  {item.name}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </FilterSheetSection>

          <FilterSheetSection icon={<CalendarDays className="size-3.5" aria-hidden="true" />} title="روز برگزاری">
            <ToggleGroup
              multiple
              value={days}
              onValueChange={onDaysChange}
              variant="filter"
              size="lg"
              spacing={1.5}
              className="grid w-full grid-cols-4"
              aria-label="فیلتر روز برگزاری"
            >
              {WEEK_DAY_ORDER.map((day) => (
                <ToggleGroupItem key={day} value={day} className="rounded-[var(--ui-control-radius)]">
                  {WEEK_DAY_META[day].label}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </FilterSheetSection>
        </div>
      </div>

      <FilterSheetActions
        activeCount={activeCount}
        resultCount={resultCount}
        noun="کلاس"
        onClear={onClear}
        onClose={() => onOpenChange(false)}
      />
    </SheetFrame>
  );
}
