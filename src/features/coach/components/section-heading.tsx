import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function SectionHeading({ title, action, className }: { title: string; action?: ReactNode; className?: string }) {
  return (
    <div className={cn("mb-3 flex items-center gap-2", className)}>
      <h2 className="flex items-center gap-2 type-section [font-weight:var(--ui-section-weight)] text-ink">
        <span className="h-4 w-1 shrink-0 rounded-full bg-brand-600" aria-hidden="true" />
        {title}
      </h2>
      {action ? <div className="ms-auto">{action}</div> : null}
    </div>
  );
}
