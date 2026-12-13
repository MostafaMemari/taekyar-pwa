import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { PersonAvatar } from "@/features/coach/components/person-avatar";
import { cn } from "@/lib/utils";

export type StudentRowAction = {
  icon: LucideIcon;
  label: string;
  onClick: () => void;
  tone?: "danger";
};

export function StudentRow({
  name,
  subline,
  badge,
  trailing,
  href,
  actions = [],
  className,
}: {
  name: string;
  subline?: string;
  badge?: ReactNode;
  trailing?: ReactNode;
  href?: string;
  actions?: StudentRowAction[];
  className?: string;
}) {
  const content = (
    <span className="flex min-w-0 flex-1 items-center gap-3 py-2.5">
      <PersonAvatar name={name} className="size-9" fallbackClassName="text-[length:var(--text-caption)]" />
      <span className="min-w-0 flex-1">
        <span className="flex min-w-0 items-center gap-1.5">
          <b className="min-w-0 truncate type-body-strong text-ink-body">{name}</b>
          {badge}
        </span>
        {subline ? <span className="mt-0.5 block truncate type-caption tabular-nums text-ink-subtle">{subline}</span> : null}
      </span>
      {trailing}
    </span>
  );

  return (
    <div className={cn("flex items-center", className)}>
      {href ? (
        <Link href={href} className="min-w-0 flex-1 rounded-(--ui-control-radius) transition duration-150 active:scale-[0.995]">
          {content}
        </Link>
      ) : (
        <div className="min-w-0 flex-1">{content}</div>
      )}

      {actions.map(({ icon: Icon, label, onClick, tone }) => (
        <Button
          key={label}
          type="button"
          variant="ghost"
          size="icon"
          className={cn(
            "relative size-8 shrink-0 rounded-(--ui-control-radius) text-ink-subtle after:absolute after:-inset-1.5 after:rounded-(--ui-control-radius) after:content-['']",
            tone === "danger" ? "hover:bg-danger-soft hover:text-danger" : "hover:bg-muted hover:text-ink-body",
          )}
          aria-label={label}
          onClick={onClick}
        >
          <Icon className="size-4" aria-hidden="true" />
        </Button>
      ))}
    </div>
  );
}
