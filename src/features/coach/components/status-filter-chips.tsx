"use client";

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { toPersianDigits } from "@/lib/digits";

export function StatusFilterChips({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string; count: number }[];
}) {
  return (
    <ToggleGroup
      aria-label={label}
      value={[value]}
      onValueChange={(next) => {
        const selected = next[0];
        if (selected) onChange(selected);
      }}
      variant="outline"
      spacing={1.5}
      className="w-fit flex-wrap"
    >
      {options.map((option) => (
        <ToggleGroupItem
          key={option.value}
          value={option.value}
          className="h-8 gap-1 rounded-(--ui-badge-radius) px-3 text-[length:var(--text-micro)] font-bold aria-pressed:border-primary/35 aria-pressed:bg-brand-50 aria-pressed:text-accent-ink"
        >
          {option.label}
          <span className="type-micro opacity-60 tabular-nums">{toPersianDigits(String(option.count))}</span>
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
