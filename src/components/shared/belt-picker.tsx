"use client";

import { Check } from "lucide-react";
import { useId, useState } from "react";
import { InfoNotice } from "@/components/shared/info-notice";
import { BeltStrip } from "@/components/shared/taekyar-mark";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { cn } from "@/lib/utils";

export type BeltOption = {
  value: string;
  label: string;
  color: string;
  bottomColor?: string;
  outline?: string;
  knotColor?: string;
  stripes?: number;
  wide?: boolean;
};

export type BeltOptionGroup = {
  value: string;
  label: string;
  options: readonly BeltOption[];
  columns?: 2 | 3;
};

type BeltPickerProps = {
  label: string;
  value: string | null;
  options?: readonly BeltOption[];
  groups?: readonly BeltOptionGroup[];
  onChange: (value: string | null) => void;
  hint?: string;
  hintVariant?: "description" | "notice";
  error?: string;
  required?: boolean;
  optional?: boolean;
  columns?: 2 | 3;
  compact?: boolean;
};

export function BeltPicker({
  label,
  value,
  options = [],
  groups,
  onChange,
  hint,
  hintVariant = "description",
  error,
  required = true,
  optional,
  columns = 3,
  compact = false,
}: BeltPickerProps) {
  const [group, setGroup] = useState(() => {
    const match = groups?.find((item) => item.options.some((option) => option.value === value));
    return match?.value ?? groups?.[0]?.value ?? "";
  });

  const activeGroup = groups ? (groups.find((item) => item.value === group) ?? groups[0]) : undefined;
  const visibleOptions = activeGroup?.options ?? options;
  const gridColumns = activeGroup?.columns ?? columns;

  const errorId = useId();
  const hintId = useId();

  return (
    <Field>
      <FieldLabel className={cn("text-ink-body", compact && "gap-1")}>
        <span className="type-body-strong">
          {label}
          {required && !optional ? <span className="text-accent-ink"> *</span> : null}
          {optional ? <span className="type-caption font-bold text-ink-subtle"> (اختیاری)</span> : null}
        </span>
      </FieldLabel>
      {groups ? (
        <ToggleGroup
          aria-label="دسته کمربند"
          value={activeGroup ? [activeGroup.value] : []}
          onValueChange={(next) => {
            if (next[0]) setGroup(next[0]);
          }}
          variant="segmented"
          spacing={1}
          className={cn("flex w-full rounded-[var(--ui-control-radius)] bg-muted p-1", compact && "p-0.5")}
        >
          {groups.map((item) => (
            <ToggleGroupItem
              key={item.value}
              value={item.value}
              className={cn("h-10 flex-1 rounded-(--ui-control-radius) type-body-strong font-bold", compact && "h-8")}
            >
              {item.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      ) : null}
      <ToggleGroup
        aria-label={label}
        aria-invalid={error ? true : undefined}
        aria-describedby={[error ? errorId : null, hint ? hintId : null].filter(Boolean).join(" ") || undefined}
        value={value ? [value] : []}
        onValueChange={(next) => onChange(next[0] ?? null)}
        variant="outline"
        spacing={2}
        className={cn(
          "grid w-full",
          compact
            ? "grid-cols-5 gap-1.5"
            : cn("gap-2", gridColumns === 3 ? "grid-cols-3 [&>*:last-child:nth-child(3n+1)]:col-start-2" : "grid-cols-2"),
        )}
      >
        {visibleOptions.map((option) => (
          <ToggleGroupItem
            key={option.value}
            value={option.value}
            className={cn(
              "relative h-auto min-w-0 flex-col rounded-(--ui-control-radius) border-border bg-field type-caption font-bold whitespace-normal aria-pressed:border-primary aria-pressed:bg-primary/5 aria-pressed:text-primary",
              compact ? "gap-1 px-1.5 py-2" : cn("gap-1.5 px-3 pt-7 pb-3", option.wide && gridColumns === 2 ? "col-span-2" : null),
            )}
          >
            {compact ? null : (
              <span className="absolute start-2 top-2 grid size-4 place-items-center rounded-full border border-border text-transparent group-aria-pressed/toggle:border-primary group-aria-pressed/toggle:bg-primary group-aria-pressed/toggle:text-primary-foreground">
                <Check className="size-3" aria-hidden="true" />
              </span>
            )}
            <BeltStrip
              color={option.color}
              bottomColor={option.bottomColor}
              outline={option.outline}
              knotColor={option.knotColor}
              stripes={option.stripes}
              stretch
              className={cn("w-full", compact ? "h-3.5" : gridColumns === 3 ? "h-10" : "h-12")}
            />
            <span className="w-full truncate">{option.label}</span>
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      {error ? (
        <FieldError id={errorId} className="text-start type-caption font-bold">
          {error}
        </FieldError>
      ) : null}
      {hint ? (
        hintVariant === "notice" ? (
          <InfoNotice id={hintId} className="text-start">
            {hint}
          </InfoNotice>
        ) : (
          <FieldDescription id={hintId} className="text-start type-caption text-ink-muted">
            {hint}
          </FieldDescription>
        )
      ) : null}
    </Field>
  );
}
