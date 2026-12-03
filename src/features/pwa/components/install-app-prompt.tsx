"use client";

import { useEffect } from "react";
import { toast } from "@/components/ding-toaster";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
};

const INSTALL_TOAST_ID = "pwa-install";
const IOS_INSTALL_TOAST_ID = "pwa-install-ios";
const DISMISSED_KEY = "ty_install_dismissed";

function isStandalone() {
  return window.matchMedia("(display-mode: standalone)").matches || Boolean((navigator as Navigator & { standalone?: boolean }).standalone);
}

function isIosSafari() {
  const { userAgent, maxTouchPoints } = navigator;
  const isIos = /iphone|ipad|ipod/i.test(userAgent) || (/macintosh/i.test(userAgent) && maxTouchPoints > 1);
  return isIos && !/(crios|fxios|edgios|opios)/i.test(userAgent);
}

export function InstallAppPrompt() {
  useEffect(() => {
    if (isStandalone() || localStorage.getItem(DISMISSED_KEY) === "1") return;

    if (isIosSafari()) {
      toast.info("نصب تک یار روی آیفون", {
        id: IOS_INSTALL_TOAST_ID,
        description: "در سافاری دکمه اشتراک گذاری را بزنید و «افزودن به صفحه اصلی» را انتخاب کنید",
        duration: 0,
        action: {
          label: "متوجه شدم",
          onClick: () => {
            localStorage.setItem(DISMISSED_KEY, "1");
          },
        },
      });
      return;
    }

    const handleBeforeInstallPrompt = (event: Event) => {
      const installEvent = event as BeforeInstallPromptEvent;
      installEvent.preventDefault();

      toast.info("تک یار را روی دستگاه نصب کنید", {
        id: INSTALL_TOAST_ID,
        description: "دسترسی سریع تر و اجرای برنامه در حالت تمام صفحه",
        duration: 0,
        action: {
          label: "نصب",
          onClick: () => {
            void installEvent.prompt();
          },
        },
        secondary: {
          label: "بعدا",
          onClick: () => {
            localStorage.setItem(DISMISSED_KEY, "1");
          },
        },
      });
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    return () => window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
  }, []);

  return null;
}
