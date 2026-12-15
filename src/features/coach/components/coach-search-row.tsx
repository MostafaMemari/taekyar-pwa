"use client";

import { Search, X } from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { PAGE_ENTER } from "@/features/coach/components/page-enter";
import { cn } from "@/lib/utils";

export const BAND_CIRCLE = "size-11 band-control text-white";

export const STUCK_CIRCLE = "size-11 rounded-[var(--ui-badge-radius)] border bg-background text-ink hover:bg-muted";

export function CoachSearchRow({
  value,
  onValueChange,
  placeholder,
  ariaLabel,
  children,
}: {
  value: string;
  onValueChange: (value: string) => void;
  placeholder: string;
  ariaLabel: string;
  children: (stuck: boolean) => ReactNode;
}) {
  const [stuck, setStuck] = useState(false);
  const rowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => {
      const node = rowRef.current;
      if (node) setStuck(node.getBoundingClientRect().top <= 0.5);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div ref={rowRef} className={cn("sticky top-0 z-30 -mt-26 px-4 pb-9", PAGE_ENTER)}>
      <div
        className={cn(
          "flex items-center gap-2 rounded-(--ui-badge-radius) py-2 transition-[background-color,box-shadow,border-radius,margin] duration-200",
          stuck &&
            "-mx-4 rounded-b-(--ui-badge-radius) rounded-t-none bg-[var(--canvas)]/90 px-4 shadow-[0_12px_28px_-24px_rgba(16,18,26,0.55)] backdrop-blur-md",
        )}
      >
        <InputGroup
          className={cn("band-search h-12 min-w-0 flex-1 rounded-[var(--ui-badge-radius)]", stuck ? "bg-background" : "band-capsule")}
        >
          <InputGroupInput
            type="search"
            autoComplete="off"
            placeholder={placeholder}
            aria-label={ariaLabel}
            className={cn(
              "h-full text-start focus:placeholder:text-transparent",
              stuck ? "placeholder:text-ink-subtle" : "text-white placeholder:text-white",
            )}
            value={value}
            onChange={(event) => onValueChange(event.target.value)}
          />
          <InputGroupAddon align="inline-end" className="pe-4">
            <InputGroupButton
              size="icon-sm"
              aria-label="پاک کردن جستجو"
              aria-hidden={value ? undefined : true}
              tabIndex={value ? undefined : -1}
              onClick={() => onValueChange("")}
              onMouseDown={(event) => event.preventDefault()}
              className={cn(
                "size-11 rounded-[var(--ui-badge-radius)]",
                !value && "invisible",
                stuck ? "text-ink-subtle" : "text-white/70 hover:bg-[var(--band-control-bg-hover)] hover:text-white",
              )}
            >
              <X aria-hidden="true" />
            </InputGroupButton>
            <Search className={cn("size-4", stuck ? "text-ink-subtle" : "text-white/70")} aria-hidden="true" />
          </InputGroupAddon>
        </InputGroup>

        {children(stuck)}
      </div>
    </div>
  );
}
