"use client";

import { Check, ChevronLeft } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { PersonAvatar } from "@/features/coach/components/person-avatar";
import { cn } from "@/lib/utils";

const ROW_CLASS = "h-auto w-full justify-start gap-3 rounded-(--ui-control-radius) px-3 py-2.5";

export function StudentPickerRow({
  name,
  selected = false,
  onToggle,
  href,
  onClick,
  trailing,
}: {
  name: string;
  selected?: boolean;
  onToggle?: () => void;
  href?: string;
  onClick?: () => void;
  trailing?: ReactNode;
}) {
  const content = (
    <>
      <PersonAvatar name={name} className="size-9" fallbackClassName="text-[length:var(--text-caption)]" />
      <span className="min-w-0 flex-1 truncate text-start type-body-strong text-ink-body">{name}</span>
      {trailing}
      {selected ? <Check className="text-primary" aria-hidden="true" /> : null}
      {href ? <ChevronLeft className="size-4 shrink-0 text-ink-subtle" aria-hidden="true" /> : null}
    </>
  );

  if (href) {
    return (
      <Button variant="field" nativeButton={false} render={<Link href={href} onClick={onClick} />} className={ROW_CLASS}>
        {content}
      </Button>
    );
  }

  return (
    <Button
      type="button"
      variant="field"
      aria-pressed={selected}
      onClick={onToggle}
      className={cn(ROW_CLASS, selected && "border-primary bg-primary/5")}
    >
      {content}
    </Button>
  );
}
