"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { toast } from "@/components/ding-toaster";
import { useInstallApp } from "@/features/pwa/hooks/use-install-app";
import { canAutoPrompt, isStandalone, recordPromptShown } from "@/features/pwa/lib/install-state";

const INSTALL_TOAST_ID = "pwa-install";
const AUTO_PROMPT_DURATION_MS = 10_000;
const IOS_GUIDE_DELAY_MS = 10_000;
const APP_ROUTES = ["/coach", "/admin", "/student"];

function isAppRoute(pathname: string | null) {
  if (!pathname) return false;
  return APP_ROUTES.some((route) => pathname === route || pathname.startsWith(`${route}/`));
}

export function InstallAppPrompt() {
  const pathname = usePathname();
  const { canInstall, iosGuide, install } = useInstallApp();

  useEffect(() => {
    if (!canInstall || !isAppRoute(pathname) || !canAutoPrompt()) return;

    recordPromptShown();
    toast.info("تک یار را روی دستگاه نصب کنید", {
      id: INSTALL_TOAST_ID,
      description: "دسترسی سریع تر و حالت تمام صفحه",
      duration: AUTO_PROMPT_DURATION_MS,
      action: {
        label: "نصب",
        onClick: () => {
          void install();
        },
      },
    });

    let stopWatchingToast: (() => void) | null = null;
    stopWatchingToast = toast.subscribe(() => {
      if (toast.getState().toasts.some((item) => item.id === INSTALL_TOAST_ID)) return;
      stopWatchingToast?.();
      stopWatchingToast = null;
      recordPromptShown();
    });

    return () => {
      stopWatchingToast?.();
    };
  }, [canInstall, install, pathname]);

  useEffect(() => {
    if (pathname !== "/" || !iosGuide || !canAutoPrompt()) return;

    const timer = window.setTimeout(() => {
      if (window.location.pathname !== "/" || isStandalone() || !canAutoPrompt()) return;
      void install();
    }, IOS_GUIDE_DELAY_MS);

    return () => window.clearTimeout(timer);
  }, [install, iosGuide, pathname]);

  return null;
}
