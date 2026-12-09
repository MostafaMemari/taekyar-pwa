"use client";

import { ListFilter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BAND_CIRCLE, STUCK_CIRCLE } from "@/features/coach/components/coach-search-row";
import { toPersianDigits } from "@/lib/digits";
import { cn } from "@/lib/utils";

export function FilterCircleButton({ count, onClick, stuck = false }: { count: number; onClick: () => void; stuck?: boolean }) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label="فیلترها"
      aria-haspopup="dialog"
      className={cn("relative", stuck ? STUCK_CIRCLE : BAND_CIRCLE)}
      onClick={onClick}
    >
      <ListFilter aria-hidden="true" />
      {count > 0 ? (
        <span className="absolute -top-1 -end-1 grid min-w-[18px] place-items-center rounded-full [background-image:var(--ui-brand-bg)] px-1 type-micro leading-[18px] text-(--ui-brand-ink) tabular-nums">
          {toPersianDigits(String(count))}
        </span>
      ) : null}
    </Button>
  );
}
