"use client";

import { ChevronRight, X } from "lucide-react";
import { type FormEvent, type ReactNode, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

export function SheetFrame({
  open,
  onOpenChange,
  onBack,
  title,
  subtitle,
  description,
  onSubmit,
  tall = false,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onBack?: () => void;
  title: string;
  subtitle?: string;
  description: string;
  onSubmit?: () => Promise<unknown>;
  tall?: boolean;
  children: ReactNode;
}) {
  const pending = useRef(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!onSubmit || pending.current) return;

    pending.current = true;
    try {
      await onSubmit();
    } finally {
      pending.current = false;
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        showCloseButton={false}
        className={cn(
          "mx-auto w-full max-w-md gap-4 rounded-t-(--ui-sheet-radius) px-5 pt-2 pb-[max(18px,env(safe-area-inset-bottom))]",
          !tall && "sheet-size",
        )}
        style={{ height: tall ? "90dvh" : "auto" }}
      >
        <div className="mx-auto h-1 w-10 shrink-0 rounded-full bg-muted-foreground/25" aria-hidden="true" />

        <SheetHeader className="flex-row items-center gap-2 p-0">
          {onBack ? (
            <Button variant="ghost" size="icon" className="size-11" aria-label="بازگشت" onClick={onBack}>
              <ChevronRight aria-hidden="true" />
            </Button>
          ) : null}
          <span className="min-w-0 flex-1">
            <SheetTitle className="block truncate type-heading text-ink">{title}</SheetTitle>
            {subtitle ? <span className="mt-0.5 block type-caption text-ink-subtle">{subtitle}</span> : null}
          </span>
          <SheetClose render={<Button variant="ghost" size="icon" className="size-11" aria-label="بستن" />}>
            <X aria-hidden="true" />
          </SheetClose>
        </SheetHeader>
        <SheetDescription className="sr-only">{description}</SheetDescription>

        {onSubmit ? (
          <form noValidate className="contents" onSubmit={handleSubmit}>
            {children}
          </form>
        ) : (
          children
        )}
      </SheetContent>
    </Sheet>
  );
}
