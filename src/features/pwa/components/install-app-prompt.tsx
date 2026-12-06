"use client";

import { useEffect } from "react";
import { toast } from "@/components/ding-toaster";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice?: Promise<{ outcome: "accepted" | "dismissed" }>;
};

const INSTALL_TOAST_ID = "pwa-install";
const IOS_INSTALL_TOAST_ID = "pwa-install-ios";
const STATE_KEY = "ty_install_prompt";
const LEGACY_DISMISSED_KEY = "ty_install_dismissed";
const COOLDOWN_MS = 24 * 60 * 60 * 1000;
const IOS_GUIDE_DELAY_MS = 10_000;

type InstallState = {
  installed?: boolean;
  dismissedAt?: number;
  shownAt?: number;
};

// Capture before React mounts: Chrome fires beforeinstallprompt once per page load and will not repeat it.
let deferredInstallEvent: BeforeInstallPromptEvent | null = null;

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredInstallEvent = event as BeforeInstallPromptEvent;
  });
}

function readState(): InstallState {
  try {
    const raw = window.localStorage.getItem(STATE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Partial<InstallState>;
    return {
      ...(parsed.installed ? { installed: true } : {}),
      ...(typeof parsed.dismissedAt === "number" ? { dismissedAt: parsed.dismissedAt } : {}),
      ...(typeof parsed.shownAt === "number" ? { shownAt: parsed.shownAt } : {}),
    };
  } catch {
    return {};
  }
}

function writeState(patch: Partial<InstallState>) {
  try {
    window.localStorage.setItem(STATE_KEY, JSON.stringify({ ...readState(), ...patch }));
  } catch {
    // Storage can be unavailable (private mode); the prompt simply behaves as not-dismissed next visit.
  }
}

function isCoolingDown(state: InstallState): boolean {
  try {
    if (window.localStorage.getItem(LEGACY_DISMISSED_KEY) === "1") return true;
  } catch {
    // Unreadable storage falls through to the timestamp check.
  }

  const last = Math.max(state.dismissedAt ?? 0, state.shownAt ?? 0);
  return last > 0 && Date.now() - last < COOLDOWN_MS;
}

function isStandalone() {
  return window.matchMedia("(display-mode: standalone)").matches || Boolean((navigator as Navigator & { standalone?: boolean }).standalone);
}

function isIosSafari() {
  const { userAgent, maxTouchPoints } = navigator;
  const isIos = /iphone|ipad|ipod/i.test(userAgent) || (/macintosh/i.test(userAgent) && maxTouchPoints > 1);
  return isIos && !/(crios|fxios|edgios|opios)/i.test(userAgent);
}

async function acceptInstall(installEvent: BeforeInstallPromptEvent) {
  try {
    await installEvent.prompt();
    const choice = await installEvent.userChoice?.catch(() => null);
    if (choice?.outcome === "accepted") writeState({ installed: true });
  } catch {
    // The deferred event was already consumed; our toast must not keep a dead install button.
  }
  toast.dismiss(INSTALL_TOAST_ID);
}

export function InstallAppPrompt() {
  useEffect(() => {
    const handleAppInstalled = () => {
      writeState({ installed: true });
      toast.dismiss(INSTALL_TOAST_ID);
      toast.dismiss(IOS_INSTALL_TOAST_ID);
    };

    window.addEventListener("appinstalled", handleAppInstalled);

    const state = readState();
    if (state.installed || isStandalone() || isCoolingDown(state)) {
      return () => window.removeEventListener("appinstalled", handleAppInstalled);
    }

    if (isIosSafari()) {
      if (window.location.pathname !== "/") {
        return () => window.removeEventListener("appinstalled", handleAppInstalled);
      }

      const timer = window.setTimeout(() => {
        if (window.location.pathname !== "/" || isStandalone()) return;

        writeState({ shownAt: Date.now() });
        toast.info("نصب تک یار روی آیفون", {
          id: IOS_INSTALL_TOAST_ID,
          description: "در سافاری دکمه اشتراک گذاری را بزنید و «افزودن به صفحه اصلی» را انتخاب کنید",
          duration: 0,
          action: {
            label: "متوجه شدم",
            onClick: () => {
              writeState({ dismissedAt: Date.now() });
            },
          },
        });
      }, IOS_GUIDE_DELAY_MS);

      return () => {
        window.clearTimeout(timer);
        window.removeEventListener("appinstalled", handleAppInstalled);
      };
    }

    const showAndroidPrompt = (installEvent: BeforeInstallPromptEvent) => {
      if (isStandalone() || readState().installed) return;

      writeState({ shownAt: Date.now() });
      toast.info("تک یار را روی دستگاه نصب کنید", {
        id: INSTALL_TOAST_ID,
        description: "دسترسی سریع تر و اجرای برنامه در حالت تمام صفحه",
        duration: 0,
        action: {
          label: "نصب",
          onClick: () => {
            void acceptInstall(installEvent);
          },
        },
        secondary: {
          label: "بعدا",
          onClick: () => {
            writeState({ dismissedAt: Date.now() });
          },
        },
      });
    };

    if (deferredInstallEvent) showAndroidPrompt(deferredInstallEvent);

    const handleBeforeInstallPrompt = (event: Event) => {
      showAndroidPrompt(event as BeforeInstallPromptEvent);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  return null;
}
