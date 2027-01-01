"use client";

import { ChevronRight, SearchX } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { cn } from "@/lib/utils";

export function NotFoundScreen({
  title,
  description,
  backHref,
  backLabel,
  pageHeading = false,
  className,
}: {
  title: string;
  description: string;
  backHref: string;
  backLabel: string;
  // Only the route-level 404 is a whole page; a detail route embeds this screen under its own h1.
  pageHeading?: boolean;
  className?: string;
}) {
  return (
    <Empty className={cn("rounded-(--ui-card-radius) border border-[var(--card-line)] bg-card p-6 shadow-[var(--card-shadow)]", className)}>
      <EmptyHeader>
        <EmptyMedia variant="icon" className="size-12 rounded-[var(--ui-control-radius)] bg-brand-50 text-accent-ink">
          <SearchX className="size-6" aria-hidden="true" />
        </EmptyMedia>
        <EmptyTitle as={pageHeading ? "h1" : "div"} className="text-ink">
          {title}
        </EmptyTitle>
        <EmptyDescription className="text-ink-subtle">{description}</EmptyDescription>
      </EmptyHeader>

      <EmptyContent>
        <Button
          variant="brand"
          className="h-11 w-full rounded-(--ui-control-radius) type-body-strong font-bold"
          render={<Link href={backHref} />}
          nativeButton={false}
        >
          <ChevronRight data-icon="inline-start" aria-hidden="true" />
          {backLabel}
        </Button>
      </EmptyContent>
    </Empty>
  );
}
