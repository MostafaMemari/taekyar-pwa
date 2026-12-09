"use client";

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { SheetFrame } from "@/features/coach/components/coach-sheet-frame";
import { FilterSheetActions } from "@/features/coach/components/filter-sheet-actions";
import { FilterSheetSection } from "@/features/coach/components/filter-sheet-section";
import { CLUB_FILTER_STATUSES, CLUB_STATUS_META, type ClubFilterStatus } from "@/features/coach/lib/club-filters";

export function ClubsFiltersSheet({
  open,
  onOpenChange,
  status,
  resultCount,
  onStatusChange,
  onClear,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  status: ClubFilterStatus;
  resultCount?: number;
  onStatusChange: (value: ClubFilterStatus) => void;
  onClear: () => void;
}) {
  return (
    <SheetFrame
      open={open}
      onOpenChange={onOpenChange}
      title="فیلتر باشگاه ها"
      description="وضعیت باشگاه را برای محدود کردن فهرست انتخاب کنید"
    >
      <div className="mt-3">
        <FilterSheetSection icon={<span className="size-3 rounded-full bg-brand-500" aria-hidden="true" />} title="وضعیت باشگاه">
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
            aria-label="فیلتر وضعیت باشگاه"
          >
            {CLUB_FILTER_STATUSES.map((value) => (
              <ToggleGroupItem key={value} value={value} className="rounded-[var(--ui-control-radius)]">
                {CLUB_STATUS_META[value]}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </FilterSheetSection>
      </div>

      <FilterSheetActions
        activeCount={status === "ACTIVE" ? 0 : 1}
        resultCount={resultCount}
        noun="باشگاه"
        onClear={onClear}
        onClose={() => onOpenChange(false)}
      />
    </SheetFrame>
  );
}
