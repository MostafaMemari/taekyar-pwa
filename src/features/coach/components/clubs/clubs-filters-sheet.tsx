"use client";

import { SheetActions } from "@/components/shared/sheet-actions";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { SheetFrame } from "@/features/coach/components/coach-sheet-frame";
import { CLUB_FILTER_STATUSES, CLUB_STATUS_META, type ClubFilterStatus } from "@/features/coach/lib/club-filters";
import { toPersianDigits } from "@/lib/digits";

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
      <section className="mt-3 flex flex-col gap-2">
        <h3 className="flex items-center gap-1.5 type-section text-ink-muted">
          <span className="size-3 rounded-full bg-brand-500" aria-hidden="true" />
          وضعیت باشگاه
        </h3>

        <ToggleGroup
          value={[status]}
          onValueChange={(next) => {
            const selected = next[0] as ClubFilterStatus | undefined;
            if (selected) onStatusChange(selected);
          }}
          variant="outline"
          size="lg"
          spacing={1.5}
          className="grid w-full grid-cols-3"
          aria-label="فیلتر وضعیت باشگاه"
        >
          {CLUB_FILTER_STATUSES.map((value) => (
            <ToggleGroupItem
              key={value}
              value={value}
              className="rounded-[var(--ui-control-radius)] font-bold aria-pressed:border-primary/35 aria-pressed:bg-brand-50 aria-pressed:text-accent-ink"
            >
              {CLUB_STATUS_META[value]}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </section>

      <SheetActions
        className="mt-4"
        secondaryLabel="پاک کردن"
        secondaryDisabled={status === "ACTIVE"}
        onSecondary={() => {
          onClear();
          onOpenChange(false);
        }}
      >
        <Button
          type="button"
          variant="brand"
          className="h-11 flex-[2] rounded-(--ui-control-radius) type-caption font-bold"
          onClick={() => onOpenChange(false)}
        >
          {resultCount === undefined ? "نمایش نتایج" : `نمایش ${toPersianDigits(String(resultCount))} باشگاه`}
        </Button>
      </SheetActions>
    </SheetFrame>
  );
}
