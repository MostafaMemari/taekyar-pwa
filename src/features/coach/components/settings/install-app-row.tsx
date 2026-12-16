"use client";

import { Download } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { MenuLinkRow } from "@/features/coach/components/menu-link-row";
import { useInstallApp } from "@/features/pwa/hooks/use-install-app";

export function InstallAppRow() {
  const { canInstall, iosGuide, installed, install } = useInstallApp();

  if (installed || (!canInstall && !iosGuide)) return null;

  return (
    <>
      <Separator />
      <MenuLinkRow icon={Download} label="نصب تک یار روی دستگاه" onClick={() => void install()} />
    </>
  );
}
