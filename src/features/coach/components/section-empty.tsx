import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function SectionEmpty({
  icon: Icon,
  title,
  description,
  className,
}: {
  icon: LucideIcon;
  title: string;
  description?: string;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center gap-2 rounded-[var(--ui-control-radius)] bg-muted/50 px-4 py-6 text-center", className)}>
      <span className="grid size-9 place-items-center rounded-[var(--ui-control-radius)] bg-brand-50 text-accent-ink">
        <Icon className="size-4" aria-hidden="true" />
      </span>
      <p className="text-[12px] font-extrabold text-ink">{title}</p>
      {description ? <p className="text-[11px] font-medium leading-5 text-ink-subtle">{description}</p> : null}
    </div>
  );
}
