"use client";

import { WifiOff } from "lucide-react";
import { useOnlineStatus } from "@/features/pwa/hooks/use-online-status";

export function OfflineBanner() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <output className="fixed inset-x-0 top-0 z-[70] flex items-center justify-center gap-1 border-b border-[var(--card-line)] bg-card/95 px-4 pt-[env(safe-area-inset-top)] pb-1 text-[10px] leading-3 font-bold text-ink-subtle backdrop-blur">
      <WifiOff className="size-3.5 text-destructive" aria-hidden="true" />
      اتصال اینترنت قطع است
    </output>
  );
}
