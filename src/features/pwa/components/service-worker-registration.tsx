"use client";

import { useEffect } from "react";
import { toast } from "@/components/ding-toaster";
import { activateWaitingServiceWorker, registerServiceWorker } from "@/features/pwa/lib/register-service-worker";

const UPDATE_TOAST_ID = "pwa-update";
const ACTIVATED_KEY = "ty_sw_activated";
const UPDATE_SHOWN_KEY = "ty_sw_update_shown";
const UPDATE_TOAST_DURATION_MS = 10_000;
const UPDATE_COOLDOWN_MS = 24 * 60 * 60 * 1000;

function isUpdateHidden() {
  try {
    const raw = window.localStorage.getItem(UPDATE_SHOWN_KEY);
    if (!raw) return false;
    const shownAt = Number(raw);
    return Number.isFinite(shownAt) && Date.now() - shownAt < UPDATE_COOLDOWN_MS;
  } catch {
    return false;
  }
}

function recordUpdateShown() {
  try {
    window.localStorage.setItem(UPDATE_SHOWN_KEY, String(Date.now()));
  } catch {}
}

export function ServiceWorkerRegistration() {
  useEffect(() => {
    let notified = false;
    let stopWatchingToast: (() => void) | null = null;

    const watchToastClosed = () => {
      stopWatchingToast?.();
      stopWatchingToast = toast.subscribe(() => {
        if (toast.getState().toasts.some((item) => item.id === UPDATE_TOAST_ID)) return;
        stopWatchingToast?.();
        stopWatchingToast = null;
        recordUpdateShown();
      });
    };

    const handleUpdateClick = async () => {
      const activated = await activateWaitingServiceWorker();

      if (!activated) {
        notified = false;
        notifyUpdateReady();
        return;
      }

      try {
        window.localStorage.setItem(ACTIVATED_KEY, String(Date.now()));
      } catch {}

      window.location.reload();
    };

    const notifyUpdateReady = () => {
      if (notified || isUpdateHidden()) return;

      notified = true;
      recordUpdateShown();
      toast.info("نسخه جدید تک یار آماده است", {
        id: UPDATE_TOAST_ID,
        description: "برای دریافت تغییرات، به روزرسانی کنید",
        duration: UPDATE_TOAST_DURATION_MS,
        action: {
          label: "به روزرسانی",
          onClick: () => {
            void handleUpdateClick();
          },
        },
      });
      watchToastClosed();
    };

    const handleStorage = (event: StorageEvent) => {
      if (event.key !== ACTIVATED_KEY) return;
      if (isUpdateHidden()) return;

      notified = true;
      recordUpdateShown();
      toast.info("نسخه جدید تک یار منتشر شد", {
        id: UPDATE_TOAST_ID,
        description: "برای استفاده از نسخه جدید، صفحه را تازه کنید",
        duration: UPDATE_TOAST_DURATION_MS,
        action: {
          label: "بارگذاری مجدد",
          onClick: () => {
            window.location.reload();
          },
        },
      });
      watchToastClosed();
    };

    window.addEventListener("storage", handleStorage);
    const unregister = registerServiceWorker({
      onUpdateReady: notifyUpdateReady,
    });

    return () => {
      stopWatchingToast?.();
      window.removeEventListener("storage", handleStorage);
      unregister();
    };
  }, []);

  return null;
}
