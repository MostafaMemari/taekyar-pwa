import { ChevronRight, X } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";

export function SheetFrame({
  open,
  onOpenChange,
  onBack,
  title,
  subtitle,
  description,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  // Shows a back chevron next to the title; for sheets that swap content in steps.
  onBack?: () => void;
  title: string;
  // Small muted line under the title, e.g. a record name or status.
  subtitle?: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        showCloseButton={false}
        className="mx-auto w-full max-w-md rounded-t-(--ui-sheet-radius) px-5 pt-2 pb-[max(18px,env(safe-area-inset-bottom))]"
      >
        <div className="mx-auto h-1 w-10 shrink-0 rounded-full bg-muted-foreground/25" aria-hidden="true" />

        <SheetHeader className="flex-row items-center gap-2 p-0">
          {onBack ? (
            <Button variant="ghost" size="icon-sm" aria-label="بازگشت" onClick={onBack}>
              <ChevronRight aria-hidden="true" />
            </Button>
          ) : null}
          <span className="min-w-0 flex-1">
            <SheetTitle className="block truncate text-base font-extrabold text-ink">{title}</SheetTitle>
            {subtitle ? <span className="mt-0.5 block text-[11px] font-medium text-ink-subtle">{subtitle}</span> : null}
          </span>
          <SheetClose render={<Button variant="ghost" size="icon-sm" aria-label="بستن" />}>
            <X aria-hidden="true" />
          </SheetClose>
        </SheetHeader>
        <SheetDescription className="sr-only">{description}</SheetDescription>

        {children}
      </SheetContent>
    </Sheet>
  );
}
