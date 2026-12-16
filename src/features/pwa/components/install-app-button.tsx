"use client";

import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useInstallApp } from "@/features/pwa/hooks/use-install-app";

export function InstallAppButton() {
  const { canInstall, iosGuide, installed, install } = useInstallApp();

  if (installed || (!canInstall && !iosGuide)) return null;

  return (
    <Button type="button" variant="ghost" className="h-11 w-full type-caption font-bold text-ink-body" onClick={() => void install()}>
      <Download data-icon="inline-start" aria-hidden="true" />
      نصب تک یار روی دستگاه
    </Button>
  );
}
