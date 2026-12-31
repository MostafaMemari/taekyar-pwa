import { X } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";

export function ActiveFiltersBar({ children, onClear }: { children: ReactNode; onClear: () => void }) {
  return (
    <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto py-2">
      {children}
      <Button
        type="button"
        variant="ghost"
        size="xs"
        className="h-8 shrink-0 gap-1 rounded-(--ui-badge-radius) px-2.5 type-caption font-bold text-destructive tap-target"
        onClick={onClear}
      >
        <X data-icon="inline-start" aria-hidden="true" />
        پاک کردن همه
      </Button>
    </div>
  );
}
