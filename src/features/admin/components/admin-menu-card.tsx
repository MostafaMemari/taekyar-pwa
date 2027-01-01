"use client";

import { ChevronLeft, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function AdminMenuCard({
  icon: Icon,
  title,
  description,
  tile,
  href,
  onClick,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  tile: string;
  href?: string;
  onClick?: () => void;
}) {
  const content = (
    <Card className="flex-row items-center gap-3 px-3 py-3">
      <span className={cn("grid size-10 shrink-0 place-items-center rounded-[var(--ui-control-radius)]", tile)} aria-hidden="true">
        <Icon className="size-5" />
      </span>

      <span className="min-w-0 flex-1">
        <b className="block truncate type-body-strong text-ink">{title}</b>
        <span className="mt-0.5 block truncate type-caption text-ink-subtle">{description}</span>
      </span>

      <ChevronLeft className="size-4 shrink-0 text-ink-subtle" aria-hidden="true" />
    </Card>
  );

  if (href) {
    return (
      <Link href={href} className="block transition duration-150 active:scale-[0.995]">
        {content}
      </Link>
    );
  }

  // The button variant is only used for entries that open a sheet (federation import/sync); navigations pass href.
  return (
    <Button
      bare
      type="button"
      aria-haspopup="dialog"
      onClick={onClick}
      className="block w-full text-start transition duration-150 active:scale-[0.995]"
    >
      {content}
    </Button>
  );
}
