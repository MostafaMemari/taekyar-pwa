"use client";

import { CalendarDays } from "lucide-react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { SheetFrame } from "@/features/coach/components/coach-sheet-frame";
import { FilterSheetActions } from "@/features/coach/components/filter-sheet-actions";
import { FilterSheetSection } from "@/features/coach/components/filter-sheet-section";
import { CLUB_FILTER_STATUSES, CLUB_STATUS_META, type ClubFilterStatus } from "@/features/coach/lib/club-filters";
import { WEEK_DAY_META, WEEK_DAY_ORDER } from "@/features/coach/lib/coach-data";

export function ClubsFiltersSheet({
  open,
  onOpenChange,
  status,
  days,
  resultCount,
  onStatusChange,
  onDaysChange,
  onClear,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  status: ClubFilterStatus;
  days: string[];
  resultCount?: number;
  onStatusChange: (value: ClubFilterStatus) => void;
  onDaysChange: (value: string[]) => void;
  onClear: () => void;
}) {
  return (
    <SheetFrame
      open={open}
      onOpenChange={onOpenChange}
      title="فیلتر باشگاه ها و کلاس ها"
      description="وضعیت و روزهای برگزاری را برای محدود کردن فهرست انتخاب کنید"
    >
      <div className="mt-3 max-h-[60vh] overflow-y-auto no-scrollbar">
        <div className="flex flex-col gap-5 pb-1">
          <FilterSheetSection icon={<span className="size-3 rounded-full bg-brand-500" aria-hidden="true" />} title="وضعیت">
            <ToggleGroup
              value={[status]}
              onValueChange={(next) => {
                const selected = next[0] as ClubFilterStatus | undefined;
                if (selected) onStatusChange(selected);
              }}
              variant="filter"
              size="lg"
              spacing={1.5}
              className="grid w-full grid-cols-3"
              aria-label="فیلتر وضعیت"
            >
              {CLUB_FILTER_STATUSES.map((value) => (
                <ToggleGroupItem key={value} value={value} className="rounded-[var(--ui-control-radius)]">
                  {CLUB_STATUS_META[value]}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </FilterSheetSection>

          <FilterSheetSection icon={<CalendarDays className="size-3.5" aria-hidden="true" />} title="روز برگزاری کلاس">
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
        activeCount={(status !== "ACTIVE" ? 1 : 0) + days.length}
        resultCount={resultCount}
        noun="باشگاه"
        onClear={onClear}
        onClose={() => onOpenChange(false)}
      />
    </SheetFrame>
  );
}
