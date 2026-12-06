"use client";

import { RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export function OfflineRetryButton() {
  return (
    <Button
      type="button"
      variant="brand"
      className="h-11 w-full rounded-(--ui-control-radius) text-[12px] font-semibold"
      onClick={() => window.location.reload()}
    >
      <RotateCw data-icon="inline-start" aria-hidden="true" />
      تلاش دوباره
    </Button>
  );
}
