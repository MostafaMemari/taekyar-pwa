"use client";

import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PersonAvatar } from "@/features/coach/components/person-avatar";
import { cn } from "@/lib/utils";

// One selectable row for every student picker sheet, single or multi choice.
export function StudentPickerRow({ name, selected, onToggle }: { name: string; selected: boolean; onToggle: () => void }) {
  return (
    <Button
      type="button"
      variant="field"
      aria-pressed={selected}
      onClick={onToggle}
      className={cn("h-auto w-full justify-start gap-3 rounded-(--ui-control-radius) px-3 py-2.5", selected && "border-primary bg-primary/5")}
    >
      <PersonAvatar name={name} className="size-9" fallbackClassName="text-[12px]" />
      <span className="min-w-0 flex-1 truncate text-start text-[13px] font-extrabold text-ink-body">{name}</span>
      {selected ? <Check className="text-primary" aria-hidden="true" /> : null}
    </Button>
  );
}
