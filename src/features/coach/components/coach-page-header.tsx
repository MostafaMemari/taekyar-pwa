import { ChevronRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function CoachPageHeader({
  title,
  backHref,
  subtitle,
  action,
  className,
}: {
  title: string;
  backHref: string;
  subtitle?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <header className={cn("flex items-center gap-1.5", className)}>
      <Button
        variant="ghost"
        size="icon"
        aria-label="بازگشت"
        className="-ms-2 size-11 shrink-0 rounded-(--ui-control-radius) text-ink-body"
        render={<Link href={backHref} />}
        nativeButton={false}
      >
        <ChevronRight aria-hidden="true" />
      </Button>
      <div className="min-w-0 flex-1">
        <h1 className="truncate type-heading text-ink">{title}</h1>
        {subtitle ? <p className="truncate type-caption text-ink-subtle">{subtitle}</p> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </header>
  );
}
