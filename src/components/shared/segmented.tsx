"use client";

import type { LucideIcon } from "lucide-react";
import { useId } from "react";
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
  const errorId = useId();

  return (
    <Field>
      <FieldLabel className="text-ink-body">
        <span className="type-body-strong">
          {label}
          {required ? <span className="text-accent-ink"> *</span> : null}
        </span>
      </FieldLabel>
      <ToggleGroup
        aria-label={label}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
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
            className={cn(
              "h-10 gap-1.5 rounded-(--ui-control-radius) type-body-strong font-bold",
              columns === 3 ? "flex-1 basis-28" : "flex-1",
            )}
          >
            {option.icon ? <option.icon aria-hidden="true" /> : null}
            {option.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      {error ? (
        <FieldError id={errorId} className="text-start type-caption font-bold">
          {error}
        </FieldError>
      ) : null}
      {hint ? <FieldDescription className="text-start type-caption text-ink-muted">{hint}</FieldDescription> : null}
    </Field>
  );
}
