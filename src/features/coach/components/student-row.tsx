import type { LucideIcon } from "lucide-react";
import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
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
  const body = (
    <>
      <PersonAvatar name={name} className="size-10 shrink-0" />
      <span className="min-w-0 flex-1">
        <b className="block truncate type-body-strong text-ink-body">{name}</b>
        {badge || subline ? (
          <span className="mt-1 flex min-w-0 flex-wrap items-center gap-1.5">
            {badge}
            {subline ? <span className="min-w-0 truncate type-caption tabular-nums text-ink-subtle">{subline}</span> : null}
          </span>
        ) : null}
      </span>
    </>
  );

  return (
    <Card className={cn("flex-row items-center gap-2 p-3.5", className)}>
      {href ? (
        <Link
          href={href}
          className="flex min-w-0 flex-1 items-center gap-3 rounded-(--ui-control-radius) outline-none transition duration-150 focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-[0.995]"
        >
          {body}
        </Link>
      ) : (
        <div className="flex min-w-0 flex-1 items-center gap-3">{body}</div>
      )}

      {trailing ? <span className="flex shrink-0 items-center gap-1.5">{trailing}</span> : null}

      {actions.length > 0 ? (
        <div className="flex shrink-0 items-center gap-3">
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
              aria-haspopup="dialog"
              onClick={onClick}
            >
              <Icon className="size-4" aria-hidden="true" />
            </Button>
          ))}
        </div>
      ) : null}

      {href && actions.length === 0 ? <ChevronLeft className="size-4 shrink-0 text-ink-subtle" aria-hidden="true" /> : null}
    </Card>
  );
}
