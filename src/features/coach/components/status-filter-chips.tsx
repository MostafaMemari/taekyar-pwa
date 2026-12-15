"use client";

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { toPersianDigits } from "@/lib/digits";

export type StatusFilter = "active" | "inactive" | "all";

export function matchesStatusFilter(isActive: boolean, filter: StatusFilter) {
  return filter === "all" || isActive === (filter === "active");
}

export function statusFilterOptions(counts: { active?: number; inactive?: number; all?: number }) {
  return [
    { value: "active" as const, label: "فعال", count: counts.active },
    { value: "inactive" as const, label: "غیرفعال", count: counts.inactive },
    { value: "all" as const, label: "همه", count: counts.all },
  ];
}

export function StatusFilterChips({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: StatusFilter;
  onChange: (value: StatusFilter) => void;
  options: { value: StatusFilter; label: string; count?: number }[];
}) {
  return (
    <ToggleGroup
      aria-label={label}
      value={[value]}
      onValueChange={(next) => {
        const selected = next[0] as StatusFilter | undefined;
        if (selected) onChange(selected);
      }}
      variant="filter"
      spacing={1.5}
      className="w-fit flex-wrap"
    >
      {options.map((option) => (
        <ToggleGroupItem
          key={option.value}
          value={option.value}
          className="h-11 gap-1 rounded-(--ui-badge-radius) px-3 text-[length:var(--text-micro)]"
        >
          {option.label}
          {option.count === undefined ? null : (
            <span className="type-micro opacity-60 tabular-nums">{toPersianDigits(String(option.count))}</span>
          )}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
