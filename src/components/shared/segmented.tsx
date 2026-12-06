"use client";

import type { LucideIcon } from "lucide-react";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { cn } from "@/lib/utils";

type SegmentedProps = {
  label: string;
  value: string | null;
  options: readonly { value: string; label: string; icon?: LucideIcon }[];
  onChange: (value: string) => void;
  hint?: string;
  error?: string;
  columns?: 2 | 3;
  required?: boolean;
  disabled?: boolean;
  className?: string;
};

export function Segmented({
  label,
  value,
  options,
  onChange,
  hint,
  error,
  columns = 2,
  required = true,
  disabled = false,
  className,
}: SegmentedProps) {
  return (
    <Field>
      <FieldLabel className="text-[13px] font-semibold text-ink-body">
        {label}
        {required ? <span className="text-accent-ink"> *</span> : null}
      </FieldLabel>
      <ToggleGroup
        aria-label={label}
        value={value ? [value] : []}
        onValueChange={(next) => {
          const selected = next[0];
          if (selected) onChange(selected);
        }}
        variant="segmented"
        spacing={1}
        disabled={disabled}
        className={cn("flex w-full flex-wrap rounded-[var(--ui-control-radius)] bg-muted p-1", disabled && "opacity-60", className)}
      >
        {options.map((option) => (
          <ToggleGroupItem
            key={option.value}
            value={option.value}
            className={cn("h-10 gap-1.5 rounded-(--ui-control-radius) text-sm font-semibold", columns === 3 ? "flex-1 basis-28" : "flex-1")}
          >
            {option.icon ? <option.icon aria-hidden="true" /> : null}
            {option.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      {error ? <FieldError className="text-start text-[12px] font-semibold">{error}</FieldError> : null}
      {hint ? <FieldDescription className="text-start text-[12px] font-medium leading-5 text-ink-muted">{hint}</FieldDescription> : null}
    </Field>
  );
}
