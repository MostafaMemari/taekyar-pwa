"use client";

import { useState } from "react";
import { SheetActions } from "@/components/shared/sheet-actions";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { SheetFrame } from "@/features/coach/components/coach-sheet-frame";
import {
  DEFAULT_SORT_DIRECTIONS,
  SORT_FIELD_META,
  type StudentSortDirection,
  type StudentSortField,
} from "@/features/coach/lib/students-options";
import { cn } from "@/lib/utils";

export function SortStudentsSheet({
  open,
  onOpenChange,
  sortBy,
  sortDirection,
  onApply,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  sortBy: StudentSortField;
  sortDirection: StudentSortDirection;
  onApply: (field: StudentSortField, direction: StudentSortDirection) => void;
}) {
  const [prevOpen, setPrevOpen] = useState(open);
  const [field, setField] = useState(sortBy);
  const [direction, setDirection] = useState(sortDirection);

  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) {
      setField(sortBy);
      setDirection(sortDirection);
    }
  }

  const selectField = (next: StudentSortField) => {
    setField(next);
    setDirection(DEFAULT_SORT_DIRECTIONS[next]);
  };

  const apply = () => {
    onApply(field, direction);
    onOpenChange(false);
  };

  return (
    <SheetFrame open={open} onOpenChange={onOpenChange} title="مرتب سازی هنرجویان" description="ترتیب نمایش هنرجویان را انتخاب کنید">
      <div className="flex flex-col gap-4">
        <RadioGroup value={field} onValueChange={(value) => selectField(value as StudentSortField)} className="gap-2">
          {SORT_FIELD_META.map((option) => (
            <Label
              key={option.key}
              className={cn(
                "flex items-center gap-3 rounded-[var(--ui-control-radius)] border border-input bg-field px-3 py-2.5 shadow-field transition-colors hover:bg-muted/40",
                field === option.key && "border-primary/35 bg-brand-50/60",
              )}
            >
              <span className={cn("grid size-10 shrink-0 place-items-center rounded-[var(--ui-control-radius)]", option.tile)}>
                <option.icon className="size-5" aria-hidden="true" />
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-1">
                <b className="block type-body-strong text-ink-body">{option.label}</b>
                <span className="type-caption text-ink-subtle">{option.description}</span>
              </span>
              <RadioGroupItem value={option.key} />
            </Label>
          ))}
        </RadioGroup>

        <div className="flex flex-col gap-1.5">
          <span className="type-section text-ink-muted">جهت مرتب سازی</span>
          <ToggleGroup
            value={[direction]}
            onValueChange={(next) => {
              const selected = next[0] as StudentSortDirection | undefined;
              if (selected) setDirection(selected);
            }}
            variant="outline"
            size="sm"
            spacing={1.5}
            className="w-full"
            aria-label="جهت مرتب سازی"
          >
            <ToggleGroupItem value="desc" className="h-9 flex-1 rounded-(--ui-control-radius) type-caption font-bold">
              نزولی
            </ToggleGroupItem>
            <ToggleGroupItem value="asc" className="h-9 flex-1 rounded-(--ui-control-radius) type-caption font-bold">
              صعودی
            </ToggleGroupItem>
          </ToggleGroup>
          <p className="type-caption leading-5 text-ink-subtle">نزولی: از جدید به قدیم · صعودی: از قدیم به جدید</p>
        </div>
      </div>

      <SheetActions className="mt-3" onSecondary={() => onOpenChange(false)}>
        <Button
          type="button"
          variant="brand"
          className="h-11 flex-[2] rounded-(--ui-control-radius) type-caption font-bold"
          onClick={apply}
        >
          اعمال مرتب سازی
        </Button>
      </SheetActions>
    </SheetFrame>
  );
}
