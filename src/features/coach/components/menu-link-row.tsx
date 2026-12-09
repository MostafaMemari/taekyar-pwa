"use client";

import { ChevronLeft, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/features/coach/components/status-badge";

const ROW_CLASS = "h-12 w-full justify-start gap-3 rounded-none bg-clip-border px-4 text-ink-body hover:bg-muted/50";

export function MenuLinkRow({
  icon: Icon,
  label,
  badge,
  href,
  onClick,
}: {
  icon: LucideIcon;
  label: string;
  badge?: string;
  href?: string;
  onClick?: () => void;
}) {
  const content = (
    <>
      <Icon className="text-ink-muted" aria-hidden="true" />
      <span className="flex-1 text-start">{label}</span>
      {badge ? (
        <StatusBadge tone="brand" className="shrink-0">
          {badge}
        </StatusBadge>
      ) : null}
      <ChevronLeft className="text-ink-subtle" aria-hidden="true" />
    </>
  );

  if (href) {
    return (
      <Button variant="ghost" className={ROW_CLASS} render={<Link href={href} />} nativeButton={false}>
        {content}
      </Button>
    );
  }

  return (
    <Button type="button" variant="ghost" className={ROW_CLASS} onClick={onClick}>
      {content}
    </Button>
  );
}
