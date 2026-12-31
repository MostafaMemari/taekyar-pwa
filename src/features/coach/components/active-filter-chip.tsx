import { X } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ActiveFilterChip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <Button
      type="button"
      variant="outline"
      size="xs"
      className="h-8 shrink-0 gap-1 rounded-(--ui-badge-radius) px-2.5 type-caption font-bold tap-target"
      aria-label={`حذف فیلتر ${label}`}
      onClick={onRemove}
    >
      <X data-icon="inline-start" aria-hidden="true" />
      {label}
    </Button>
  );
}
