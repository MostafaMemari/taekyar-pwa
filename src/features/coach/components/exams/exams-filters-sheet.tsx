"use client";

import { Trophy } from "lucide-react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { SheetFrame } from "@/features/coach/components/coach-sheet-frame";
import { FilterSheetActions } from "@/features/coach/components/filter-sheet-actions";
import { FilterSheetSection } from "@/features/coach/components/filter-sheet-section";
import { activeExamFilterCount, EXAM_FILTER_STATUSES, EXAM_STATUS_META, type ExamFilterStatus } from "@/features/coach/lib/exam-filters";

export function ExamsFiltersSheet({
  open,
  onOpenChange,
  status,
  resultCount,
  onStatusChange,
  onClear,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  status: ExamFilterStatus;
  resultCount?: number;
  onStatusChange: (value: ExamFilterStatus) => void;
  onClear: () => void;
}) {
  return (
    <SheetFrame
      open={open}
      onOpenChange={onOpenChange}
      title="فیلتر آزمون ها"
      description="وضعیت برگزاری آزمون را برای محدود کردن فهرست انتخاب کنید"
    >
      <div className="mt-3">
        <FilterSheetSection icon={<Trophy className="size-3.5" aria-hidden="true" />} title="وضعیت برگزاری">
          <ToggleGroup
            value={[status]}
            onValueChange={(next) => {
              const selected = next[0] as ExamFilterStatus | undefined;
              if (selected) onStatusChange(selected);
            }}
            variant="filter"
            size="lg"
            spacing={1.5}
            className="grid w-full grid-cols-3"
            aria-label="فیلتر وضعیت برگزاری آزمون"
          >
            {EXAM_FILTER_STATUSES.map((value) => (
              <ToggleGroupItem key={value} value={value} className="rounded-[var(--ui-control-radius)]">
                {EXAM_STATUS_META[value]}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </FilterSheetSection>
      </div>

      <FilterSheetActions
        activeCount={activeExamFilterCount({ status })}
        resultCount={resultCount}
        noun="آزمون"
        onClear={onClear}
        onClose={() => onOpenChange(false)}
      />
    </SheetFrame>
  );
}
