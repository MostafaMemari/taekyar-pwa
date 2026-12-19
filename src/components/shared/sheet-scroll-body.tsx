import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function SheetScrollBody({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className={cn("no-scrollbar -mx-1.5 -mb-1.5 mt-3 flex max-h-[68dvh] flex-col gap-3 overflow-y-auto px-1.5 pb-1.5", className)}>
      {children}
    </div>
  );
}
